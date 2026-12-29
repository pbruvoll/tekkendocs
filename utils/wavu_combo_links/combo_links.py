"""Links the block, hit and counter hit frames of a wavu movelist to the combo page.

Only the text is handled here. add_combo_links.py downloads the pages and writes
the result.
"""

import csv
import html
import re
from collections import defaultdict
from dataclasses import dataclass, field, replace

FULL = "full"
MINI = "mini"
SKIP = "skip"
FRAME_FIELDS = ("block", "hit", "ch")

# a follow-up on an opponent who is still standing has to be at least as fast
# as a jab, which is 10 frames
MIN_ADVANTAGE_STANDING = 10
MIN_ADVANTAGE_FULL_COMBO = 15

FRAME_VALUE = re.compile(
    r"[+-]?\d+[a-z]*\??(?:~[+-]?\d+[a-z]*)?"  # +34a or +13c~+15c
    r"(?: ?\([+-]?\d+[a-z]*\))?"              # (+24)
    r"(?: [A-Z]+)*(?: T!)?"                   # FUFA
)
COMBO_LINK = re.compile(r"\[\[[^|\]#]*combos?\s*(?:#[^|\]]*)?\|", re.IGNORECASE)
# "GMC.2 on block", "f+3+4* (on block)" and "blocked KIN.2"
ON_BLOCK = re.compile(r"^blocked\s+|\s+on block$|\s+\((?:on block|blocked)\)$", re.IGNORECASE)
# the subsections of Staples which hold starters. Others, like "Combo Enders",
# "Wall Tornado" and "Heat", do not hold starters that work without conditions
STARTER_SUBSECTION = re.compile(r"^(?:regular launch|pickup launch|instant tornado|counterhit)$", re.IGNORECASE)

# footnotes which say that a combo does not always work. Most footnotes do not,
# for example "Less [2;1] for imperfect input" and "Heat engager"
CONDITION = re.compile(
    r"\bwall\b(?! ?(?:break|splat))|guarante|\bonly\b|\bmust\b|\bneed|\brequire|\btech roll|\bescape"
    r"|\bwhiff|\bcertain\b|\btest\b|\bif\b|\bopponent can\b|\btight\b|^empty footnote$",
    re.IGNORECASE,
)


@dataclass
class Move:
    id: str
    inherited: bool = False
    alternatives: list = field(default_factory=list)
    notes: str = ""
    values: dict = field(default_factory=dict)       # "hit" -> "+34a (+24)"
    line_numbers: dict = field(default_factory=dict)  # "hit" -> index of the line

    @property
    def command(self) -> str:
        return command_of(self.id)


@dataclass
class Starter:
    text: str       # the line on the combo page
    command: str    # "df+2", without "CH" and damage
    field: str      # "block", "hit" or "ch"
    kind: str       # FULL or MINI
    doubt: str = ""  # why it can not be added without someone looking at it
    note: str = ""   # for the report, does not stop it from being added


@dataclass
class Link:
    move: Move
    field: str
    kind: str
    reason: str


@dataclass
class Plan:
    add: list = field(default_factory=list)        # Link
    held: list = field(default_factory=list)       # Link, with the reason
    linked: list = field(default_factory=list)     # Link, was there already
    unmatched: list = field(default_factory=list)  # (Starter, reason)
    in_both: list = field(default_factory=list)    # Link, listed in both sections


# "Nina-df+2" -> "df+2" and "Jack-8-df+2" -> "df+2"
def command_of(move_id: str) -> str:
    return re.sub(r"^(?:Jack-8|[^-]+)-", "", move_id, count=1)


# "(ws1,)4" and "ws1,4" are the same command, and so are "u/f+4" and "uf4".
# "b+1+4" and "b+1,4" are not, so a "+" or "," between two digits is kept
def command_key(command: str) -> str:
    key = re.sub(r"[()\s.]", "", command)
    key = re.sub(r"([udUD])/([fbFB])", r"\1\2", key)
    key = re.sub(r"(?<!\d)\+|\+(?!\d)", "", key)
    return re.sub(r"(?<!\d),|,(?!\d)", "", key)


