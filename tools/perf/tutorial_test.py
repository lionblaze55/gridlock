import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        ctx = await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True, device_scale_factor=2)
        pg = await ctx.new_page(); errs=[]; pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
        await pg.goto('file://' + REPO + '/gridlock.html'); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(3500)
        out={}
        out['intro'] = await pg.evaluate("(()=>{ const e=document.getElementById('tutbox'); return e && e.classList.contains('show') ? e.innerText : null })()")
        await pg.screenshot(path='/tmp/perf/tut_intro.png')
        await pg.tap('#tutbox .ok'); await pg.wait_for_timeout(2500)
        out['tip1'] = await pg.evaluate("(()=>{ const e=document.getElementById('tutbox'); return [e.classList.contains('show'), e.innerText, G.settings.tut, JSON.stringify(G.settings.tutSeen)] })()")
        await pg.screenshot(path='/tmp/perf/tut_tip1.png')
        # walk: move the player directly
        await pg.evaluate("(()=>{ G.player.x+=300; })()"); await pg.wait_for_timeout(2500)
        out['tip2'] = await pg.evaluate("(()=>{ const e=document.getElementById('tutbox'); return [e.classList.contains('show'), e.innerText, JSON.stringify(G.settings.tutSeen)] })()")
        await pg.screenshot(path='/tmp/perf/tut_tip2.png')
        # skip all
        await pg.tap('#tutbox .sk'); await pg.wait_for_timeout(800)
        out['afterSkip'] = await pg.evaluate("(()=>[document.getElementById('tutbox').classList.contains('show'), G.settings.tut, JSON.parse(localStorage.getItem('gl_settings')||'{}').tut])()")
        # settings toggle back on
        await pg.evaluate("(()=>{ showMenu(()=>settingsMenu(pauseMenu)); })()"); await pg.wait_for_timeout(500)
        await pg.screenshot(path='/tmp/perf/tut_settings.png')
        await pg.click("#menubox .seg >> nth=0 >> text=On"); await pg.wait_for_timeout(300)
        out['reenabled'] = await pg.evaluate("(()=>[G.settings.tut, JSON.stringify(G.settings.tutSeen)])()")
        out['errors']=errs; print(json.dumps(out, indent=1, ensure_ascii=False)); await b.close()
asyncio.run(main())
