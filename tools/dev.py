#!/usr/bin/env python3
"""Gridlock developer helper. One entry point for the everyday jobs:

    python3 tools/dev.py build              join src/*.js into gridlock.html and syntax-check it
    python3 tools/dev.py lint               look for the mistakes that have bitten this codebase before
    python3 tools/dev.py who NAME           where a global is declared, and every file that wraps or replaces it
    python3 tools/dev.py grep TEXT          search src/ in build order (shows which file wins when several match)
    python3 tools/dev.py map                rewrite wiki/dev/Code-Map.md from the file headers
    python3 tools/dev.py site [--serve]     build the website into _site/ (landing page, the game at /play, the wiki) and
                                            optionally serve it; GitHub Actions deploys the same thing on every push
    python3 tools/dev.py new NAME "Title"   start a new module src/zz_NAME.js with a header, added at the end of the build
    python3 tools/dev.py serve [PORT]       serve gridlock.html on your network so a phone can open it
    python3 tools/dev.py test [FILES...]    run the regression tests (tests/suite.txt) and compare with tests/baseline.json
    python3 tools/dev.py release VERSION    bump the Android version and copy the game into the app; pushing that makes
                                            GitHub Actions build, sign and publish the APK as release v<VERSION>
    python3 tools/dev.py apk [KEYDIR]       build and sign the APK into dist/ (what the Action runs; needs the release key)

Only the Python standard library is needed, except for `test`, which needs Playwright (pip install playwright;
playwright install chromium, or set CHROME=/path/to/chrome). `node` is used for the syntax check when it is installed.
"""
import collections
import os
import re
import shutil
import subprocess
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'
sys.path.insert(0, str(ROOT / 'tools'))
import jsscan  # noqa: E402

GRADLE = ROOT / 'android/GridlockSanVarro/app/build.gradle.kts'
ASSET = ROOT / 'android/GridlockSanVarro/app/src/main/assets/index.html'
COPIES = [ASSET, ROOT / 'lan/gridlock.html']
DIST = ROOT / 'dist'                      # build output: APK, project zip, release notes (not committed)
CERT = ROOT / 'android/signing-cert.pem'   # public half of the release key; the private half is the SIGNING_KEY secret

RED, YEL, GRN, DIM, OFF = ('\033[31m', '\033[33m', '\033[32m', '\033[2m', '\033[0m') if sys.stdout.isatty() else ('',) * 5


def build_order():
    """The list of source files in tools/build.py, in load order."""
    txt = (ROOT / 'tools/build.py').read_text()
    a = txt.index('ORDER = [')
    return re.findall(r"'([\w.]+\.js)'", txt[a:txt.index('\n]', a)])


def scan_all():
    """Scan every file once. Returns (order, decls, wraps) where decls[name] / wraps[name] are lists of (file, line[, kind])."""
    order = build_order()
    decls, wraps = collections.defaultdict(list), collections.defaultdict(list)
    for f in order:
        d, w = jsscan.scan((SRC / f).read_text())
        for name, kind, ln in d:
            decls[name].append((f, ln, kind))
        for name, ln in w:
            wraps[name].append((f, ln))
    return order, decls, wraps


def header(f):
    """The title and description lines at the top of a source file."""
    lines = (SRC / f).read_text().split('\n')[:40]
    title, desc = '', []
    for ln in lines:
        s = ln.strip()
        if s == "'use strict';":
            continue
        if not s.startswith('//'):
            break
        t = s.lstrip('/').strip()
        m = re.match(r'=+\s*(.*?)\s*=*$', t)
        if m and not title:
            title = m.group(1)
        elif t:
            desc.append(t)
    return title, ' '.join(desc)


def syntax_check(js_path):
    if not shutil.which('node'):
        print(f'{YEL}node not found: skipped the syntax check{OFF}')
        return True
    r = subprocess.run(['node', '-e', "new Function(require('fs').readFileSync(process.argv[1],'utf8'))", str(js_path)], capture_output=True, text=True)
    if r.returncode:
        print(f'{RED}syntax error in the built game:{OFF}\n' + (r.stderr.strip().split('\n')[-1] if r.stderr else ''))
        return False
    return True


# ---------------------------------------------------------------- commands
def cmd_build(_args):
    r = subprocess.run([sys.executable, str(ROOT / 'tools/build.py')], capture_output=True, text=True)
    if r.returncode:
        print(r.stdout + r.stderr); return 1
    ok = syntax_check(ROOT / 'game.js')
    size = (ROOT / 'gridlock.html').stat().st_size
    print(f'{GRN if ok else RED}gridlock.html {size:,} bytes{OFF}')
    return 0 if ok else 1


