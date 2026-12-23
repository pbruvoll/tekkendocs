"""Makes the moves in a guide csv and its translations consistent.

  python clean_notation.py <guide-id> [--write]

<guide-id> is the csv name without "-guide.csv", e.g. lars.
Lists the changes with how many times each is made. Only changes the files with --write.

Style:  DF1, df1, DF+1 => df+1      FF2 => ff+2      F,N,B+2 => f,n,b+2
Quotes: moves in the text get double quotes, which the site turns into a link. Only moves
        that exist in the frame data. Moves of only buttons, e.g. 3 or 1,2, are listed
        instead, since they can also be plain numbers.
"""
import collections
import csv
import pathlib
import re
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parents[2] / 'translate-guide' / 'scripts'))
from guide_csv import GUIDES, QUOTED, dump, load, prose_cells  # noqa: E402

FRAME_DATA = GUIDES.parent / 'wavuConvertedCsv'

# Directions followed by a button. ASCII only, since japanese text has no space before a move.
# A letter or number in front means it is something else, e.g. WS1, SS2, qcf+1 or 14f
DIRECTION = r'(?:df|db|uf|ub|d|b|u|f|n)'
MOVE = re.compile(
    rf'(?<![A-Za-z0-9])((?:fff|ff|{DIRECTION}(?:, ?{DIRECTION})*))\+?(?=[1-4](?![05-9]))', re.IGNORECASE
)
HELD_FORWARD = re.compile(r'f(,f)?,F\+')  # f,F+2 and f,f,F+2 are how the frame data writes them
URL = re.compile(r'(https?://\S+)')
SKIPPED_SECTIONS = {'#credits', '#about', '#about_author'}

# Quotes and links are kept as they are
NOT_PLAIN = re.compile(r'(".*?"|\[[^\]]*\]\([^)]*\)|https?://\S+)')
# These show their text without links, see Punishers.tsx and AboutAuthor.tsx
SECTIONS_WITHOUT_LINKS = {
    None,
    '#punishers_standing',
    '#punishers_crouching',
    '#punishers_whiff',
    '#resources_external',
    *SKIPPED_SECTIONS,
}


def compress(command):
    """Same as compressCommand in app/utils/commandUtils.ts"""
    command = re.sub(r'^CH ', '', command).replace('WR', 'fff', 1).replace('hFC', 'FC', 1)
    command = re.sub(r'[ .+/()]', '', re.sub(r'\([^)]*\)$', '', command)).lower()
    return re.sub(r'(?<=[a-z]),(?=[a-z])', '', command)


def load_frame_data(char):
    """The compressed commands of the character, and a regex for moves written in a text"""
    with open(FRAME_DATA / char / f'{char}-special.csv', encoding='utf-8', newline='') as file:
        commands = [row[0] for row in list(csv.reader(file, delimiter=';'))[1:] if row]
    prefixes = {'FC', 'WS', 'SS', 'WR', 'BT', 'CH', 'H'}
    for command in commands:
        prefixes.update(re.findall(r'([A-Za-z]{2,})\.', command))
    prefix = '|'.join(sorted(prefixes, key=lambda p: (-len(p), p)))
    buttons = r'[1-4](?:\+[1-4])*'
    direction = rf'(?:qcf|qcb|hcf|hcb|fff|ff|{DIRECTION}(?:,{DIRECTION})*)\+?'
    # what comes after a move part of a longer one is not guessed at, e.g. df+3~d or 1+2/1+4
    move = re.compile(
        rf'(?<![A-Za-z0-9+,.~/])(?:(?:{prefix})[ .]?){{0,2}}(?:{direction})?{buttons}'
        rf'(?:,(?:{direction})?{buttons})*(?![A-Za-z0-9+~*]|[,/.][A-Za-z0-9])',
        re.IGNORECASE,
    )
    return {compress(command) for command in commands}, move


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


def quote(text, frame_data, quoted, unsure):
    commands, move = frame_data

    def replace(match):
        old = match.group(0)
        if compress(old) not in commands:
            return old
        if not re.search('[A-Za-z]', old):
            unsure[old] += 1
            return old
        quoted[old] += 1
        return f'"{old}"'

    parts = NOT_PLAIN.split(text)
    return ''.join(part if i % 2 else move.sub(replace, part) for i, part in enumerate(parts))


def clean_rows(rows, frame_data):
    """Returns the cleaned rows, and counters of the replaced, quoted and unsure moves"""
    replacements, quoted, unsure = (collections.Counter() for _ in range(3))
    prose = set(prose_cells(rows))
    section, out = None, []
    for i, row in enumerate(rows):
        if row and row[0].startswith('#'):
            section = row[0].strip()
        new = list(row)
        for j, cell in enumerate(row):
            if section not in SKIPPED_SECTIONS:
                new[j] = clean(cell, replacements)
            # an unmatched quote would pair up with the new ones
            if (i + 1, j) in prose and section not in SECTIONS_WITHOUT_LINKS and cell.count('"') % 2 == 0:
                new[j] = quote(new[j], frame_data, quoted, unsure)
        out.append(new)
    return out, replacements, quoted, unsure


def differences(en, translated):
    """Cells where the translation does not have the same moves as the english guide"""
    prose = set(prose_cells(en))
    cells = set()
    for i, (a, b) in enumerate(zip(en, translated)):
        for j, (x, y) in enumerate(zip(a, b)):
            if (i + 1, j) in prose:
                x, y = sorted(QUOTED.findall(x)), sorted(QUOTED.findall(y))
            if x != y:
                cells.add((i + 1, j))
    return cells


def print_counter(title, counter):
    print(f'{title}: {counter.total()}')
    print('  ' + '   '.join(f'{key} ({count})' for key, count in sorted(counter.items())))


def main():
    sys.stdout.reconfigure(encoding='utf-8')
    args = [arg for arg in sys.argv[1:] if arg != '--write']
    if len(args) != 1:
        sys.exit(__doc__)
    paths = sorted(GUIDES.glob(f'*/{args[0]}-guide*.csv'))
    english = next((path for path in paths if path.name == f'{args[0]}-guide.csv'), None)
    if not english:
        sys.exit(f'Did not find {args[0]}-guide.csv')

    frame_data = load_frame_data(english.parent.name)
    en = load(english)
    new_en, replacements, quoted, unsure = clean_rows(en, frame_data)
    print_counter('New style', collections.Counter({f'{a} => {b}': n for (a, b), n in replacements.items()}))
    print_counter('Gets double quotes', quoted)
    print_counter('Not changed, a move or a number', unsure)

    cleaned = {english: new_en}
    for path in paths:
        if path == english:
            continue
        rows = load(path)
        cleaned[path] = clean_rows(rows, frame_data)[0]
        new = differences(new_en, cleaned[path]) - differences(en, rows)
        print(f'{path.name}: ' + (f'fix by hand, other moves quoted than in english: {sorted(new)}' if new else 'ok'))

    if '--write' in sys.argv:
        for path, rows in cleaned.items():
            path.write_bytes(dump(rows))
        print('Written')


if __name__ == '__main__':
    main()
