(()=>{ const out=[]; for(const r of W.realty.filter(r=>r.kind==='home'||r.kind==='farm')){ const b=W.buildings[r.id]; out.push(r.name+':'+hasYard(b)); } return out; })()
