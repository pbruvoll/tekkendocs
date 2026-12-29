"""Tests for combo_links.

Run them from the root of the project with

    tekkendocs>python -m unittest discover -s utils
"""

import unittest

from wavu_combo_links.combo_links import (
    add_links, command_key, find_move, frame_doubt, make_plan, parse_moves,
    parse_starters, read_aliases, read_decisions, verify_only_links_added,
)


def move_text(move_id, hit="", ch="", alt=""):
    return "\n".join(["{{Move", "|id=" + move_id, "|alt=" + alt, "|hit=" + hit, "|ch=" + ch, "}}"])


def combo_page(staples="", mini=""):
    return "\n".join(["== Mini-Combos ==", "{{Combolist|", mini, "}}",
                      "== Staples ==", "{{Combolist|", staples, "}}",
                      "== Wall ==", "; 1,2,3", ": 4"])


def plan_for(movelist, page, decisions=None):
    starters, sections = parse_starters(page)
    return make_plan(parse_moves(movelist), starters, sections, decisions or {})


def names(links):
    return [(link.move.command, link.field, link.kind) for link in links]


class CommandKeyTest(unittest.TestCase):
    def test_same_command(self):
        for first, second in [("df+2", "df2"), ("u/f+4", "uf+4"), ("(ws1,)4", "ws1,4"),
                              ("STB df+2", "STB.df+2")]:
            with self.subTest(first):
                self.assertEqual(command_key(first), command_key(second))

    def test_different_commands(self):
        for first, second in [("b+1+4", "b+1,4"), ("SS.1+2", "SS.1,2"), ("uf+4", "UF+4"), ("1+2*", "1+2")]:
            with self.subTest(first):
                self.assertNotEqual(command_key(first), command_key(second))


class FindMoveTest(unittest.TestCase):
    def test_case_is_only_ignored_without_an_exact_match(self):
        moves = parse_moves(move_text("Law-uf+4") + "\n" + move_text("Law-UF+4"))
        self.assertEqual(find_move(moves, "UF+4")[0].id, "Law-UF+4")
        self.assertIsNone(find_move(moves, "Uf+4")[0])

    def test_alternative_inputs(self):
        dotlist = "{{Move\n|id=Law-x\n|alt={{Dotlist|\n* UB+4\n* FC.u+4\n}}\n|hit=+1\n}}"
        moves = parse_moves(dotlist + "\n" + move_text("Jack-8-d,DF+4", alt="FC.df+4"))
        self.assertEqual(find_move(moves, "FC.u+4")[0].id, "Law-x")
        self.assertEqual(find_move(moves, "FC.df+4")[0].command, "d,DF+4")


class FrameDoubtTest(unittest.TestCase):
    def test_accepted(self):
        for value, kind in [("+34a (+24)", "full"), ("+57", "full"), ("+1d", "mini"), ("+11", "mini"),
                            ("+13c~+15c", "mini"), ("+20a FUFA", "full")]:
            with self.subTest(value):
                self.assertEqual(frame_doubt(value, kind), "")

    def test_doubted(self):
        for value, kind in [("", "full"), ("+3", "full"), ("+6", "mini"), ("+1a", "full"),
                            ("+28a / +80a", "full"), ("{{tt|+30a|x}}", "full")]:
            with self.subTest(value):
                self.assertNotEqual(frame_doubt(value, kind), "")


