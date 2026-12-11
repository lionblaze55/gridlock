#!/usr/bin/env python3
"""Turn wiki/*.md into web pages under docs/wiki/ for the GitHub Pages site.

    python3 tools/build_wiki.py [OUTPUT_DIR]      (default: _site/wiki, which `tools/dev.py site` uses)

The Markdown in wiki/ stays the source (it reads fine on GitHub too); this writes one HTML page per .md file with
the site's look and a sidebar. Only the Markdown the wiki uses is supported: headings, paragraphs, lists (one level
plus nested items), tables, fenced code, inline code, bold, italics and links. No dependencies.
"""
import html
import os
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'wiki'
OUT = ROOT / '_site' / 'wiki'
REPO = 'https://github.com/lionblaze55/gridlock/blob/main/'

PLAYER = ['Home', 'Getting-Started', 'Controls', 'The-City', 'Making-Money', 'Cars-and-Vehicles', 'Police-and-Wanted',
          'Weapons-and-Combat', 'Hacking-and-Devices', 'Property-and-Businesses', 'Phone', 'Life-and-Activities',
          'Multiplayer', 'Settings', 'FAQ']
DEV = ['dev/Architecture', 'dev/Conventions', 'dev/Systems', 'dev/Tools', 'dev/Release-Checklist', 'dev/Code-Map']


def slug(text):
    return re.sub(r'[^a-z0-9 -]', '', text.lower()).strip().replace(' ', '-')


def inline(t, here):
    """Inline Markdown → HTML for one line of text. `here` is the page's path relative to wiki/ (for links)."""
    codes = []
    t = re.sub(r'`([^`]+)`', lambda m: codes.append(m.group(1)) or f'\x00{len(codes) - 1}\x00', t)
    t = html.escape(t, quote=False)

    def link(m):
        text, url = m.group(1), m.group(2)
        if not re.match(r'[a-z]+:', url):
            path, _, frag = url.partition('#')
            frag = ('#' + frag) if frag else ''
            if not path:
                url = frag
            else:
                target = os.path.normpath(os.path.join('wiki', os.path.dirname(here), path))   # path from the repo root
                if target.startswith('wiki/') and target.endswith('.md'):
                    url = os.path.relpath(target[5:-3] + '.html', os.path.dirname(here) or '.') + frag
                else:   # a file elsewhere in the repo (source, APK, changelog…): link to it on GitHub
                    url = (REPO.replace('/blob/', '/raw/') if target.endswith('.apk') else REPO) + target + frag
        return f'<a href="{html.escape(url)}">{text}</a>'
    t = re.sub(r'\[([^\]]+)\]\(([^)\s]+)\)', link, t)
    t = re.sub(r'\*\*([^*]+)\*\*', r'<strong>\1</strong>', t)
    t = re.sub(r'(?<![\w*])\*([^*\s][^*]*)\*(?![\w*])', r'<em>\1</em>', t)
    t = re.sub(r'(https?://[^\s<]+[^\s<.,)])(?![^<]*</a>)(?![^<]*">)', r'<a href="\1">\1</a>', t)
    return re.sub(r'\x00(\d+)\x00', lambda m: '<code>' + html.escape(codes[int(m.group(1))]) + '</code>', t)


def convert(md, here):
    out, lines, i = [], md.split('\n'), 0
    title = ''
    while i < len(lines):
        ln = lines[i]
        if ln.startswith('```'):
            j = i + 1
            while j < len(lines) and not lines[j].startswith('```'):
                j += 1
            out.append('<pre><code>' + html.escape('\n'.join(lines[i + 1:j])) + '</code></pre>')
            i = j + 1
            continue
        m = re.match(r'(#{1,4})\s+(.*)', ln)
        if m:
            n, text = len(m.group(1)), m.group(2)
            if n == 1 and not title:
                title = text
            out.append(f'<h{n} id="{slug(text)}">{inline(text, here)}</h{n}>')
            i += 1
            continue
        if ln.startswith('|'):
            rows = []
            while i < len(lines) and lines[i].startswith('|'):
                rows.append([c.strip() for c in lines[i].strip().strip('|').split('|')])
                i += 1
            head, body = rows[0], [r for r in rows[1:] if not all(re.match(r'^:?-+:?$', c) for c in r)]
            t = '<div class="tw"><table><thead><tr>' + ''.join(f'<th>{inline(c, here)}</th>' for c in head) + '</tr></thead><tbody>'
            t += ''.join('<tr>' + ''.join(f'<td>{inline(c, here)}</td>' for c in r) + '</tr>' for r in body)
            out.append(t + '</tbody></table></div>')
            continue
        if re.match(r'\s*([-*]|\d+\.)\s', ln):
            ordered = bool(re.match(r'\s*\d+\.', ln))
            items = []
            while i < len(lines) and (re.match(r'\s*([-*]|\d+\.)\s', lines[i]) or (lines[i].startswith('   ') and lines[i].strip())):
                cur = lines[i]
                mm = re.match(r'(\s*)([-*]|\d+\.)\s+(.*)', cur)
                if mm:
                    items.append([len(mm.group(1)), mm.group(3)])
                elif items:
                    items[-1][1] += ' ' + cur.strip()
                i += 1
            tag = 'ol' if ordered else 'ul'
            html_items, k = [], 0
            while k < len(items):
                ind, text = items[k]
                sub = []
                k += 1
                while k < len(items) and items[k][0] > ind:
                    sub.append(items[k][1]); k += 1
                inner = inline(text, here) + ('<ul>' + ''.join(f'<li>{inline(s, here)}</li>' for s in sub) + '</ul>' if sub else '')
                html_items.append(f'<li>{inner}</li>')
            out.append(f'<{tag}>' + ''.join(html_items) + f'</{tag}>')
            continue
        if not ln.strip():
            i += 1
            continue
        para = []
        while i < len(lines) and lines[i].strip() and not re.match(r'(#{1,4}\s|```|\||\s*([-*]|\d+\.)\s)', lines[i]):
            para.append(lines[i].strip()); i += 1
        out.append('<p>' + inline(' '.join(para), here) + '</p>')
    return title, '\n'.join(out)


