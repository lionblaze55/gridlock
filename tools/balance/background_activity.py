import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
JS = """async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); G.godT=1e9; const p=G.player; p.x=8300; p.y=4224;
  const jobs={stops:0,cruisers:0}; const _s=startStop; startStop=function(){ jobs.stops++; return _s.apply(this,arguments) }; const _c=copCarAt; copCarAt=function(pt,job){ jobs.cruisers++; jobs[job.kind]=(jobs[job.kind]||0)+1; return _c.apply(this,arguments) };
  const log=[]; const _m=msg; msg=function(t,c){ log.push(String(t).slice(0,46)); return _m.apply(this,arguments) }; const _t=toast; toast=function(t){ log.push('T:'+String(t).slice(0,44)); return _t.apply(this,arguments) };
  let beat=0; const _ps=pedSay; pedSay=function(q,t){ if(/Run your pockets|Wrong block|You lost, homie|What you looking at/.test(t)) beat++; return _ps.apply(this,arguments) };
  for(let i=0;i<60*600;i++){ update(1/60); G.heat=0; if(i%600===0) await w(0); }
  return { jobs, beatdowns:beat, messages:log.length, sample:[...new Set(log)].slice(0,14) } }"""
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        for f in sys.argv[1:]:
            pg = await (await b.new_context(viewport={'width':844,'height':390}, has_touch=True, is_mobile=True)).new_page(); errs=[]
            pg.on('pageerror', lambda e: errs.append(str(e)[:200])); pg.on('console', lambda m: errs.append('C '+m.text[:200]) if m.type=='error' and 'font' not in m.text.lower() else None)
            await pg.goto('file://'+f); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2000)
            try: print(f.split('/')[-2][:12], json.dumps(await pg.evaluate(JS), ensure_ascii=False))
            except Exception as e: print(f, 'ERR', str(e)[:300])
            print(errs[:3])
        await b.close()
asyncio.run(main())
