"""Rewrites moves in a guide csv and its translations to the style of the frame data, df+1.

  python clean_notation.py <guide-id> [--write]

<guide-id> is the csv name without "-guide.csv", e.g. lars.
Lists the replacements with how many times each is made. Only changes the files with --write.

  DF1, df1, DF+1 => df+1      FF2 => ff+2      F,N,B+2 => f,n,b+2
"""
import collections
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'translate-guide' / 'scripts'))
from guide_csv import GUIDES, QUOTED, dump, load, prose_cells  # noqa: E402

# Directions followed by a button. ASCII only, since japanese text has no space before a move.
# A letter or number in front means it is something else, e.g. WS1, SS2, qcf+1 or 14f
DIRECTION = r'(?:df|db|uf|ub|d|b|u|f|n)'
MOVE = re.compile(
    rf'(?<![A-Za-z0-9])((?:fff|ff|{DIRECTION}(?:, ?{DIRECTION})*))\+?(?=[1-4](?![05-9]))', re.IGNORECASE
)
HELD_FORWARD = re.compile(r'f(,f)?,F\+')  # f,F+2 and f,f,F+2 are how the frame data writes them
URL = re.compile(r'(https?://\S+)')
SKIPPED_SECTIONS = {'#credits', '#about', '#about_author'}


def clean(text, replacements):
    def replace(match):
        old = match.group(0)
        new = old if HELD_FORWARD.fullmatch(old) else match.group(1).lower().replace(' ', '') + '+'
        if new != old:
            button = match.string[match.end()]
            replacements[old + button, new + button] += 1
        return new

    parts = URL.split(text)  # every other part is a url
    return ''.join(part if i % 2 else MOVE.sub(replace, part) for i, part in enumerate(parts))


def clean_rows(rows, replacements):
    section, out = None, []
    for row in rows:
        if row and row[0].startswith('#'):
            section = row[0].strip()
        skip = section in SKIPPED_SECTIONS
        out.append(row if skip else [clean(cell, replacements) for cell in row])
    return out


def differences(en, translated):
    """Cells where the translation no longer has the same moves as the english guide"""
    prose = set(prose_cells(en))
    cells = set()
    for i, (a, b) in enumerate(zip(en, translated)):
        for j, (x, y) in enumerate(zip(a, b)):
            if (i + 1, j) in prose:
                x, y = sorted(QUOTED.findall(x)), sorted(QUOTED.findall(y))
            if x != y:
                cells.add((i + 1, j))
    return cells


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    args = [arg for arg in sys.argv[1:] if arg != '--write']
    if len(args) != 1:
        sys.exit(__doc__)
    paths = sorted(GUIDES.glob(f'*/{args[0]}-guide*.csv'))  # the english guide sorts last
    english = next((path for path in paths if path.name == f'{args[0]}-guide.csv'), None)
    if not english:
        sys.exit(f'Did not find {args[0]}-guide.csv')

    replacements = collections.Counter()
    en = load(english)
    cleaned = {english: clean_rows(en, replacements)}
    for (old, new), count in sorted(replacements.items(), key=lambda item: (item[0][1], item[0][0])):
        print(f'{old} => {new}  ({count})')
    print(f'{replacements.total()} replacements in {english.name}')

    for path in paths:
        if path == english:
            continue
        rows = load(path)
        cleaned[path] = clean_rows(rows, collections.Counter())
        if new := differences(cleaned[english], cleaned[path]) - differences(en, rows):
            sys.exit(f'{path.name}: the moves would differ from the english guide in {sorted(new)}')
    print(f'{len(paths) - 1} translations get the same replacements')

    if '--write' in sys.argv:
        for path, rows in cleaned.items():
            path.write_bytes(dump(rows))
        print('Written')


if __name__ == '__main__':
    main()
