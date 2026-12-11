(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; G.tod=13; p.hp=9999;
// 1) register: empty store -> no report
const st=W.buildings.find(b=>b.type==='store'&&b.door&&b.d==='midtown'); p.x=st.door.x; p.y=st.door.y+40; await w(400); enterBuilding(st); await w(600); const s=G.scene; giveWeapon('pistol',50); p.weapon=WI.pistol;
for(const q of s.peds) if(q!==p) q.dead=1; const reg=s.items.find(i=>i.t==='register'); const r0=G.reports.length; useItem(reg); await w(200); o.emptyReports=G.reports.length-r0; o.heat=+G.heat.toFixed(2); exitBuilding(); await w(600);
// with a clerk alive
const st2=W.buildings.filter(b=>b.type==='store'&&b.door&&b!==st)[3]; p.x=st2.door.x; p.y=st2.door.y+40; await w(400); enterBuilding(st2); await w(600); const s2=G.scene; o.peopleInside=s2.peds.filter(q=>!q.dead&&q!==p).length; const reg2=s2.items.find(i=>i.t==='register'); const r1=G.reports.length; reg2.used=0; useItem(reg2); await w(200); o.seenReports=G.reports.length-r1; G.reports.length=0; G.heat=0; exitBuilding(); await w(500); return o;})()
