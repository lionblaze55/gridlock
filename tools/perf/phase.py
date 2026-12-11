import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
HTML = sys.argv[1] if len(sys.argv)>1 else REPO + '/gridlock.html'
JS = open(sys.argv[2] if len(sys.argv)>2 else _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), 'calls.js')).read()
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        ctx = await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
        await pg.goto('file://'+HTML); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2500)
        r = await pg.evaluate(JS); print(json.dumps(r, indent=0)); print('errors', errs[:5]); await b.close()
asyncio.run(main())
