---
name: missing-combos
description: List the moves of a character that probably start a combo but are missing on the combo page of wavu.wiki, ready to send to a wavu editor. Pass one or more character ids.
disable-model-invocation: true
---

For each character id given, write a list the user can paste to a wavu editor on Discord.

## Steps

1. Run `python utils/wavu_combo_links/list_missing_starters.py <char>`. It downloads the current wavu pages and prints the list. Below the list it prints the lines of the combo page it could not match to a move.
2. Compare every unmatched line with the list. When a line is one of the listed moves in another notation (`WS 2` and `ws2`, a stance written another way), that move is not missing: take it off the list.
3. Compare the list with the starters in `#combos_beginner`, `#combos_normal` and `#combos_small` of `data/guides/<char>/<char>-guide.csv`, if the guide exists. A move the guide has a full combo for goes under "Probably full combos". Guides and wavu write moves differently, so match loosely (`CH f2,1,3` is `CH f+2,1,3`).
4. Move what the user has confirmed in the conversation to a first section, "Gives a full combo".

The frames come from the script. Keep them, and the moves the script found, as they are; the steps above are the only changes.

## The answer

Put the list, and nothing else, in a ```` ```text ```` code block per character. Discord allows 2000 characters in a message: split a longer list at a section and label the parts (1/2), (2/2).

After the block, tell the user in a few lines what you moved or took off and why, and which moves the guide supports.
