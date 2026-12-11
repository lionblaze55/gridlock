import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json, statistics
from playwright.async_api import async_playwright
RNG="Math.random=(()=>{let s=12345;return()=>{s=(Math.imul(s,1103515245)+12345)>>>0;return s/4294967296;}})();"
SETUP=RNG+"""requestAnimationFrame=()=>0; G.autoDpr=2; resize(); if(window.NIGHT) G.tod=23;
const b=W.buildings.find(b=>b.type==='bank'&&b.door&&!b.nw); const p=G.player; p.x=b.door.x+30; p.y=b.door.y+50; G.snapCam=1; for(let i=0;i<90;i++) update(1/30); if(window.CROWD) for(let i=0;i<40;i++){ const q=new Ped(p.x+(i%10)*60-270,p.y+Math.floor(i/10)*50-100,{}); q.persist=1; G.peds.push(q); }"""
RUN="""(()=>{ const p=G.player, x0=p.x, y0=p.y, fr=[]; let ut=0;
 for(let i=0;i<60;i++){ update(1/60); render(); } ctx.getImageData(0,0,1,1);
 for(let i=0;i<300;i++){ p.x=x0+Math.sin(i/60)*500; p.y=y0+Math.sin(i/45)*300; const a=performance.now(); update(1/60); const m=performance.now(); render(); ctx.getImageData(0,0,1,1); const e=performance.now(); ut+=m-a; fr.push(e-a); }
 fr.sort((a,b)=>a-b); return {med:+fr[150].toFixed(2), p90:+fr[270].toFixed(2), upd:+(ut/300).toFixed(2)}; })()"""
async def one(b, html, thr, night, crowd=False):
    ctx = await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = await ctx.new_page(); await pg.goto('file://'+html); await pg.wait_for_timeout(800); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2000)
    await pg.evaluate("(()=>{"+("window.NIGHT=1;" if night else "")+("window.CROWD=1;" if crowd else "")+SETUP+"})()")
    if thr: cdp = await ctx.new_cdp_session(pg); await cdp.send('Emulation.setCPUThrottlingRate', {'rate': thr})
    r = await pg.evaluate(RUN); await ctx.close(); return r
async def main():
    htmls = sys.argv[1].split(','); thr = int(sys.argv[2]) if len(sys.argv)>2 else 0; night = len(sys.argv)>3 and 'night' in sys.argv[3]; crowd = len(sys.argv)>3 and 'crowd' in sys.argv[3]
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        res = {h:[] for h in htmls}
        for rep in range(3):
            for h in htmls: res[h].append(await one(b, h, thr, night, crowd))
        for h in htmls: print(h.split('/')[-1], 'med', min(r['med'] for r in res[h]), 'p90', min(r['p90'] for r in res[h]), 'upd', min(r['upd'] for r in res[h]))
        await b.close()
asyncio.run(main())
