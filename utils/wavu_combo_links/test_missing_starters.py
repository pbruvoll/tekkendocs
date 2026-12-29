"""Tests for missing_starters.

Run them from the root of the project with

    tekkendocs>python -m unittest discover -s utils
"""

import unittest

from wavu_combo_links.combo_links import make_plan, parse_moves, parse_starters
from wavu_combo_links.missing_starters import find_missing_starters, launch_chance, missing_starters_text


def move_text(move_id, hit="", ch="", alt="", notes=""):
    return "\n".join(["{{Move", "|id=" + move_id, "|alt=" + alt, "|hit=" + hit, "|ch=" + ch, "|notes=" + notes, "}}"])


def find(movelist, staples=""):
    moves = parse_moves(movelist)
    starters, sections = parse_starters("== Mini-combos ==\n== Staples ==\n" + staples)
    return find_missing_starters(moves, make_plan(moves, starters, sections, {}))


def texts(movelist, staples=""):
    return [(starter.chance, starter.text) for starter in find(movelist, staples)[0]]


class LaunchChanceTest(unittest.TestCase):
    def test_launch_chance(self):
        for value, expected in [("+33a (+23)", "likely"), ("+52a", "likely"), ("+27a", "uncertain"),
                                ("+36d (+28)", "uncertain"), ("+20a (+11)", ""), ("+0d", ""), ("+8", ""),
                                ("[[Nina combos#Staples|+34a (+24)]]", "likely"), ("", "")]:
            with self.subTest(value):
                self.assertEqual(launch_chance(value), expected)


class FindMissingStartersTest(unittest.TestCase):
    def test_listed_moves_are_left_out(self):
        movelist = move_text("Nina-df+2", "+34a (+24)") + "\n" + move_text("Nina-SS.2", "+33a (+23)")
        self.assertEqual(texts(movelist, "; df+2\n: 1"), [("likely", "SS.2: +33a (+23)")])

    def test_only_listed_for_the_other_field(self):
        movelist = move_text("Nina-b+3,4", "+14c", "+45a")
        self.assertEqual(texts(movelist, "; b+3,4\n: 1"), [("likely", "CH b+3,4: +45a (only listed for normal hit)")])

    def test_airborne_combo_in_the_notes(self):
        notes = "{{Plainlist|\n* {{Tornado}}\n* Aerial combo from 1st CH with 2f delay (+63a (+47))\n* Other}}"
        self.assertEqual(texts(move_text("Nina-f+2,1,3", "+27a", notes=notes)),
                         [("uncertain", "f+2,1,3: +27a"), ("likely", "CH f+2,1,3: +63a (+47), Tornado")])

    def test_special_and_inherited_moves_are_left_out(self):
        movelist = "\n".join([move_text("Nina-H.b+1", "+50a"), move_text("Nina-1,H.2", "+50a"),
                              move_text("Nina-Left throw", "+50a"), "{{MoveInherit|Generic-1\n|id=Nina-1\n|hit=+50a\n}}"])
        self.assertEqual(texts(movelist), [])

    def test_same_move_is_only_given_once(self):
        movelist = move_text("Nina-db+3+4", "+36a (+26)", alt="ws3+4") + "\n" + move_text("Nina-ws3+4", "+36a (+26)")
        self.assertEqual(len(texts(movelist)), 1)
        self.assertEqual(texts(movelist, "; db+3+4\n: 1"), [])

    def test_listed_for_hit_instead_of_counter_hit(self):
        missing, mistakes = find(move_text("Nina-SS.1+2", "+3", "+37a"), "; SS.1+2\n: 1")
        self.assertEqual((missing, len(mistakes)), ([], 1))
        self.assertIn("Should it be CH SS.1+2?", missing_starters_text("Nina", missing, mistakes))


if __name__ == "__main__":
    unittest.main()
