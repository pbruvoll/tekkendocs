---
name: fix-guide
description: Correct mistakes in a tekkendocs English character guide (wrong facts, typos) in the repo csv, and upload the verified fixes to the Google Sheet. Use when the user wants a guide checked or corrected, or wants guide fixes uploaded to the sheet.
---

The guide belongs to its author: fix what is wrong, and leave opinions, advice and phrasing as written. Run the scripts in `scripts/` with `C:/Python311/python.exe`; the repo's `.venv` lacks `gspread`.

1. **Update all guides.** On an up-to-date `main`, run `scripts/downloadGuides.py`. If any guide changed, open a PR with the unedited csv files, listing which of them have translations that are now outdated. Continue when it is merged. The fixes get their own PR, so the authors' updates and our fixes stay apart (the repo squashes). The commit on `main` is the **base** in step 4.

2. **Find the mistakes.** Check every claim in the csv against:
   - `data/wavuConvertedCsv/<char>/<char>-special.csv`. `Notes` holds the frames for stance transitions and cancels.
   - the patch notes: `.claude/skills/guide-update-list/scripts/wavu_patch_notes.py <char> --since <version>`
   - the rest of the guide, e.g. a combo starter that the text says needs a counter hit
   - spelling. Tekken lingo is correct (ob, ch, KND, oki).
   - quotes. Double quotes mark a move and become a link; other words, names and terms take single quotes (`'electric'`). Keep named links, `"[Twin pistons](ws 1,2)"`, and bold headings, `"Strong Movement:"`.

   A finding is a **fix** when the correct version is certain, otherwise a **question** for the author. Something missing from the frame data is a question. If much of the guide is outdated, suggest `/guide-update-list` instead.

3. **Edit the csv.** Change only the wrong words and keep the number of rows. Then show the user the fixes to facts (cell, was, now, evidence), the spelling fixes in one line, and the questions as text to paste to the author. Wait for approval.

4. **Upload.** Preview with `scripts/uploadGuideFixes.py <guide-id> --base <base>`, and add `--write` once the user has approved the upload. Show the user any blocked cell. Done when `scripts/downloadGuides.py` leaves the csv unchanged.

5. **Update the translations** of the changed cells with the `translate-guide` skill. If questions to the author are open, ask whether to wait, so the user uploads to the CDN only once.
