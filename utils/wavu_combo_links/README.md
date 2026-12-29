# Wavu combo links

Links the block, hit and counter hit frames of one character to the `Staples` or
`Mini-combos` section of the combo page, for the moves which are listed as starters there.

```
tekkendocs>python utils\wavu_combo_links\add_combo_links.py nina -O <folder>
```

It downloads both pages and writes the edited movelist and a report to the folder. Nothing is
uploaded, and `data\t8\wavu` is not changed. Read the report, and then:

1. Run the same command with `--check`, which tells if the page was edited on wavu since the download.
2. Paste the edited movelist into the edit page on wavu.
3. Use "Show changes" before saving. Only the links should differ.

Starters which are unclear are held back, for example when a footnote says that the combo only works
at the wall. Other footnotes are shown in the report. To decide on a starter, add it to
`decisions.csv` with `full`, `mini` or `skip`, and run again. `move` is the command as the report
shows it.

A starter which is listed in both sections is linked to `Staples`. The script warns about it, since it
is probably a mistake on the combo page.

Some moves have an entry for each input on the movelist, like `db+3+4` and `ws3+4`. All of them are
linked if they have the same frames.

## Moves missing on the combo page

A move is only linked if the combo page lists it. This prints the moves which are not listed, but have
frames that look like a launch, as a list to send to someone who edits wavu:

```
tekkendocs>python utils\wavu_combo_links\list_missing_starters.py nina
```

The Claude skill `/missing-combos nina` does the same and checks the list.

## Files

- `add_combo_links.py`: the command, which downloads the pages and writes the result
- `combo_links.py`: the rules for matching starters to moves, tested in `test_combo_links.py`
- `list_missing_starters.py` and `missing_starters.py`: the list of moves missing on the combo page
- `decisions.csv`: the starters someone has decided on
- `aliases.csv`: moves which are written differently on the combo page and the movelist

The names of characters and the connection to wavu come from `utils\wavu-wikitext`. This folder has
underscores in the name, since the tests are only found in folders python can import.
