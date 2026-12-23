"""Uploads fixes made in a guide csv in the repo to its sheet in the T8 spreadsheet.

  python scripts/uploadGuideFixes.py <guide-id> --base <commit> [--write]

<guide-id> is the csv name without "-guide.csv", e.g. lars.
<commit> holds the author's version of the csv, the one the fixes were made on top of.

Only the cells that differ between <commit> and the csv on disk are uploaded, and only
their text, so the formatting of the sheet is kept. Nothing is uploaded when one of the
cells has been changed in the sheet since <commit>, or when it holds a formula or partly
formatted text (e.g. one bold word), which would be lost.

Without --write it only lists the changes, using the read-only service account.
With --write it signs in with your own google login, same as utils/uploadCsv.py.
"""

import argparse
import csv
import io
import os
import subprocess
import sys

import gspread

from downloadGuides import (
    CSV_SEP,
    GUIDE_SUFFIX,
    SPREADSHEET_ID,
    authorize,
    fail,
    loadAdditionalGuideIds,
    loadCharacterIds,
    repoRoot,
)

COLUMNS = "ABC"


def parseCsv(content):
    """Line breaks inside a cell are CRLF in the csv, but LF in the sheet"""
    rows = csv.reader(io.StringIO(content.decode("utf-8"), newline=""), delimiter=CSV_SEP)
    return [[cell.replace("\r\n", "\n") for cell in row] for row in rows]


def getCell(rows, row, column):
    """Sheets leaves out the empty cells at the end of a row, and empty rows at the end"""
    if row < len(rows) and column < len(rows[row]):
        return rows[row][column]
    return ""


def loadVersions(guideId, base):
    """Returns the rows of the csv at the base commit and of the csv on disk"""
    characterId = {**{id: id for id in loadCharacterIds()}, **loadAdditionalGuideIds()}.get(guideId)
    if not characterId:
        fail(guideId + " is not a guide")
    gitPath = "data/guides/" + characterId + "/" + guideId + GUIDE_SUFFIX + ".csv"
    result = subprocess.run(["git", "show", base + ":" + gitPath], cwd=repoRoot, capture_output=True)
    if result.returncode != 0:
        fail(result.stderr.decode("utf-8").strip())
    with open(os.path.join(repoRoot, gitPath), "rb") as file:
        return parseCsv(result.stdout), parseCsv(file.read())


def loadSpecialCells(gSheet, title):
    """Returns the (row, column) of the cells with a formula or partly formatted text"""
    metadata = gSheet.fetch_sheet_metadata(
        {
            "ranges": "'" + title + "'!A:C",
            "fields": "sheets.data.rowData.values(userEnteredValue.formulaValue,textFormatRuns)",
        }
    )
    rowData = metadata["sheets"][0]["data"][0].get("rowData", [])
    return {
        (row, column)
        for row, data in enumerate(rowData)
        for column, cell in enumerate(data.get("values", []))
        if cell.get("userEnteredValue") or cell.get("textFormatRuns")
    }


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parser = argparse.ArgumentParser(
        description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter
    )
    parser.add_argument("guideId")
    parser.add_argument("--base", required=True, help="commit with the author's version")
    parser.add_argument("--write", action="store_true", help="upload the changes")
    args = parser.parse_args()

    baseRows, fixedRows = loadVersions(args.guideId, args.base)
    if len(baseRows) != len(fixedRows):
        fail("The number of rows differs from " + args.base + ". Add or remove rows in the sheet instead")

    title = args.guideId + GUIDE_SUFFIX
    gc = gspread.oauth() if args.write else authorize()
    gSheet = gc.open_by_key(SPREADSHEET_ID)
    worksheet = gSheet.worksheet(title)
    sheetRows = worksheet.get("A:C")
    specialCells = loadSpecialCells(gSheet, title)

    updates = []
    blocked = 0
    for row in range(len(fixedRows)):
        for column, letter in enumerate(COLUMNS):
            old, new = getCell(baseRows, row, column), getCell(fixedRows, row, column)
            if old == new:
                continue
            current = getCell(sheetRows, row, column)
            cellName = letter + str(row + 1)
            if current == new:
                print(cellName + ": already in the sheet")
                continue
            if current != old:
                blocked += 1
                print(cellName + ": BLOCKED, changed in the sheet since " + args.base + "\n  sheet: " + current)
            elif (row, column) in specialCells:
                blocked += 1
                print(cellName + ": BLOCKED, has a formula or partly formatted text, edit it by hand")
            else:
                updates.append({"range": cellName, "values": [[new]]})
                print(cellName + ":")
            print("  - " + old + "\n  + " + new)

    if blocked:
        fail(str(blocked) + " blocked cells, nothing was uploaded")
    if not updates:
        print("Nothing to upload")
    elif not args.write:
        print(str(len(updates)) + " cells to upload. Run again with --write to upload them")
    else:
        worksheet.batch_update(updates, value_input_option="RAW")
        print("Uploaded " + str(len(updates)) + " cells to " + title)


if __name__ == "__main__":
    main()
