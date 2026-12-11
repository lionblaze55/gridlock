"""Tiny JavaScript scanner for Gridlock's source: no dependencies, good enough for this codebase.

It walks a file once, skipping strings, template literals, comments and regex literals, and reports:
  - top-level declarations (function / class / const / let / var, including `const a = 1, b = 2`)
  - assignments that replace a global function (`name = function ...`), which is how later files wrap earlier ones
It is a heuristic, not a parser. It is used by tools/dev.py (lint, who, map).
"""
import bisect
import re

IDENT = re.compile(r'[A-Za-z_$][\w$]*')
KW_BEFORE_REGEX = {'return', 'typeof', 'case', 'do', 'else', 'in', 'of', 'new', 'delete', 'void', 'throw', 'yield', 'await'}


def strip(src):
    """Return src with comments, strings, template text and regex bodies replaced by spaces.
    Braces inside ${...} in template literals are kept, so depth counting stays right."""
    out = list(src)
    i, n = 0, len(src)
    stack = []          # template-literal nesting: each entry is the brace depth where ${ opened
    depth = 0
    last = ''           # last significant token (char or word), to tell regex from division

    def blank(a, b):
        for k in range(a, b):
            if out[k] != '\n':
                out[k] = ' '

    while i < n:
        c = src[i]
        if c in ' \t\r\n':
            i += 1
            continue
        if src.startswith('//', i):
            j = src.find('\n', i)
            j = n if j < 0 else j
            blank(i, j); i = j; continue
        if src.startswith('/*', i):
            j = src.find('*/', i + 2)
            j = n if j < 0 else j + 2
            blank(i, j); i = j; continue
        if c in '"\'':
            j = i + 1
            while j < n and src[j] != c:
                j += 2 if src[j] == '\\' else 1
            blank(i + 1, j); i = j + 1; last = 'str'; continue
        if c == '`' or (c == '}' and stack and stack[-1] == depth):
            if c == '}':
                stack.pop()
            j = i + 1
            while j < n:
                if src[j] == '\\':
                    j += 2; continue
                if src[j] == '`':
                    break
                if src.startswith('${', j):
                    break
                j += 1
            blank(i + 1, j)
            if j < n and src[j] == '`':
                i = j + 1; last = 'str'; continue
            # entering ${ ... }
            stack.append(depth)
            i = j + 2; last = '('; continue
        if c == '/':
            if last in ('', '(', ',', '=', ':', '[', '!', '&', '|', '?', '{', '}', ';', '+', '-', '*', '%', '<', '>', '~', '^') or last in KW_BEFORE_REGEX:
                j = i + 1; cls = False
                while j < n and src[j] != '\n':
                    if src[j] == '\\':
                        j += 2; continue
                    if src[j] == '[': cls = True
                    elif src[j] == ']': cls = False
                    elif src[j] == '/' and not cls: break
                    j += 1
                blank(i + 1, j)
                i = j + 1
                while i < n and (src[i].isalnum()): i += 1
                last = 'str'; continue
            last = '/'; i += 1; continue
        if c == '{':
            depth += 1
        elif c == '}':
            depth -= 1
        m = IDENT.match(src, i)
        if m:
            last = m.group(0); i = m.end(); continue
        if c.isdigit():
            j = i
            while j < n and (src[j].isalnum() or src[j] == '.'): j += 1
            last = 'num'; i = j; continue
        last = c
        i += 1
    return ''.join(out)


def scan(src):
    """Return (decls, wraps). decls: list of (name, kind, line). wraps: list of (name, line)."""
    s = strip(src)
    nl = [k for k, ch in enumerate(s) if ch == '\n']
    at = lambda pos: bisect.bisect_right(nl, pos) + 1   # 1-based line number of a position
    decls, wraps = [], []
    depth = paren = 0
    i, n = 0, len(s)
    line = 1
    while i < n:
        c = s[i]
        if c == '\n':
            line += 1; i += 1; continue
        if c in '{':
            depth += 1; i += 1; continue
        if c == '}':
            depth -= 1; i += 1; continue
        if c in '([':
            paren += 1; i += 1; continue
        if c in ')]':
            paren -= 1; i += 1; continue
        m = IDENT.match(s, i)
        if not m:
            i += 1; continue
        w = m.group(0)
        prev = s[i - 1] if i else ' '
        if prev in '.$' or (i and (s[i - 1].isalnum() or s[i - 1] == '_')):
            i = m.end(); continue
        if depth == 0 and paren == 0 and w in ('function', 'class', 'async'):
            k = m.end()
            if w == 'async':
                mm = re.match(r'\s+function\b', s[k:])
                if not mm:
                    i = k; continue
                k += mm.end(); w = 'function'
            mm = re.match(r'\s*\*?\s*([A-Za-z_$][\w$]*)', s[k:])
            if mm:
                decls.append((mm.group(1), w, at(i)))
            i = k; continue
        if depth == 0 and paren == 0 and w in ('const', 'let', 'var'):
            # collect names until the statement ends at this nesting level
            k = m.end(); d = p = 0; expect = True; ln = line
            while k < n:
                ch = s[k]
                if ch == '\n':
                    ln += 1
                if ch in '{':
                    d += 1
                elif ch == '}':
                    d -= 1
                elif ch in '([':
                    p += 1
                elif ch in ')]':
                    p -= 1
                elif ch == ';' and d == 0 and p == 0:
                    break
                elif ch == ',' and d == 0 and p == 0:
                    expect = True
                elif expect and not ch.isspace():
                    mm = IDENT.match(s, k)
                    if mm and d == 0 and p == 0:
                        decls.append((mm.group(0), w, at(k))); k = mm.end(); expect = False; continue
                    if ch in '[{':   # destructuring: skip
                        expect = False
                    else:
                        expect = False
                if ch == '\n' and d == 0 and p == 0:
                    # a statement can end at a newline; stop if the next line starts a new statement
                    rest = s[k + 1:k + 200].lstrip(' \t')
                    if rest and not re.match(r'[,.+\-*/?:&|=<>(\[]', rest) and not re.search(r'[,=+\-*/?:&|(\[{]\s*$', s[max(0, k - 80):k]):
                        break
                k += 1
            i = k; continue
        # global function replaced: name = function / name = async function / name = (...) =>
        mm = re.match(r'([A-Za-z_$][\w$]*)\s*=\s*(async\s+)?(function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>)', s[i:i + 400])
        if mm and not re.search(r'\b(const|let|var)\s+$', s[max(0, i - 12):i]):
            wraps.append((mm.group(1), at(i)))
            i += len(mm.group(1)); continue
        i = m.end()
    return decls, wraps
