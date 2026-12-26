"""Refresh or verify content-versioned geometry lab CSS/JS references."""
import argparse
import hashlib
from pathlib import Path
import re
import sys

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check', action='store_true')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1] / 'advent'
page = root / 'protein-geometry.html'
original = page.read_text()
pattern = re.compile(r'((?:src|href)=")((?:protein-geometry[^"?]*|protein-residue-data)\.(?:js|css))(?:\?v=[^" ]*)?(")')

def version(match):
    filename = match[2]
    digest = hashlib.sha256((root / filename).read_bytes()).hexdigest()[:12]
    return match[1] + filename + '?v=' + digest + match[3]

updated, count = pattern.subn(version, original)
if count != 6:
    sys.exit(f'Expected 6 local CSS/JS references, found {count}.')
if args.check:
    if updated != original:
        sys.exit('Stale geometry asset versions. Run python3 scripts/version_protein_assets.py')
    print('Geometry CSS/JS content versions match.')
else:
    page.write_text(updated)
    print(f'Updated {count} geometry asset versions.')