PAGE = '''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} · Gridlock wiki</title><link rel="icon" href="{root}img/icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Bungee&family=Rubik:wght@400;500;700&display=swap" rel="stylesheet">
<style>
:root{{--bg:#0d1219;--panel:#141b25;--line:#253141;--text:#e8edf3;--dim:#9aa7b7;--gold:#f2c230}}
*{{box-sizing:border-box}} body{{margin:0;background:var(--bg);color:var(--text);font:16.5px/1.62 Rubik,system-ui,sans-serif}}
a{{color:var(--gold)}} header{{border-bottom:1px solid var(--line);padding:12px 22px;display:flex;gap:14px;align-items:center}}
header a.b{{font:20px Bungee,Impact,sans-serif;text-decoration:none;color:var(--gold)}} header span{{color:var(--dim);font-size:14px}}
header .r{{margin-left:auto;display:flex;gap:16px;font-size:14px}}
.wrap{{display:grid;grid-template-columns:250px minmax(0,1fr);max-width:1180px;margin:0 auto}}
nav{{border-right:1px solid var(--line);padding:22px 18px;font-size:14.5px;position:sticky;top:0;align-self:start;max-height:100vh;overflow:auto}}
nav h4{{font:12px Bungee,sans-serif;color:var(--dim);letter-spacing:.05em;margin:18px 0 6px}} nav h4:first-child{{margin-top:0}}
nav a{{display:block;color:#c9d2dd;text-decoration:none;padding:3px 8px;border-radius:6px}} nav a:hover{{background:var(--panel)}} nav a.on{{background:var(--panel);color:var(--gold)}}
main{{padding:26px 34px 60px;min-width:0}} h1{{font:34px/1.1 Bungee,Impact,sans-serif;color:var(--gold);margin:6px 0 18px}}
h2{{font:20px Bungee,Impact,sans-serif;margin:34px 0 10px}} h3{{font-size:18px;margin:24px 0 8px;color:var(--gold)}}
.tw{{overflow-x:auto}} table{{border-collapse:collapse;width:100%;font-size:15px;margin:10px 0 18px}} th{{text-align:left;color:var(--dim);font-weight:500;border-bottom:2px solid var(--line);padding:7px 10px 7px 0}}
td{{border-bottom:1px solid var(--line);padding:7px 10px 7px 0;vertical-align:top}}
code{{font:13.5px ui-monospace,Menlo,Consolas,monospace;background:#1b2430;border-radius:4px;padding:1px 5px}}
pre{{background:#0a0f15;border:1px solid var(--line);border-radius:10px;padding:12px 14px;overflow-x:auto}} pre code{{background:none;padding:0;color:#cfe3ff}}
li{{margin:4px 0}} nav summary{{display:none;cursor:pointer;color:var(--gold);font-weight:500}} footer{{color:var(--dim);font-size:13.5px;margin-top:40px;border-top:1px solid var(--line);padding-top:14px}}
@media(max-width:820px){{.wrap{{grid-template-columns:1fr}} nav{{position:static;max-height:none;border-right:0;border-bottom:1px solid var(--line);padding:12px 18px}} nav summary{{display:block}} nav details[open] > :not(summary){{}} nav details[open]{{columns:2}} nav details[open] summary{{column-span:all;margin-bottom:8px}} nav h4{{break-after:avoid}} main{{padding:20px 18px 50px}} h1{{font-size:27px}}}}
</style></head><body>
<header><a class="b" href="{root}index.html">Gridlock</a><span>wiki</span><div class="r"><a href="{root}play/">Play</a><a href="https://github.com/lionblaze55/gridlock">GitHub</a></div></header>
<div class="wrap"><nav><details id="nd" open><summary>All pages</summary>{nav}</details></nav><main>{body}
<footer>This page is generated from <a href="{repo}wiki/{src}">wiki/{src}</a>. Edit it there.</footer></main></div><script>if(innerWidth<820)document.getElementById('nd').open=false</script></body></html>'''


def main():
    global OUT
    if len(sys.argv) > 1:
        OUT = Path(sys.argv[1]).resolve()
    pages = {}
    for md in sorted(SRC.rglob('*.md')):
        here = md.relative_to(SRC).as_posix()
        pages[here[:-3]] = convert(md.read_text(), here)
    order = [p for p in PLAYER + DEV if p in pages] + [p for p in pages if p not in PLAYER + DEV]
    for key in order:
        title, body = pages[key]
        depth = key.count('/')
        up = '../' * depth
        root = up + '../'

        def navlink(k):
            t = pages[k][0].replace('Gridlock: San Varro wiki', 'Home')
            return f'<a href="{up}{k}.html"{" class=on" if k == key else ""}>{html.escape(t)}</a>'
        nav = '<h4>Playing</h4>' + ''.join(navlink(k) for k in PLAYER if k in pages) + '<h4>Developers</h4>' + ''.join(navlink(k) for k in DEV if k in pages)
        dst = OUT / (key + '.html')
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_text(PAGE.format(title=html.escape(title), root=root, nav=nav, body=body, repo=REPO, src=key + '.md'))
    (OUT / 'index.html').write_text('<!DOCTYPE html><meta http-equiv="refresh" content="0; url=Home.html"><a href="Home.html">Gridlock wiki</a>')
    print(f'wrote {len(order)} wiki pages to {OUT}/')


if __name__ == '__main__':
    main()
