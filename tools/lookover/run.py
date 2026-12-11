import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG); ctx = await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C '+m.text[:300]) if m.type=='error' and 'font' not in m.text.lower() else None)
        await pg.goto('file://'+(sys.argv[2] if len(sys.argv)>2 else REPO + '/gridlock.html')); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate(open(sys.argv[1]).read()); json.dump(r, open(sys.argv[1]+'.json','w'), indent=1, ensure_ascii=False)
        print(json.dumps(r, ensure_ascii=False)[:200]); print('page errors', len(errs), list(dict.fromkeys(errs))[:8]); await b.close()
asyncio.run(main())
