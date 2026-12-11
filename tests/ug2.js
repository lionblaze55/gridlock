(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; G.cash=0; G.bank=0; Panel.open('pawn',{name:'Pawny'}); await w(200); o.tabs=[...document.querySelectorAll('#panel .ptabs button')].map(b=>b.textContent);
const res=[];
for (const tn of ['Buy','Used guns']) { const tb=[...document.querySelectorAll('#panel .ptabs button')].find(b=>b.textContent===tn); if(!tb) continue; tb.click(); await w(150);
  const tiles=[...document.querySelectorAll('#panel .gtile')]; for (let i=0;i<tiles.length;i++){ const t=[...document.querySelectorAll('#panel .gtile')][i]; if(!t) break; const nm=t.textContent.slice(0,22); const g0=myGuns().length+SPARES().length, a0=JSON.stringify(G.player.ammo); t.click(); await w(100);
    const bs=[...document.querySelectorAll('#panel .pb')].filter(b=>/Buy|Take/.test(b.textContent)); for (const b of bs){ b.click(); await w(80);} const g1=myGuns().length+SPARES().length; if (g1!==g0 || JSON.stringify(G.player.ammo)!==a0) res.push(tn+': '+nm+' → got it! cash '+G.cash+' btns '+bs.map(b=>b.textContent.slice(0,25)+(b.disabled?'(dis)':'')).join('|')); } }
o.res=res; return o;})()