def cmd_lint(_args):
    """Checks, roughly in order of how much trouble each one has caused:
    1. a function declared twice at top level: the LAST one silently wins everywhere, even for code in earlier files
    2. const/let declared twice, or a function and a const with the same name: the whole game fails to load
    3. a global replaced (`name = function`) that is never declared: a ReferenceError in strict mode
    4. source files missing from the build list, listed twice, or listed but missing
    5. the built game does not parse
    6. files without a header comment (warning only)
    7. names declared but never used (warning only)"""
    errors, warns = [], []
    order = build_order()
    on_disk = {p.name for p in SRC.glob('*.js')}
    for f in sorted(on_disk - set(order)):
        warns.append(f'{f} is in src/ but not in tools/build.py, so it is not part of the game')
    for f in sorted(set(order) - on_disk):
        errors.append(f'{f} is listed in tools/build.py but does not exist')
    for f, n in collections.Counter(order).items():
        if n > 1:
            errors.append(f'{f} is listed {n} times in tools/build.py')
    order, decls, wraps = scan_all()
    for name, where in sorted(decls.items()):
        if len(where) < 2:
            continue
        kinds = {k for _, _, k in where}
        places = ', '.join(f'{f}:{ln}' for f, ln, _ in where)
        if kinds <= {'function'}:
            errors.append(f'function {name} is declared more than once ({places}); only the last one is ever used. Wrap it instead: {{ const _{name} = {name}; {name} = function (...a) {{ ... }}; }}')
        else:
            errors.append(f'{name} is declared more than once ({places}); the game will not load')
    known = set(decls) | set(dir(__builtins__))
    browser = {'onload', 'onresize', 'onerror', 'onkeydown', 'onkeyup', 'onclick', 'onbeforeunload', 'onmessage', 'onblur', 'onfocus'}
    for name, where in sorted(wraps.items()):
        if name not in known and name not in browser and not name.startswith('_'):
            f, ln = where[0]
            # only the wrap pattern matters here: `const _old = name; name = function ...`. Plain locals are fine.
            src = (SRC / f).read_text()
            if not re.search(r'\b_[\w$]*\s*=\s*' + re.escape(name) + r'\s*[;,]', src):
                continue
            warns.append(f'{f}:{ln} assigns a function to {name}, which is not declared anywhere at top level')
    # 7. declared but never used anywhere (dead code; a warning, since something may be kept on purpose)
    raw = ''.join((SRC / f).read_text() for f in order) + (SRC / 'shell.html').read_text()
    seen = collections.Counter(re.findall(r'[A-Za-z_$][\w$]*', raw))
    for name, where in sorted(decls.items()):
        if seen[name] <= 1:
            warns.append(f'{where[0][0]}:{where[0][1]} {name} is declared but never used')
    for f in order:
        t, _ = header(f)
        if not t:
            warns.append(f'{f} has no header comment (// ===== TITLE ===== and a line or two on what it does)')
    if cmd_build([]) != 0:
        errors.append('the built game does not parse (see above)')
    for w in warns:
        print(f'{YEL}warning{OFF} {w}')
    for e in errors:
        print(f'{RED}error{OFF}   {e}')
    print(f'{GRN}lint passed{OFF}' if not errors else f'{RED}{len(errors)} error(s){OFF}', f'{DIM}({len(warns)} warning(s), {len(order)} files, {sum(len(v) for v in decls.values())} top-level names){OFF}')
    return 1 if errors else 0


def cmd_who(args):
    if not args:
        print('usage: dev.py who NAME'); return 2
    name = args[0]
    order, decls, wraps = scan_all()
    pos = {f: i for i, f in enumerate(order)}
    rows = [(pos[f], ln, f, f'declared ({k})') for f, ln, k in decls.get(name, [])]
    rows += [(pos[f], ln, f, 'wrapped / replaced') for f, ln in wraps.get(name, [])]
    if not rows:
        print(f'{name}: not declared or replaced at top level in src/'); return 1
    print(f'{name} — in load order (the last row is what actually runs first when it is called):')
    for _, ln, f, what in sorted(rows):
        t, _ = header(f)
        print(f'  {f}:{ln:<5} {what:<20} {DIM}{t}{OFF}')
    rx = re.compile(r'(?<![\w$.])' + re.escape(name) + r'\s*\(')
    calls = collections.Counter()
    for f in order:
        n = len(rx.findall(jsscan.strip((SRC / f).read_text())))
        if n:
            calls[f] = n
    if calls:
        print(f'  called from {sum(calls.values())} place(s) in {len(calls)} file(s): ' + ', '.join(f'{f} ×{n}' for f, n in calls.most_common(8)) + (' …' if len(calls) > 8 else ''))
    return 0


