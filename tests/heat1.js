(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=99999; await w(500); for(const q of G.peds) q.dead=1;
const cp=new Ped(p.x+80,p.y,{role:'cop'}); G.peds.push(cp); cp.state='idle'; await w(200);
G.heat=0; G.heatT=0; G.heatL=0; crime(2.2,'Grand theft auto'); o.local=[stars(), +G.heatL.toFixed(2), +(G.heatT||0).toFixed(2), heatTac(), swatOdds(4,1)];
G.heat=0; G.heatT=0; G.heatL=0; callOffCops(); crime(2.2,'Murder'); o.tac=[stars(), +(G.heatL||0).toFixed(2), +G.heatT.toFixed(2), heatTac(), swatOdds(2,1)];
const cs=[]; for(let i=0;i<400;i++){ const q=new Ped(0,0,{role:'cop'}); cs.push(copCorrupt(q)); } o.corruptShare=cs.filter(x=>x).length/400;
G.heat=3.2; G.rap=[{k:'Armed robbery',n:1,sev:2}]; const cc=new Ped(p.x+60,p.y,{role:'cop'}); cc.corrupt=1; const hc=new Ped(p.x+60,p.y,{role:'cop'}); hc.corrupt=0; o.bribe=[bribeable(cc), bribeable(hc)];
bribeOffer(cc); await w(100); o.cOpts=[...document.querySelectorAll('#dlg .opts button')].map(b=>b.textContent); o.cText=document.querySelector('#dlg').innerText.slice(0,120); closeDialog(); return o;})()
