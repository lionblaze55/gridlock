import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
JS = """async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player; p.x=8300; p.y=4224; const out={};
  const run=async(kind)=>{ G.godT=0; fileDesc(lookNow(),'witness'); G.reports.push({t:G.t+30, t0:G.t, who:null, look:lookNow(), st:1, label:'Assault'}); G.heat=2.2;
    const before={desc:!!G.desc, match:matchShirt(), tags:threatLines().map(l=>l[0])};
    if(kind==='bust') busted(); else { p.hp=0; if(typeof killPlayer==='function') killPlayer(); else p.die ? p.die(null,'gun') : hurtPlayer(999,null,'gun'); }
    for(let i=0;i<60*8;i++){ update(1/60); if(i%120===0) await w(0); }
    // stand next to a cop for 20s at 0 stars in the same outfit
    const q=new Ped(p.x+60,p.y,{role:'cop'}); G.peds.push(q); let rec=0; const _m=msg; msg=function(t){ if(/match the description|from the call/.test(t)) rec++; return _m.apply(this,arguments) };
    for(let i=0;i<60*25;i++){ q.x=p.x+60; q.y=p.y; update(1/60); if(i%300===0) await w(0); } msg=_m;
    return {before, dead:p.dead, afterDesc:!!G.desc, reports:G.reports.length, tags:threatLines().map(l=>l[0]), recognised:rec, stars:stars()} };
  out.bust=await run('bust'); out.death=await run('death'); return out }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        for f in sys.argv[1:]:
            pg = await (await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True)).new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)[:200]))
            await pg.goto('file://'+f); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2000)
            try: print(f.split('/')[-1], json.dumps(await pg.evaluate(JS)))
            except Exception as e: print(f, 'ERR', str(e)[:400])
            print(errs[:3])
        await b.close()
asyncio.run(main())