def cmd_grep(args):
    if not args:
        print('usage: dev.py grep TEXT'); return 2
    pat = re.compile(args[0])
    for f in build_order():
        for i, ln in enumerate((SRC / f).read_text().split('\n'), 1):
            if pat.search(ln):
                print(f'{f}:{i}: {ln.strip()[:160]}')
    return 0


def cmd_map(_args):
    order, decls, wraps = scan_all()
    out = ['# Code map', '',
           'Every file in `src/`, in the order `tools/build.py` loads them. Later files can change what earlier ones do, so when two files touch the same thing, the one lower in this list wins.', '',
           'Generated by `python3 tools/dev.py map` from the comment at the top of each file. Edit those comments, not this page.', '',
           '| # | File | What it is | Lines | Replaces / wraps |', '|---|---|---|---|---|']
    owner = {}
    for name, where in decls.items():
        owner[name] = where[0][0]
    for i, f in enumerate(order, 1):
        t, d = header(f)
        n = (SRC / f).read_text().count('\n') + 1
        wr = sorted({name for name, w in wraps.items() for ff, _ in w if ff == f and owner.get(name) and owner[name] != f})
        d = re.sub(r'\s+', ' ', d)
        if len(d) > 240:   # keep the table readable: first sentences only, the file has the rest
            cut = d.rfind('. ', 0, 240)
            d = d[:cut + 1] if cut > 80 else d[:237] + '…'
        desc = (f'**{t}**' if t else '') + (f' — {d}' if d else '')
        wrs = ', '.join(f'`{w}`' for w in wr[:10]) + (f' and {len(wr) - 10} more' if len(wr) > 10 else '')
        out.append(f'| {i} | [`{f}`](../../src/{f}) | {desc.replace("|", "/")} | {n:,} | {wrs} |')
    out += ['', f'{len(order)} files, {sum((SRC / f).read_text().count(chr(10)) + 1 for f in order):,} lines.', '']
    dest = ROOT / 'wiki/dev/Code-Map.md'
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text('\n'.join(out))
    print(f'wrote {dest.relative_to(ROOT)}')
    return 0


def latest_version():
    m = re.search(r'^##\s+(\d+\.\d+)', (ROOT / 'CHANGELOG.md').read_text(), re.M)
    return m.group(1) if m else ''


def cmd_site(args):
    """Assemble the website in _site/: everything in docs/, the game at play/index.html, and the wiki pages.
    Nothing generated is committed: .github/workflows/pages.yml runs this and deploys the result."""
    if cmd_build([]) != 0:
        return 1
    cmd_map([])
    out = ROOT / '_site'
    shutil.rmtree(out, ignore_errors=True)
    shutil.copytree(ROOT / 'docs', out, ignore=shutil.ignore_patterns('play', 'wiki'))
    (out / 'play').mkdir()
    shutil.copy(ROOT / 'gridlock.html', out / 'play/index.html')
    idx = out / 'index.html'
    idx.write_text(idx.read_text().replace('{{VERSION}}', latest_version()))
    (out / '.nojekyll').touch()
    r = subprocess.run([sys.executable, str(ROOT / 'tools/build_wiki.py'), str(out / 'wiki')]).returncode
    size = sum(p.stat().st_size for p in out.rglob('*') if p.is_file())
    print(f'site built in _site/ ({size / 1e6:.1f} MB, version {latest_version()})')
    if '--serve' in args and r == 0:
        os.chdir(out)
        return cmd_serve([a for a in args if a != '--serve'], path='')
    return r


def cmd_new(args):
    if len(args) < 2:
        print('usage: dev.py new NAME "Title"   (creates src/zz_NAME.js)'); return 2
    name = re.sub(r'\W', '', args[0].lower())
    f = SRC / f'zz_{name}.js'
    if f.exists():
        print(f'{f.name} already exists'); return 1
    f.write_text(f"""// ================= {args[1].upper()} =================
// What this file adds or changes, in a sentence or two.
// Wraps: (list the existing functions this file wraps, e.g. update, renderHUD)

// The usual way to change existing behaviour without editing older files:
// {{ const _update = update; update = function (dt) {{ _update(dt); /* your code */ }}; }}
""")
    p = ROOT / 'tools/build.py'
    txt = p.read_text()
    b = txt.index('\n]', txt.index('ORDER = ['))
    txt = txt[:b] + f"\n    '{f.name}'," + txt[b:]
    p.write_text(txt)
    print(f'created src/{f.name} and added it to the end of the build')
    return 0


