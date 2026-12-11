(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={out:0,inn:0}; G.tod=13; const P0=G.peds.push.bind(G.peds); const seen=new Set(G.peds); let removed=0;
for(let i=0;i<40;i++){ await w(500); for(const q of G.peds){ if(!seen.has(q)){ seen.add(q); if(W.buildings.some(b=>b.door&&dist(b.door.x,b.door.y,q.x,q.y)<40)) o.out++; } if(q.enterB) q._e=1; } }
o.inn=[...seen].filter(q=>q._e&&!G.peds.includes(q)).length; o.going=G.peds.filter(q=>q.enterB).length;
// inside a diner
const d=W.buildings.find(b=>b.type==='diner'&&b.door); p.x=d.door.x; p.y=d.door.y+40; await w(300); enterBuilding(d); await w(500); const s=G.scene, n0=s.peds.length, ids=new Set(s.peds); for(let i=0;i<40;i++) await w(500); o.inside=[n0, s.peds.length, s.peds.filter(q=>!ids.has(q)).length, [...ids].filter(q=>!s.peds.includes(q)).length]; return o;})()
