import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
JS = """async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); G.godT=1e9; const p=G.player; p.x=8300; p.y=4224;
  let stops=0, arrests=0; const _s=startStop; startStop=function(){ stops++; return _s.apply(this,arguments) };
  const log=[]; const _m=msg; msg=function(t,c){ log.push(String(t).slice(0,40)); return _m.apply(this,arguments) };
  const M=VMK(), L=myCars(); ['sedan','sports','pickup','sedan','sports','pickup'].forEach((t,i)=>{ const r={id:'g'+(9000+i), type:t, mods:{}, cond:.8, legit:1, missing:{}}; L.push(r); const v=recValue(r); M.list.push({ id:'l'+(M.seq++), gid:r.id, ask: Math.round(v*(i<3?1:.45)), v, t:M.clock, nextT:M.clock+5, views:0 }); });
  for(let i=0;i<60*600;i++){ update(1/60); G.heat=0; if(i%600===0) await w(0); }
  const cnt=k=>log.filter(l=>l.includes(k)).length;
  return { stops, litMsgs:cnt('lit up'), arrestedMsgs:cnt('arrested and taken'), custody:cnt('custody'), raids:cnt('raid'), phone:cnt('📱'), phoneMore:cnt('more marketplace'), inbox:M.msgs.length, total:log.length } }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        for f in sys.argv[1:]:
            pg = await (await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True)).new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append('C '+m.text[:200]) if m.type=='error' and 'font' not in m.text.lower() else None)
            await pg.goto('file://'+f); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2000)
            try: print(f.split('/')[-1], json.dumps(await pg.evaluate(JS)))
            except Exception as e: print(f, 'ERR', str(e)[:300])
            print(errs[:3])
        await b.close()
asyncio.run(main())