def parse_moves(movelist: str) -> list:
    moves = []
    move = None
    in_alternatives = False
    in_notes = False
    for number, line in enumerate(movelist.split("\n")):
        start = re.match(r"\{\{(Move|MoveInherit)\s*(?:\||$)", line)
        if start:
            move = Move(id="", inherited=start[1] == "MoveInherit")
            moves.append(move)
            in_alternatives = False
            in_notes = False
        elif line.startswith("{{"):
            move = None
        if move is None:
            continue

        if in_alternatives and line.startswith("*"):
            move.alternatives.append(line[1:].strip().removesuffix("}}").strip())
            in_alternatives = not line.rstrip().endswith("}}")
            continue
        in_alternatives = False

        parameter = re.match(r"\|(\w+)=(.*)$", line)
        if not parameter:
            if in_notes:
                move.notes += "\n" + line
            continue
        name, value = parameter[1], parameter[2].strip()
        in_notes = name == "notes"
        if name == "id":
            # wavu has zero-width spaces in some ids, to let them wrap
            move.id = value.replace("\u200b", "").removesuffix("}}").strip()
        elif name in ("alt", "alias"):
            in_alternatives = value.lower().startswith("{{dotlist")
            if not in_alternatives:
                move.alternatives += re.split(r"\s*(?:<br ?/?>|;|, )\s*", value)
        elif name == "notes":
            move.notes = value
        elif name in FRAME_FIELDS:
            move.values[name] = value
            move.line_numbers[name] = number
    return [move for move in moves if move.id]


# returns the move and why there is none
def find_move(moves: list, command: str) -> tuple:
    key = command_key(command)
    # upper case means that the direction is held, so uf+4 and UF+4 can be two
    # moves. The case is only ignored when nothing matches with it
    for same in (lambda text: command_key(text) == key,
                 lambda text: command_key(text).lower() == key.lower()):
        for commands in (lambda move: [move.command], lambda move: move.alternatives):
            found = [move for move in moves if any(same(text) for text in commands(move) if text)]
            if len(found) == 1:
                return found[0], ""
            if found:
                return None, "matches several moves: " + ", ".join(move.id for move in found)
    return None, "no such move on the movelist"


# "[[Nina combos#Staples|+34a (+24)]]" -> "+34a (+24)"
def _without_link(value: str) -> str:
    return re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", value)


# Some moves have an entry for each input, for example db+3+4 and ws3+4. Returns
# the other entries, which have the same frames and give the input as an alternative
def find_same_moves(moves: list, move: Move, frame_field: str) -> list:
    def gives_as_alternative(first, second):
        return command_key(second.command) in [command_key(text) for text in first.alternatives]

    value = _without_link(move.values.get(frame_field, ""))
    return [other for other in moves
            if value and other.id != move.id and not other.inherited
            and _without_link(other.values.get(frame_field, "")) == value
            and (gives_as_alternative(move, other) or gives_as_alternative(other, move))]


# "(CH b+4) b+1+4" is two moves, where the first one starts the combo. Returns
# the first move and its field, or None when the line is not two known moves
def find_first_of_two_moves(moves: list, starter: Starter) -> tuple:
    parts = re.fullmatch(r"\((CH )?\s*(\S+)\) (\S+)|(\S+) (\S+)", starter.command)
    if not parts:
        return None, starter.field
    first, _ = find_move(moves, parts[2] or parts[4])
    second, _ = find_move(moves, parts[3] or parts[5])
    return first if second else None, "ch" if parts[1] else starter.field


# replaces every footnote with a marker, and returns the marked text and the
# text of the footnotes
def _mark_footnotes(text: str) -> tuple:
    notes = []
    named = {}
    pattern = re.compile(r"<ref([^>]*?)/>|<ref([^>]*)>(.*?)</ref>|<sup>(.*?)</sup>", re.DOTALL)

    def name_of(attributes):
        name = re.search(r"""name\s*=\s*["']?([^"'/>]+)""", attributes or "")
        return name[1].strip() if name else None

    for match in pattern.finditer(text):
        name = name_of(match[2])
        if name and match[3]:
            named[name] = match[3]

    def replace(match):
        name = name_of(match[1] or match[2])
        note = match[3] or match[4] or named.get(name) or name or "empty footnote"
        notes.append(" ".join(note.split()))
        return "\x00" + str(len(notes) - 1) + "\x00"

    return pattern.sub(replace, text), notes


def _clean(text: str) -> str:
    text = re.sub(r"\x00\d+\x00", "", text)
    text = re.sub(r"</?nowiki>|'''?", "", text)
    text = re.sub(r"\[\[(?:[^|\]]*\|)?([^\]]*)\]\]", r"\1", text)
    return " ".join(html.unescape(text).split())