class MakePlanTest(unittest.TestCase):
    def test_adds_full_and_mini(self):
        movelist = "\n".join([move_text("Nina-df+2", hit="+34a (+24)"), move_text("Nina-b+1,4", hit="+7"),
                              move_text("Nina-b+1+4", hit="+34a (+24)"), move_text("Nina-db+3", "+4c", "+13a")])
        plan = plan_for(movelist, combo_page("; [12] df+2\n; [18] b+1+4\n: [+65] uf+4", "; [20] CH db+3\n: [+20] 1"))
        self.assertEqual(names(plan.add), [("df+2", "hit", "full"), ("b+1+4", "hit", "full"), ("db+3", "ch", "mini")])

    def test_held_back(self):
        cases = {
            "footnote on the starter": "; df+2<ref>Must tech roll.</ref>\n: 1",
            "footnote on every follow-up": '; df+2\n: 1<ref name="a">Wall only</ref>\n: 2<ref name="a"/>',
            "no follow-up": "; df+2",
            "subsection": "===Combo Enders===\n; df+2\n: 1",
            "wall": "; df+2\n: [?] 1 W!",
        }
        for name, staples in cases.items():
            with self.subTest(name):
                plan = plan_for(move_text("Nina-df+2", hit="+34a"), combo_page(staples))
                self.assertEqual((len(plan.add), len(plan.held)), (0, 1))

    def test_footnote_without_a_condition_is_added_with_a_note(self):
        for note in ["Less [2;1] for imperfect input", "Heat engager; Wall break", "Or ZAN.u+1 or (1,2),1"]:
            for staples in ["; df+2<ref>" + note + "</ref>\n: 1", "; df+2\n: 1<ref>" + note + "</ref>"]:
                with self.subTest(staples):
                    plan = plan_for(move_text("Law-df+2", hit="+34a"), combo_page(staples))
                    self.assertEqual([link.reason for link in plan.add], ["footnote: " + note])

    def test_footnote_name_in_single_quotes(self):
        page = combo_page("; df+2\n: 1<ref name='a'/>\n: 2<ref name=\"a\">Wall only</ref>")
        self.assertEqual(len(plan_for(move_text("Law-df+2", hit="+34a"), page).held), 1)

    def test_one_follow_up_without_footnote_is_enough(self):
        plan = plan_for(move_text("Nina-df+2", hit="+34a"), combo_page("; df+2\n: 1<ref>x</ref>\n: 2"))
        self.assertEqual(len(plan.add), 1)

    def test_staples_is_used_with_a_warning_when_in_both_sections(self):
        movelist = move_text("Nina-db+2", "+8", "+61a")
        page = combo_page("; CH db+2\n: 1", "; CH db+2\n: 1")
        plan = plan_for(movelist, page)
        self.assertEqual(names(plan.add), [("db+2", "ch", "full")])
        self.assertEqual(names(plan.in_both), [("db+2", "ch", "full")])
        self.assertEqual(names(plan_for(movelist, page, {("db+2", "ch"): "mini"}).add), [("db+2", "ch", "mini")])
        self.assertEqual(len(plan_for(movelist, page, {("db+2", "ch"): "skip"}).held), 1)

    def test_doubt_about_the_staple_is_not_hidden_by_the_mini_combo(self):
        page = combo_page("; CH db+2<ref>Wall only</ref>\n: 1", "; CH db+2\n: 1")
        self.assertEqual(len(plan_for(move_text("Nina-db+2", "+8", "+61a"), page).held), 1)

    def test_hit_and_counter_hit_in_different_sections_is_no_mistake(self):
        page = combo_page("; CH df+4\n: 1", "; df+4\n: 1")
        plan = plan_for(move_text("Nina-df+4", "+14a", "+55a"), page)
        self.assertEqual((len(plan.add), len(plan.in_both)), (2, 0))

    def test_existing_link_is_kept(self):
        plan = plan_for(move_text("Nina-df+2", hit="[[Nina_combos#Staples|+34a]]"), combo_page("; df+2\n: 1"))
        self.assertEqual((len(plan.add), len(plan.linked)), (0, 1))

    def test_inherited_and_unknown_moves(self):
        inherited = "{{MoveInherit|Generic-1\n|id=Nina-1\n|hit=+30a\n}}"
        plan = plan_for(inherited, combo_page("; 1\n: 1\n; Low parry\n: 1"))
        self.assertEqual((len(plan.add), len(plan.held), len(plan.unmatched)), (0, 1, 1))

    def test_first_of_two_moves_is_the_starter(self):
        movelist = "\n".join([move_text("Nina-b+4", "+9", "+15"), move_text("Nina-b+1+4", "+34a")])
        for line in ["(CH b+4) b+1+4", "CH b+4 b+1+4"]:
            with self.subTest(line):
                plan = plan_for(movelist, combo_page("; [?] " + line + "\n: 1"))
                self.assertEqual(names(plan.add), [("b+4", "ch", "full")])
        for line in ["CH b+4 dash", "PKB b+4", "b+4 (on parry)"]:
            with self.subTest(line):
                self.assertEqual(len(plan_for(movelist, combo_page("; " + line + "\n: 1")).unmatched), 1)

    def test_zero_width_space_in_id(self):
        moves = parse_moves(move_text("Raven-(Back to wall).b,\u200bb,\u200bUB"))
        self.assertEqual(find_move(moves, "(back to wall) b,b,UB")[0], moves[0])

    def test_alias_field_and_end_of_list_on_the_same_line(self):
        moves = parse_moves("{{Move\n|id=Paul-CS.1+2\n|alias=PF\n|alt={{Dotlist|\n* qcf+1+2}}\n|hit=+71a\n}}")
        for command in ["qcf+1+2", "PF"]:
            self.assertEqual(find_move(moves, command)[0].id, "Paul-CS.1+2")

    def test_on_block(self):
        movelist = "{{Move\n|id=Jack-8-GMC.2\n|block=+11\n|hit=+31a (+5)\n|ch=\n}}"
        for line in ["GMC.2 ''on block''", "GMC.2 (on block)", "GMC.2 (Blocked)", "blocked GMC.2"]:
            with self.subTest(line):
                starters, sections = parse_starters(combo_page(mini="; [0] " + line + "\n: 1"))
                plan = make_plan(parse_moves(movelist), starters, sections, {})
                self.assertEqual(names(plan.add), [("GMC.2", "block", "mini")])
                after = add_links(movelist, plan, "Jack-8 combos", sections)
                self.assertIn("|block=[[Jack-8 combos#Mini-Combos|+11]]\n|hit=+31a (+5)", after)
                verify_only_links_added(movelist, after, "Jack-8 combos", 1)

    def test_other_entry_of_the_same_move(self):
        page = combo_page("; db+3+4\n: 1")
        first = move_text("Nina-db+3+4", hit="+36a (+26)", alt="ws3+4")
        for name, second, expected in [
            ("same frames", move_text("Nina-ws3+4", hit="+36a (+26)"), ["db+3+4", "ws3+4"]),
            ("other frames", move_text("Nina-ws3+4", hit="+20a"), ["db+3+4"]),
            ("other move", move_text("Nina-ws4", hit="+36a (+26)"), ["db+3+4"]),
        ]:
            with self.subTest(name):
                plan = plan_for(first + "\n" + second, page)
                self.assertEqual([link.move.command for link in plan.add], expected)
        linked = first.replace("+36a (+26)", "[[Nina combos#Staples|+36a (+26)]]")
        plan = plan_for(linked + "\n" + move_text("Nina-ws3+4", hit="+36a (+26)"), page)
        self.assertEqual([(link.move.command, link.reason) for link in plan.add], [("ws3+4", "same move as db+3+4")])

    def test_tornado_mark_is_ignored(self):
        plan = plan_for(move_text("Paul-qcf+3+4", "+5", "+60a"), combo_page("; CH qcf+3+4 T!\n: 1"))
        self.assertEqual(names(plan.add), [("qcf+3+4", "ch", "full")])

    def test_alias(self):
        moves = parse_moves(move_text("Nina-SWA.b+4", hit="+50a"))
        starters, sections = parse_starters(combo_page("; SWA.4\n: 1"))
        aliases = read_aliases(["character;combo_page;movelist", "nina;SWA.4;SWA.b+4", "law;1;2"], "nina")
        self.assertEqual(len(make_plan(moves, starters, sections, {}).unmatched), 1)
        self.assertEqual(names(make_plan(moves, starters, sections, {}, aliases).add), [("SWA.b+4", "hit", "full")])
        with self.assertRaises(ValueError):
            make_plan(moves, starters, sections, {}, {"SWA.4": "SWA.9"})

    def test_unknown_move_in_decisions(self):
        with self.assertRaises(ValueError):
            plan_for(move_text("Nina-1"), combo_page(), {("df+9", "hit"): "full"})


