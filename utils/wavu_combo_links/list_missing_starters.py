# Lists the moves of one character which probably start a combo, but are not on
# the combo page on wavu.wiki. The list can be pasted to someone who edits wavu.

import argparse
import os
import sys

from add_combo_links import make_character_plan
from download_wikitext import to_character_name

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))

from wavu_combo_links.missing_starters import find_missing_starters, missing_starters_text  # noqa: E402

if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(description="List likely combo starters which are missing on the combo page")
    parser.add_argument("character", help='For example "Nina" or "armor-king"')
    character = to_character_name(parser.parse_args().character)

    result = make_character_plan(character)
    print(missing_starters_text(character, *find_missing_starters(result.moves, result.plan)))
    if result.plan.unmatched:
        print("\n--- Not part of the list: lines on the combo page which did not match a move ---")
        for starter, _ in result.plan.unmatched:
            print(starter.text)