# returns the starters, and the name each section has on the page. The name is
# needed for the link, since wavu has both "Mini-combos" and "Mini-Combos"
def parse_starters(combo_page: str) -> tuple:
    text, notes = _mark_footnotes(re.sub(r"<!--.*?-->", "", combo_page, flags=re.DOTALL))

    def footnote(line):
        numbers = re.findall(r"\x00(\d+)\x00", line)
        return "; ".join(notes[int(number)] for number in numbers)

    starters = []
    sections = {}
    kind = None
    subsection = ""
    starter_lines = []
    routes = []

    def finish_group():
        for line in starter_lines:
            starters.extend(_read_starter_line(line, kind, subsection, routes, footnote))
        starter_lines.clear()
        routes.clear()

    for line in text.split("\n"):
        heading = re.match(r"^(=+)\s*(.*?)\s*=+\s*$", line)
        if heading:
            finish_group()
            title = _clean(heading[2])
            if len(heading[1]) <= 2:
                kind = {"staples": FULL, "mini-combos": MINI}.get(title.lower())
                subsection = ""
                if kind:
                    sections[kind] = title
            else:
                subsection = title
        elif kind and line.startswith(";"):
            if routes:
                finish_group()
            starter_lines.append(line[1:])
        elif kind and line.startswith(":"):
            routes.append(line[1:])
        elif line.startswith("}}"):
            finish_group()
    finish_group()
    return starters, sections


def _read_starter_line(line, kind, subsection, routes, footnote) -> list:
    text = _clean(line)
    text = re.sub(r"^\[[^\]]*\]\s*", "", text)

    doubt = ""
    if subsection and not STARTER_SUBSECTION.match(subsection):
        doubt = "listed under '" + subsection + "'"
    elif CONDITION.search(footnote(line)):
        doubt = "footnote: " + footnote(line)
    elif not routes:
        doubt = "no follow-up is listed"
    elif all(CONDITION.search(footnote(route)) for route in routes):
        doubt = "every follow-up has a condition: " + footnote(routes[0])
    elif all("W!" in route for route in routes):
        doubt = "every follow-up needs a wall"

    note = footnote(line)
    if not note and routes and all(footnote(route) for route in routes):
        note = footnote(routes[0])
    if note:
        note = "footnote: " + note

    parts = [part.strip() for part in re.split(r"\s+or\s+|\s+/\s+|,\s+", text) if part.strip()]
    result = []
    for index, part in enumerate(parts):
        counter_hit = bool(re.match(r"CH\b", part))
        on_block = bool(ON_BLOCK.search(part))
        part = ON_BLOCK.sub("", part)
        part_doubt = doubt
        if index and not counter_hit and re.match(r"CH\b", parts[0]):
            part_doubt = part_doubt or "unclear if CH is for all moves on the line"
        result.append(Starter(
            text=text,
            # "T!" after a move only tells that it is a tornado
            command=re.sub(r"^CH\s*|\s+T!$", "", part),
            field="block" if on_block else "ch" if counter_hit else "hit",
            kind=kind,
            doubt=part_doubt,
            note=note,
        ))
    return result


def frame_doubt(value: str, kind: str) -> str:
    if not value:
        return "no frame value to link"
    if not FRAME_VALUE.fullmatch(value):
        return "frame value is not a single value"
    advantage = int(re.match(r"[+-]?\d+", value)[0])
    knocked_down = bool(re.match(r"[+-]?\d+[a-z]*[ad](?![a-z])", value))
    if not knocked_down and advantage < MIN_ADVANTAGE_STANDING:
        return "too few frames for a follow-up"
    if kind == FULL and advantage < MIN_ADVANTAGE_FULL_COMBO:
        return "too few frames for a full combo"
    return ""


# returns a dict of (command, field) -> decision for one character
def read_decisions(lines, character: str) -> dict:
    decisions = {}
    for row in csv.DictReader(lines, delimiter=";"):
        if row["character"] != character:
            continue
        name = row["move"] + " " + row["field"]
        if row["field"] not in FRAME_FIELDS:
            raise ValueError("Field of '" + name + "' must be block, hit or ch")
        if row["decision"] not in (FULL, MINI, SKIP):
            raise ValueError("Decision for '" + name + "' must be full, mini or skip")
        if (row["move"], row["field"]) in decisions:
            raise ValueError("More than one decision for '" + name + "'")
        decisions[row["move"], row["field"]] = row["decision"]
    return decisions


# returns a dict of command on the combo page -> command on the movelist
def read_aliases(lines, character: str) -> dict:
    return {row["combo_page"]: row["movelist"]
            for row in csv.DictReader(lines, delimiter=";") if row["character"] == character}


