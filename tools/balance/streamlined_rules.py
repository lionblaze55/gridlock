import os as _os
REPO = _os.path.abspath(_os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', '..'))  # the repository root
CHROMEARG = {'executable_path': _os.environ['CHROME']} if _os.environ.get('CHROME') else {}  # set CHROME=/path/to/chrome to use an installed browser
import asyncio, sys, json
from playwright.async_api import async_playwright
async def run(b, W, H):
    ctx = await b.new_context(viewport={'width':W,'height':H}, has_touch=True, is_mobile=True, device_scale_factor=2)
    pg = await ctx.new_page(); errs=[]
    pg.on('pageerror', lambda e: errs.append(str(e)[:300])); pg.on('console', lambda m: errs.append('C '+m.text[:200]) if m.type=='error' and 'font' not in m.text.lower() else None)
    await pg.goto('file://' + REPO + '/gridlock.html'); await pg.wait_for_timeout(1000); await pg.click('text=Play Solo'); await pg.wait_for_timeout(2200)
    out = {}
    await pg.evaluate("""()=>{ G.godT=1e9; const p=G.player; p.x=8300; p.y=4224; DEV(); G.cars=G.cars.filter(c=>dist2(c.x,c.y,p.x,p.y)>300*300); G.peds=G.peds.filter(q=>q===p||dist2(q.x,q.y,p.x,p.y)>300*300);
      const q=new Ped(p.x+90,p.y-50,{}); q.still=1; q.prof={job:'Dentist',inc:'$90,000',line:'x',bal:150}; G.peds.push(q); window.__q=q;
      const c=new Car('sedan',p.x-110,p.y+70,0); c.ai={mode:'parked'}; c.locked=1; G.cars.push(c); window.__c=c;
      const m=new Car('sedan',p.x+40,p.y+120,0); m.driver={role:'civ',name:'X',skin:'#caa',shirt:'#222'}; makeTrafficAI(m,0,0); G.cars.push(m); window.__m=m; window.__log=[]; const _m=msg; msg=function(t){ __log.push(String(t).slice(0,60)); return _m.apply(this,arguments) } }""")
    await pg.wait_for_timeout(300)
    r = await pg.evaluate("()=>{ const q=HUD.pills.find(p=>p.label.includes('HACK')); const b=q&&Input.xBtns.find(b=>b.fn===q.fn); return b?b.r:null }")
    await pg.touchscreen.tap(r[0]+r[2]/2, r[1]+r[3]/2); await pg.wait_for_timeout(500)
    out['pills'] = await pg.evaluate("HUD.pills.map(p=>p.label+(p.pips?' '+p.pips.n+'/'+p.pips.max:''))")
    out['targets'] = await pg.evaluate("[...new Set((G.hkList||[]).map(t=>t.k))]")
    async def tap(expr):
        xy = await pg.evaluate("o=>{ const t=(G.hkList||[]).find(t=>t.o===eval(o)); if(!t) return null; const [sx,sy]=hkScreen(hX(t),hY(t)); return [sx, sy-26] }", expr)
        if not xy: return False
        await pg.touchscreen.tap(xy[0], xy[1]); await pg.wait_for_timeout(350); return True
    bank0 = await pg.evaluate("G.bank")
    out['tap_ped'] = await tap('__q'); out['skimmed'] = [await pg.evaluate("G.bank") - bank0, await pg.evaluate("!!__q.skimmed"), await pg.evaluate("G.hkChg")]
    out['tap_parked'] = await tap('__c'); out['unlocked'] = await pg.evaluate("[__c.locked, __c.wired]")
    out['tap_car'] = await tap('__m'); out['stalled'] = await pg.evaluate("__m.hkStall > G.t")
    out['charges_left'] = await pg.evaluate("G.hkChg")
    out['tap_ped_again'] = await tap('__q'); out['after_empty'] = await pg.evaluate("[G.hkChg, !!(G.toast && /Recharg/.test(G.toast.text)), __q.distT > G.t]")
    out['card_or_sel'] = await pg.evaluate("[!!G.hkSel, HUD.prompts.length]")
    await pg.wait_for_timeout(6800); out['refilled'] = await pg.evaluate("G.hkChg")
    await pg.evaluate("toggleHack()")
    # police: a crime in front of a witness → ☎ report, no description, no tags
    out['police'] = await pg.evaluate("""async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player; G.godT=1e9; const v=new Ped(p.x+40,p.y,{}); v.a=Math.PI; G.peds.push(v); const v2=new Ped(p.x+70,p.y+30,{}); v2.a=Math.PI; G.peds.push(v2);
        crime(1, 'Assault'); crime(1,'Assault'); const rep=G.reports.length, phone=G.reports.some(r=>r.phone);
        for(let i=0;i<60*16;i++){ update(1/60); if(i%240===0) await w(0); }
        toggleSneak(); await w(200); renderHUD();
        return { reports:rep, payphone:phone, starsAfterCall:stars(), desc:!!G.desc, tags:threatLines().map(l=>l[0]), starCol:starCol(), sneakPill:HUD.pills.filter(p=>p.k==='stealth').map(p=>p.label), vis:playerVis(), known:knownHere(), log:__log.filter(l=>/Dispatch|description|camera|witness/i.test(l)) } }""")
    out['errs'] = errs[:4]
    await ctx.close(); return out
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(**CHROMEARG)
        for (W,H) in [(844,390),(390,844)]: print(W,H, json.dumps(await run(b,W,H), ensure_ascii=False))
        await b.close()
asyncio.run(main())
