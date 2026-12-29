# Links the block, hit and counter hit frames of one character to the combo page on
# wavu.wiki. Nothing is uploaded: the edited page is written to a file, which is
# pasted into wavu by hand.

import argparse
import json
import os
import sys
from dataclasses import dataclass

base_path = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(base_path, "..", "wavu-wikitext"))

from combo_links import (
    Plan, add_links, make_plan, parse_moves, parse_starters, read_aliases, read_decisions, verify_only_links_added,
)
from download_wikitext import WAVU_API_URL, session, to_character_name, to_file_name  # noqa: E402

DECISIONS_PATH = os.path.join(base_path, "decisions.csv")
ALIASES_PATH = os.path.join(base_path, "aliases.csv")


# returns a dict of title -> {"revision", "timestamp", "text"}
def download_pages(titles: list) -> dict:
    response = session.get(WAVU_API_URL, timeout=60, params={
        "action": "query",
        "prop": "revisions",
        "titles": "|".join(titles),
        "rvslots": "main",
        "rvprop": "ids|timestamp|content",
        "format": "json",
        "formatversion": "2",
    })
    response.raise_for_status()
    content = response.json()
    if "error" in content:
        raise RuntimeError("wavu api returned an error: " + str(content["error"]))
    pages = {}
    for page in content["query"]["pages"]:
        if page.get("missing"):
            sys.exit("wavu has no page '" + page["title"] + "'")
        revision = page["revisions"][0]
        pages[page["title"]] = {
            "revision": revision["revid"],
            "timestamp": revision["timestamp"],
            "text": revision["slots"]["main"]["content"].replace("\r\n", "\n"),
        }
    return pages


def report_text(plan, sources: dict) -> str:
    def cell(text):
        return str(text).replace("|", "\\|")

    def table(headers, rows):
        lines = ["| " + " | ".join(headers) + " |", "|" + "---|" * len(headers)]
        lines += ["| " + " | ".join(cell(value) for value in row) + " |" for row in rows]
        return "\n".join(lines) if rows else "None"

    def link_rows(links):
        return [(link.move.command, link.field, link.move.values.get(link.field, ""), link.kind, link.reason)
                for link in links]

    headers = ["Move", "Field", "Frames", "Combo", "Note"]
    parts = ["# Combo links"]
    parts += ["- " + title + ": revision " + str(page["revision"]) + ", " + page["timestamp"]
              for title, page in sources.items()]
    if plan.in_both:
        parts += ["\n## Warning: listed in both sections (" + str(len(plan.in_both)) + ")\n",
                  table(headers, link_rows(plan.in_both))]
    parts += ["\n## Added (" + str(len(plan.add)) + ")\n", table(headers, link_rows(plan.add))]
    parts += ["\n## Held back (" + str(len(plan.held)) + ")\n", table(headers, link_rows(plan.held))]
    parts += ["\n## Not matched (" + str(len(plan.unmatched)) + ")\n",
              table(["Line on the combo page", "Read as", "Reason"],
                    [(starter.text, starter.command, reason) for starter, reason in plan.unmatched])]
    parts += ["\n## Already linked (" + str(len(plan.linked)) + ")\n", table(headers, link_rows(plan.linked))]
    return "\n".join(parts) + "\n"


def write(path: str, text: str) -> None:
    with open(path, "w", encoding="utf-8") as file:
        file.write(text)


def read(path: str) -> str:
    with open(path, encoding="utf-8") as file:
        return file.read()


@dataclass
class CharacterPlan:
    pages: dict
    moves: list
    sections: dict
    plan: Plan


def make_character_plan(character: str) -> CharacterPlan:
    movelist_title, combo_title = character + " movelist", character + " combos"
    pages = download_pages([movelist_title, combo_title])
    name = to_file_name(character).removesuffix("-wavu.txt")

    with open(DECISIONS_PATH, encoding="utf-8") as file:
        decisions = read_decisions(file, name)
    with open(ALIASES_PATH, encoding="utf-8") as file:
        aliases = read_aliases(file, name)
    starters, sections = parse_starters(pages[combo_title]["text"])
    moves = parse_moves(pages[movelist_title]["text"])
    return CharacterPlan(pages, moves, sections, make_plan(moves, starters, sections, decisions, aliases))


def create(character: str, output_dir: str) -> None:
    result = make_character_plan(character)
    pages, plan = result.pages, result.plan
    combo_title = character + " combos"
    before = pages[character + " movelist"]["text"]
    file_name = to_file_name(character)
    name = file_name.removesuffix("-wavu.txt")
    after = add_links(before, plan, combo_title, result.sections)

    os.makedirs(output_dir, exist_ok=True)
    edited_path = os.path.join(output_dir, file_name)
    write(os.path.join(output_dir, name + "-original.txt"), before)
    write(edited_path, after)
    try:
        verify_only_links_added(before, read(edited_path), combo_title, len(plan.add))
    except AssertionError:
        os.remove(edited_path)
        raise

    sources = {title: {"revision": page["revision"], "timestamp": page["timestamp"]} for title, page in pages.items()}
    write(os.path.join(output_dir, name + "-sources.json"), json.dumps(sources, indent=2) + "\n")
    write(os.path.join(output_dir, name + "-report.md"), report_text(plan, sources))
    print("Added " + str(len(plan.add)) + ", held back " + str(len(plan.held)) + ", not matched "
          + str(len(plan.unmatched)) + ", already linked " + str(len(plan.linked)))
    for link in plan.in_both:
        print("WARNING: " + link.move.command + " (" + link.field + ") is listed in both Staples and Mini-combos, "
              "which is probably a mistake on the combo page")
    print("Verified that only the links differ from the downloaded page")
    print("  " + edited_path)


def check(character: str, output_dir: str) -> None:
    name = to_file_name(character).removesuffix("-wavu.txt")
    title = character + " movelist"
    used = json.loads(read(os.path.join(output_dir, name + "-sources.json")))[title]["revision"]
    latest = download_pages([title])[title]
    if latest["revision"] != used:
        sys.exit("'" + title + "' was edited " + latest["timestamp"] + ". Run again without --check before uploading")
    print("'" + title + "' has not been edited since the download, so it can be uploaded")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Link the frames of a wavu movelist to the combo page")
    parser.add_argument("character", help='For example "Nina" or "armor-king"')
    parser.add_argument("-O", "--output", required=True, help="Folder for the edited page and the report")
    parser.add_argument("--check", action="store_true",
                        help="Only check that the page on wavu is not edited since the download")
    args = parser.parse_args()
    (check if args.check else create)(to_character_name(args.character), args.output)
