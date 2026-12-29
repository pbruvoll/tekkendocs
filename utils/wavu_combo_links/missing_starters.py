"""Finds moves which probably start a combo, but are not on the combo page of wavu."""

import re
from dataclasses import dataclass

from .combo_links import Move, Plan, find_same_moves

LIKELY = "likely"
UNCERTAIN = "uncertain"
FIELD_NAMES = {"block": "block", "hit": "normal hit", "ch": "CH"}

LAUNCH_VALUE = re.compile(r"([+-]?\d+)[a-z]*([ad])(?![a-z])(?: ?\(([+-]?\d+)[a-z]*\))?")
# "Aerial combo from 1st CH with 2f delay (+63a (+47))"
AIRBORNE_COMBO = re.compile(r"(?:Aerial|Airborne) combo from \w+ (CH|hit)[^(\n]*\((\+\d+a(?: \([+-]\d+a?\))?)\)")
# Heat, Rage Art and throws
SPECIAL_MOVE = re.compile(r"(?:^|,)[HR]\.|throw", re.IGNORECASE)


@dataclass
class MissingStarter:
    move: Move
    field: str
    value: str
    chance: str  # LIKELY or UNCERTAIN
    listed_for: list

    @property
    def text(self) -> str:
        text = ("CH " if self.field == "ch" else "") + self.move.command + ": " + self.value
        if _is_tornado_launch(self.move, self.value):
            text += ", Tornado"
        if self.listed_for:
            text += " (only listed for " + " and ".join(FIELD_NAMES[name] for name in self.listed_for) + ")"
        return text


def launch_chance(value: str) -> str:
    match = LAUNCH_VALUE.search(value)
    if not match:
        return ""
    advantage, airborne = int(match[1]), match[2] == "a"
    if match[3]:
        if int(match[3]) < 18:
            return ""
        return LIKELY if airborne else UNCERTAIN
    if airborne and advantage >= 40:
        return LIKELY
    return UNCERTAIN if advantage >= (15 if airborne else 25) else ""


# Many moves have the tornado tag, but do not give a tornado to an opponent who
# is standing. The ones that do have about +60a or more
def _is_tornado_launch(move: Move, value: str) -> bool:
    match = LAUNCH_VALUE.search(value)
    return "{{Tornado}}" in move.notes and match[2] == "a" and int(match[1]) >= 60


def _launch_values(move: Move) -> dict:
    values = {name: move.values[name] for name in ("hit", "ch") if launch_chance(move.values.get(name, ""))}
    for kind, value in AIRBORNE_COMBO.findall(move.notes):
        if launch_chance(value):
            values.setdefault("ch" if kind == "CH" else "hit", value)
    return values


# returns the missing starters, and texts about likely mistakes on the combo page
def find_missing_starters(moves: list, plan: Plan) -> tuple:
    listed = {(link.move.id, link.field) for link in [*plan.add, *plan.held, *plan.linked]}
    mistakes = [link.move.command + " (" + FIELD_NAMES[link.field] + ") is listed in both Staples and Mini-combos."
                for link in plan.in_both]
    explained = set()
    for link in plan.held:
        counter_hit = link.move.values.get("ch", "")
        if (link.field == "hit" and link.reason == "too few frames for a follow-up" and launch_chance(counter_hit)
                and (link.move.id, "ch") not in listed):
            mistakes.append(link.move.command + " is listed for normal hit, but it is " + link.move.values["hit"]
                            + " on hit and " + counter_hit + " on CH. Should it be CH " + link.move.command + "?")
            explained.add((link.move.id, "ch"))

    missing = []
    skip = listed | explained
    for move in moves:
        if move.inherited or SPECIAL_MOVE.search(move.command):
            continue
        for frame_field, value in _launch_values(move).items():
            if (move.id, frame_field) in skip:
                continue
            skip |= {(same.id, frame_field) for same in find_same_moves(moves, move, frame_field)}
            listed_for = [name for name in FIELD_NAMES if (move.id, name) in listed]
            missing.append(MissingStarter(move, frame_field, value, launch_chance(value), listed_for))
    return missing, mistakes


def missing_starters_text(character: str, missing: list, mistakes: list) -> str:
    def items(chance):
        found = [starter for starter in missing if starter.chance == chance]
        return ["- " + starter.text for starter in sorted(found, key=lambda starter: starter.field == "ch")]

    sections = [
        ("Probably full combos:", items(LIKELY)),
        ("Should be tested (full combo, mini-combo or nothing):", items(UNCERTAIN)),
        ("Possible mistakes on the page:", ["- " + mistake for mistake in mistakes]),
    ]
    parts = [character + ": moves that may be missing on the combo page\n"
             "These have launcher frames on the movelist, but are not under Staples or Mini-combos. They are "
             "found from the frame data, so they need to be tested. For strings, the frames are for the last hit."]
    parts += [title + "\n" + "\n".join(lines) for title, lines in sections if lines]
    return "\n\n".join(parts)