def cmd_serve(args, path='gridlock.html'):
    import http.server
    import socket
    import socketserver
    port = int(args[0]) if args else 8000
    if path:
        os.chdir(ROOT)
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM); s.connect(('10.255.255.255', 1)); ip = s.getsockname()[0]; s.close()
    except OSError:
        ip = 'localhost'
    print(f'Open http://{ip}:{port}/{path} on a phone on the same Wi-Fi. Ctrl+C stops.')
    with socketserver.TCPServer(('', port), http.server.SimpleHTTPRequestHandler) as httpd:
        httpd.serve_forever()


def gradle_version():
    g = GRADLE.read_text()
    return int(re.search(r'versionCode\s*=\s*(\d+)', g).group(1)), re.search(r'versionName\s*=\s*"([^"]*)"', g).group(1)


def changelog_section(ver):
    """The CHANGELOG entry for a version, used as the GitHub release notes."""
    txt = (ROOT / 'CHANGELOG.md').read_text()
    m = re.search(r'^## ' + re.escape(ver) + r'\b.*?(?=^## |\Z)', txt, re.M | re.S)
    return m.group(0).strip() if m else f'Gridlock {ver}'


def cmd_apk(args):
    """Build and sign the APK and zip the Android project into dist/. Needs the release key:
    pass the folder holding gridlock-key.pem (GitHub Actions writes the SIGNING_KEY secret there), or keep the key
    in android/signing/. The certificate always comes from android/signing-cert.pem, so every build is signed by
    the same key and updates install over each other. Refuses to sign with a missing or mismatched key."""
    keydir = Path(args[0]) if args else ROOT / 'android/signing'
    if not (keydir / 'gridlock-key.pem').exists():
        print(f'{RED}no release key at {keydir}/gridlock-key.pem.{OFF} Releases are built and signed by GitHub Actions; see wiki/dev/Release-Checklist.md'); return 1
    shutil.copy(CERT, keydir / 'gridlock-cert.pem')
    if cmd_build([]) != 0:
        return 1
    code, ver = gradle_version()
    html = ROOT / 'gridlock.html'
    for dst in COPIES:
        if dst.read_bytes() != html.read_bytes():
            print(f'{YEL}{dst.relative_to(ROOT)} was out of date; using the fresh build{OFF}'); shutil.copy(html, dst)
    shutil.rmtree(DIST, ignore_errors=True); DIST.mkdir()
    apk = DIST / 'Gridlock-SanVarro.apk'
    r = subprocess.run([sys.executable, str(ROOT / 'tools/build_apk.py'), str(html), str(ROOT / 'android/icon-512.png'), str(apk), str(keydir), str(code), ver], env=dict(os.environ, APK_REQUIRE_KEY='1'))
    if r.returncode:
        return 1
    for extra in ('.dex', '.manifest', '.arsc'):
        Path(str(apk) + extra).unlink(missing_ok=True)
    r = subprocess.run([sys.executable, str(ROOT / 'tools/check_apk.py'), str(apk)], capture_output=True, text=True)
    print(r.stdout.strip().split('\n')[-1])
    if 'ALL CHECKS PASSED' not in r.stdout:
        print(r.stdout); print(f'{RED}the APK check failed{OFF}'); return 1
    proj = ROOT / 'android/GridlockSanVarro'
    with zipfile.ZipFile(DIST / 'Gridlock-Android-Project.zip', 'w', zipfile.ZIP_DEFLATED) as z:
        for p in proj.rglob('*'):
            rel = p.relative_to(proj.parent)
            if p.is_file() and not any(part in ('build', '.gradle', 'signing') for part in rel.parts):
                z.write(p, rel)
    (DIST / 'notes.md').write_text(changelog_section(ver) + '\n')
    print(f'{GRN}dist/: Gridlock-SanVarro.apk {ver} (versionCode {code}), Gridlock-Android-Project.zip, notes.md{OFF}')
    return 0


