(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const rep={errs:[],dups:[],clip:[],empty:[]};
const scan=(tag)=>{ const el=document.getElementById('panel'); 
  // duplicate buttons in same row, duplicate row titles in same col, duplicate tab labels, duplicate footer buttons
  const tabs=[...el.querySelectorAll('.ptabs button')].map(b=>b.textContent.trim()); const td=tabs.filter((t,i)=>tabs.indexOf(t)!==i); if(td.length) rep.dups.push(tag+' TABS '+td.join('|'));
  const ft=[...el.querySelectorAll('.pfoot button')].map(b=>b.textContent.trim()); const fd=ft.filter((t,i)=>ft.indexOf(t)!==i); if(fd.length) rep.dups.push(tag+' FOOT '+fd.join('|'));
  el.querySelectorAll('.prow').forEach(r=>{const bs=[...r.querySelectorAll('.pbs button')].map(b=>b.textContent.trim()); const d=bs.filter((t,i)=>bs.indexOf(t)!==i); if(d.length) rep.dups.push(tag+' ROWBTN '+(r.querySelector('b')||{}).textContent+' :: '+d.join('|'));});
  el.querySelectorAll('.pcol').forEach(c=>{ const ts=[...c.querySelectorAll(':scope > .ptitle')].map(x=>x.textContent.trim()); const d=ts.filter((t,i)=>ts.indexOf(t)!==i); if(d.length) rep.dups.push(tag+' SECTION '+d.join('|')); });
  const cols=[...el.querySelectorAll('.pcol > .ptitle:first-child')].map(x=>x.textContent.trim()); const cd=cols.filter((t,i)=>cols.indexOf(t)!==i); if(cd.length) rep.dups.push(tag+' COLS '+cd.join('|'));
  el.querySelectorAll('button').forEach(b=>{ if(b.offsetWidth && b.scrollWidth>b.clientWidth+2) rep.clip.push(tag+' BTN '+b.textContent.trim().slice(0,40)); });
  if(!el.querySelector('.pbody').children.length) rep.empty.push(tag);
};
const tryOpen=async(mode,opt)=>{ try{ Panel.open(mode,opt); await w(40); scan(mode+(opt&&opt.tab?':'+opt.tab:''));
   const tabs=[...document.querySelectorAll('#panel .ptabs button')]; for(let i=0;i<tabs.length;i++){ const tb=document.querySelectorAll('#panel .ptabs button')[i]; if(!tb) break; const nm=tb.textContent; tb.click(); await w(40); scan(mode+'>'+nm);
     const sub=[...document.querySelectorAll('#panel .ptabs button')]; }
  }catch(e){ rep.errs.push(mode+': '+e.message+' '+(e.stack||'').split('\n')[1]); } try{Panel.close();}catch(e){} };
const car=myCars()[0], g=homeGarages()[0];
const own=Object.keys(LIFE().own).map(Number);
const opts={ project:{tab:'cars'}, store:{kind:'home'}, hgarage:{g:g, gar:g&&g.b.id}, lab:{id:own.find(i=>W.buildings[i].realty&&W.buildings[i].realty.kind==='lab')}, farm:{id:own.find(i=>W.buildings[i].realty&&W.buildings[i].realty.kind==='farm')}, inspect:{}, meet:{}, goto:{}, shopk:{kind:'general'} };
for(const m of Object.keys(PMODES)) await tryOpen(m, opts[m]||{});
for(const t of ['home','bank','jobs','realty','empire','cars','market','shop','garage','parts','map','contacts','drugs']) await tryOpen('phone',{tab:t});
await tryOpen('inv',{});
return rep;})()
