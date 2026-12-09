async()=>{ const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player; G.godT=1e9; const errs={}; let ctx='';
 const E=(k,e)=>{ const s=k+' :: '+String(e&&e.message||e).slice(0,120)+' @'+String(e&&e.stack||'').split('\n').slice(1,3).map(s=>s.trim().replace(/\(.*:(\d+):\d+\)/,':$1')).join(' < '); errs[s]=(errs[s]||0)+1; };
 window.addEventListener('error', ev=>{ E('click '+ctx, ev.error||ev.message); });
 const run=n=>{ for(let i=0;i<n;i++){ try{ update(1/30); }catch(e){ E('update after '+ctx,e); } } try{ render(); }catch(e){ E('render after '+ctx,e); } };
 const reset=()=>{ G.cash=5e6; G.bank=5e6; G.heat=0; if(p.dead){ p.dead=0; p.hp=100; } p.hp=100; if(G.mission){ try{ failMission('sweep'); }catch(e){ E('failMission',e); } } document.querySelectorAll('#hackov.show').forEach(x=>x.classList.remove('show')); if(G.menuOpen){ try{ hideMenu(); }catch(e){} } if(G.mode!=='play') G.mode='play'; };
 const modes=['airport','bar','casino','decor','devws','downs','farm','goto','guns','gunshop','gunws','hacksk','hgarage','inspect','inv','kitchen','lab','look','market','meet','pawn','pc','pets','phone','plant','project','radio','shopk','skills','store','tech','yard'];
 // give the player things so the panels have content
 try{ DEV(); giveWeapon('pistol',99); giveWeapon('uzi',99); invAdd('bandage',3,1); invAdd('soda',2,1); const L=myCars(); L.push({id:'g9001',type:'sedan',mods:{},cond:.8,legit:1,missing:{}}); }catch(e){ E('setup',e); }
 let clicks=0, tabsN=0; const stats={};
 for(const m of modes){ ctx='open '+m; reset(); try{ Panel.open(m); Panel.render(); }catch(e){ E('open '+m,e); try{Panel.close()}catch(_){ } continue; } run(2);
   const el=document.getElementById('panel'); const tabIds=[...el.querySelectorAll('.ptabs button')].map((b,i)=>i); stats[m]={tabs:tabIds.length, btns:0};
   for(const ti of (tabIds.length?tabIds:[-1])){ if(Panel.mode!==m){ try{ Panel.open(m); Panel.render(); }catch(e){ E('reopen '+m,e); break; } }
     if(ti>=0){ const tb=el.querySelectorAll('.ptabs button')[ti]; if(!tb) continue; ctx=m+' tab '+tb.textContent.slice(0,14); try{ tb.click(); }catch(e){ E(ctx,e); } tabsN++; run(1); }
     const base=ctx; const n=Math.min(30, el.querySelectorAll('.pbody button:not([disabled]), .pfoot button:not([disabled])').length);
     for(let i=0;i<n;i++){ if(Panel.mode!==m){ try{ Panel.open(m); Panel.render(); if(ti>=0){ const tb=el.querySelectorAll('.ptabs button')[ti]; if(tb) tb.click(); } }catch(e){ break; } }
       const bs=el.querySelectorAll('.pbody button:not([disabled]), .pfoot button:not([disabled])'); const b=bs[i]; if(!b) break; ctx=base+' › '+b.textContent.slice(0,22).trim(); try{ b.click(); clicks++; stats[m].btns++; }catch(e){ E(ctx,e); } reset(); run(1); if(G.scene&&m!=='x'){ } } }
   try{ if(Panel.mode) Panel.close(); }catch(e){ E('close '+m,e); } if(G.scene){ try{ exitBuilding(); }catch(e){ G.scene=null; } } if(pCar()){ try{ exitCar(true); }catch(e){} } run(3); }
 return {clicks, tabsN, stats, errs} }