def make_plan(moves: list, starters: list, sections: dict, decisions: dict, aliases: dict = None) -> Plan:
    plan = Plan()
    aliases = aliases or {}
    commands = {move.command for move in moves}
    for command in aliases.values():
        if command not in commands:
            raise ValueError("The alias '" + command + "' is not on the movelist")
    alias_by_key = {command_key(name): command for name, command in aliases.items()}
    listed = defaultdict(list)
    for starter in starters:
        move, reason = find_move(moves, alias_by_key.get(command_key(starter.command), starter.command))
        frame_field = starter.field
        if not move:
            move, frame_field = find_first_of_two_moves(moves, starter)
        if move:
            listed[move.id, frame_field].append(starter)
        else:
            plan.unmatched.append((starter, reason))

    # an entry which is listed itself keeps the section it is listed in
    for (move_id, frame_field), found in list(listed.items()):
        move = next(move for move in moves if move.id == move_id)
        for same in find_same_moves(moves, move, frame_field):
            if (same.id, frame_field) not in listed:
                listed[same.id, frame_field] = [
                    replace(starter, note="same move as " + move.command) for starter in found]

    by_id = defaultdict(list)
    for move in moves:
        by_id[move.id].append(move)

    decided = {}
    for (command, frame_field), decision in decisions.items():
        ids = [move_id for move_id in by_id if command_of(move_id) == command]
        if len(ids) != 1:
            raise ValueError("The decision for '" + command + "' does not match one move on the movelist")
        decided[ids[0], frame_field] = decision

    order = {move.id: index for index, move in enumerate(moves)}
    for move_id, frame_field in sorted({*listed, *decided}, key=lambda key: (order[key[0]], FRAME_FIELDS.index(key[1]))):
        found = listed[move_id, frame_field]
        decision = decided.get((move_id, frame_field))
        kinds = {starter.kind for starter in found}
        kind = decision if decision in (FULL, MINI) else FULL if FULL in kinds else MINI
        move = by_id[move_id][0]
        value = move.values.get(frame_field, "")
        doubts = [starter.doubt for starter in found if starter.kind == kind]

        def link(reason=""):
            return Link(move, frame_field, kind, reason)

        if len(kinds) > 1:
            plan.in_both.append(link("probably a mistake on the combo page"))

        if COMBO_LINK.search(value):
            plan.linked.append(link())
        elif decision == SKIP:
            plan.held.append(link("skipped in the decisions file"))
        elif len(by_id[move_id]) > 1:
            plan.held.append(link("the id is used by several moves"))
        elif move.inherited:
            plan.held.append(link("the frames are inherited from another move"))
        elif kind not in sections:
            plan.held.append(link("the combo page has no section for it"))
        elif not value or not FRAME_VALUE.fullmatch(value):
            plan.held.append(link(frame_doubt(value, kind)))
        elif decision:
            plan.add.append(link("decisions file"))
        elif all(doubts):
            plan.held.append(link(doubts[0]))
        elif frame_doubt(value, kind):
            plan.held.append(link(frame_doubt(value, kind)))
        else:
            accepted = next(starter for starter in found if starter.kind == kind and not starter.doubt)
            plan.add.append(link(accepted.note))
    return plan


def add_links(movelist: str, plan: Plan, combo_title: str, sections: dict) -> str:
    lines = movelist.split("\n")
    for link in plan.add:
        number = link.move.line_numbers[link.field]
        value = link.move.values[link.field]
        linked = "[[" + combo_title + "#" + sections[link.kind] + "|" + value + "]]"
        lines[number] = lines[number].replace(value, linked, 1)
    return "\n".join(lines)


# reads the two texts without using the plan, so a mistake in add_links is found
def verify_only_links_added(before: str, after: str, combo_title: str, expected: int) -> None:
    old_lines, new_lines = before.split("\n"), after.split("\n")
    if len(old_lines) != len(new_lines):
        raise AssertionError("The number of lines has changed")
    link = re.compile(r"(\|(?:block|hit|ch)=\s*)\[\[" + re.escape(combo_title) + r"#[^|\]]+\|([^|\]]+)\]\](\s*)")
    changed = 0
    for number, (old, new) in enumerate(zip(old_lines, new_lines), start=1):
        if old == new:
            continue
        match = link.fullmatch(new)
        if not match or match[1] + match[2] + match[3] != old:
            raise AssertionError("Line " + str(number) + " has more changes than a link: " + new)
        changed += 1
    if changed != expected:
        raise AssertionError("Expected " + str(expected) + " changed lines, but found " + str(changed))