class AddLinksTest(unittest.TestCase):
    movelist = "intro\n" + move_text("Nina-df+2", hit=" +34a (+24)") + "\n" + move_text("Nina-db+3", "+4c", "+13a")

    def test_only_the_links_are_added(self):
        page = combo_page("; df+2\n: 1", "; CH db+3\n: 1")
        starters, sections = parse_starters(page)
        plan = make_plan(parse_moves(self.movelist), starters, sections, {})
        after = add_links(self.movelist, plan, "Nina combos", sections)
        self.assertIn("\n|hit= [[Nina combos#Staples|+34a (+24)]]\n", after)
        self.assertIn("\n|ch=[[Nina combos#Mini-Combos|+13a]]\n", after)
        verify_only_links_added(self.movelist, after, "Nina combos", 2)

    def test_verify_finds_other_changes(self):
        for after in [self.movelist.replace("intro", "Intro"), self.movelist + "\n",
                      self.movelist.replace("+13a", "[[Nina combos#Staples|+14a]]")]:
            with self.assertRaises(AssertionError):
                verify_only_links_added(self.movelist, after, "Nina combos", 1)


class ReadDecisionsTest(unittest.TestCase):
    header = "character;move;field;decision"

    def test_only_the_given_character(self):
        lines = [self.header, "nina;db+2;ch;full", "law;df+2;hit;skip"]
        self.assertEqual(read_decisions(lines, "nina"), {("db+2", "ch"): "full"})

    def test_mistakes(self):
        for row in ["nina;db+2;startup;full", "nina;db+2;ch;maybe"]:
            with self.assertRaises(ValueError):
                read_decisions([self.header, row], "nina")


if __name__ == "__main__":
    unittest.main()