def cmd_release(args):
    """Prepare a release: bump the Android version, copy the game into the app and LAN folders, refresh the code map.
    The APK itself is built and signed by GitHub Actions when this is pushed (.github/workflows/android.yml): a new
    versionName with no release yet gets one."""
    if not args or not re.match(r'^\d+\.\d+$', args[0]):
        print('usage: dev.py release VERSION   e.g. dev.py release 2.09'); return 2
    ver = args[0]
    if cmd_lint([]) != 0:
        print(f'{RED}fix the lint errors first{OFF}'); return 1
    g = GRADLE.read_text()
    code = int(re.search(r'versionCode\s*=\s*(\d+)', g).group(1)) + 1
    g = re.sub(r'versionCode\s*=\s*\d+', f'versionCode = {code}', g)
    GRADLE.write_text(re.sub(r'versionName\s*=\s*"[^"]*"', f'versionName = "{ver}"', g))
    print(f'android version {ver} (versionCode {code})')
    html = ROOT / 'gridlock.html'
    for dst in COPIES:
        dst.parent.mkdir(parents=True, exist_ok=True); shutil.copy(html, dst); print(f'copied to {dst.relative_to(ROOT)}')
    cmd_map([])
    if not re.search(r'^## ' + re.escape(ver) + r'\b', (ROOT / 'CHANGELOG.md').read_text(), re.M):
        print(f'{YEL}add a "## {ver} — ..." entry at the top of CHANGELOG.md (it becomes the release notes){OFF}')
    print(f'''
Next:
  git commit -am "v{ver}: ..."
  git push
GitHub Actions then builds and signs the APK and publishes it as release v{ver}.''')
    return 0


def cmd_test(args):
    """Runs the browser regression tests in two halves (they share one browser, PAR pages at a time), then compares
    the tests that reported errors with tests/baseline.json. New failures are re-run once on their own, because a
    few tests are timing-sensitive on a busy machine. Exits non-zero only for failures that happen twice."""
    import json
    import tempfile
    tdir = ROOT / 'tests'
    files = args or (tdir / 'suite.txt').read_text().split()
    base = json.loads((tdir / 'baseline.json').read_text()) if (tdir / 'baseline.json').exists() else {'known': [], 'flaky': []}
    known = set(base.get('known', [])) | set(base.get('flaky', []))
    env = dict(os.environ, PAR=os.environ.get('PAR', '4'))

    def run(batch):
        out = Path(tempfile.mkstemp(suffix='.json')[1])
        subprocess.run([sys.executable, str(tdir / 'runall.py')] + [str(tdir / f) for f in batch], env=dict(env, OUT=str(out)), cwd=tdir, capture_output=True, text=True)
        try:
            return json.loads(out.read_text())
        except ValueError:
            return []

    def bad(e):
        return bool(e.get('errs') or e.get('ex') or e.get('fatal') or str(e.get('r', '')).startswith('EX:') or (e.get('rep') or {}).get('ce'))

    half = (len(files) + 1) // 2
    res = []
    for i, batch in enumerate([files[:half], files[half:]]):
        if batch:
            print(f'{DIM}running {len(batch)} tests ({i + 1}/2)…{OFF}', flush=True)
            res += run(batch)
    failed = sorted(e['f'] for e in res if bad(e))
    new = [f for f in failed if f not in known]
    still = []
    for f in new:
        r = run([f])
        if not r or bad(r[0]):
            still.append((f, (r[0] if r else {})))
    gone = sorted(set(base.get('known', [])) & set(files) - set(failed))
    print(f'{len(res)} tests run, {len(failed)} reported errors ({len(failed) - len(new)} already known)')
    for f in sorted(set(new) - {s for s, _ in still}):
        print(f'{YEL}flaky{OFF}  {f} failed once, then passed on its own')
    for f, e in still:
        print(f'{RED}FAIL{OFF}   {f}: ' + str(e.get('ex') or e.get('errs') or e.get('fatal') or e.get('r'))[:300])
    if gone:
        print(f'{GRN}fixed?{OFF} these known failures passed this time: ' + ', '.join(gone))
    print(f'{GRN}no new failures{OFF}' if not still else f'{RED}{len(still)} new failure(s){OFF}')
    return 1 if still else 0


CMDS = {'build': cmd_build, 'lint': cmd_lint, 'who': cmd_who, 'grep': cmd_grep, 'map': cmd_map, 'site': cmd_site, 'wiki': cmd_site, 'new': cmd_new, 'serve': cmd_serve, 'test': cmd_test, 'apk': cmd_apk, 'release': cmd_release}

if __name__ == '__main__':
    if len(sys.argv) < 2 or sys.argv[1] not in CMDS:
        print(__doc__); sys.exit(2)
    try:
        sys.exit(CMDS[sys.argv[1]](sys.argv[2:]) or 0)
    except BrokenPipeError:   # e.g. piped into head
        sys.exit(0)
