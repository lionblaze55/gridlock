#!/usr/bin/env python3
"""Copy wiki/*.md into the repository's GitHub wiki (the "Wiki" tab).

    python3 tools/publish_github_wiki.py

GitHub creates the wiki's own git repository only after its first page exists, so open the Wiki tab once and save
any page first. Then run this from a machine that can push to the repository. It clones
https://github.com/lionblaze55/gridlock.wiki.git into a temporary folder, writes every page (pages under wiki/dev/
become "Dev-<name>", because GitHub wikis are flat), fixes the links, and pushes.
The website copy (docs/wiki/) is built separately with `python3 tools/dev.py wiki`.
"""
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WIKI_GIT = sys.argv[1] if len(sys.argv) > 1 else 'https://github.com/lionblaze55/gridlock.wiki.git'
BLOB = 'https://github.com/lionblaze55/gridlock/blob/main/'


def flat(rel):
    """wiki-relative path of a .md file -> GitHub wiki page name"""
    p = Path(rel)
    return ('Dev-' if p.parts[0] == 'dev' else '') + p.stem


def main():
    tmp = Path(tempfile.mkdtemp())
    if subprocess.run(['git', 'clone', '--depth', '1', WIKI_GIT, str(tmp / 'w')]).returncode:
        print('Could not clone the wiki. Create its first page on GitHub (Wiki tab → Create the first page), then try again.')
        return 1
    dst = tmp / 'w'
    src = ROOT / 'wiki'
    for md in src.rglob('*.md'):
        rel = md.relative_to(src)
        text = md.read_text()

        def link(m):
            label, url = m.group(1), m.group(2)
            if re.match(r'[a-z]+:', url):
                return m.group(0)
            path, _, frag = url.partition('#')
            if not path:
                return m.group(0)
            target = (rel.parent / path)
            parts = []
            for part in target.parts:
                if part == '..':
                    if parts:
                        parts.pop()
                    else:
                        parts.append('..')
                else:
                    parts.append(part)
            norm = '/'.join(parts)
            frag = ('#' + frag) if frag else ''
            if norm.endswith('.md') and not norm.startswith('..'):
                return f'[{label}]({flat(norm)}{frag})'
            return f'[{label}]({BLOB}{norm.replace("../", "", 1)}{frag})'
        text = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, text)
        (dst / (flat(rel.as_posix()) + '.md')).write_text(text)
    side = ['**Playing**', ''] + [f'- [{p.stem.replace("-", " ")}]({p.stem})' for p in sorted(src.glob('*.md'))] + ['', '**Developers**', ''] + \
        [f'- [{p.stem.replace("-", " ")}](Dev-{p.stem})' for p in sorted((src / 'dev').glob('*.md'))]
    (dst / '_Sidebar.md').write_text('\n'.join(side) + '\n')
    subprocess.run(['git', 'add', '-A'], cwd=dst)
    if subprocess.run(['git', 'diff', '--cached', '--quiet'], cwd=dst).returncode == 0:
        print('The GitHub wiki is already up to date.')
        return 0
    subprocess.run(['git', 'commit', '-m', 'Update wiki from wiki/ in the main repository'], cwd=dst, check=True)
    r = subprocess.run(['git', 'push'], cwd=dst).returncode
    shutil.rmtree(tmp, ignore_errors=True)
    print('Pushed.' if r == 0 else 'Push failed.')
    return r


if __name__ == '__main__':
    sys.exit(main())
