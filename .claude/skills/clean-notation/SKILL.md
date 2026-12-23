---
name: clean-notation
description: Make the move notation in a tekkendocs character guide consistent (DF1, df1 and DF+1 become df+1) and put moves in the text in double quotes so they become links, in the English csv and its translations. Use when the user wants a guide's commands, notation or move links cleaned up.
---

This only changes how moves look, so it gets its own PR, after any `fix-guide` work on the same guide. Ask the user whether the author is fine with it before uploading to the sheet.

1. On an up-to-date `main`, run `scripts/downloadGuides.py` with `C:/Python311/python.exe`. If the guide changed, follow step 1 of the `fix-guide` skill first.
2. Run `python .claude/skills/clean-notation/scripts/clean_notation.py <guide-id>`. It lists every change. Look for text that is not a move, then run it again with `--write`.
3. Fix by hand, in all languages:
   - moves of another character, e.g. `Hwo "df+4"`. Remove the quotes, since the link goes to this guide's character.
   - the moves it lists as unsure, e.g. `3` or `1,2`. Quote the ones that are moves.
   - the translated cells it reports, so they quote the same moves as the English cell.
   - what is still inconsistent within the guide, e.g. `SEN2` next to `SEN 2`.

   Capitals that carry meaning stay: held directions (`df+1,1,D`), `f,f,F+2` and stance names.
4. Show the user the list of changes and wait for approval. Then upload the English csv as in step 4 of `fix-guide`. The user uploads the translations to the CDN.
