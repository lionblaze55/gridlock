(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; G.tod=13; p.hp=9999; G.heat=0; LAW.jobs.length=0;
const a=new Ped(p.x+80,p.y,{role:'civ'}); G.peds.push(a); const cop=new Ped(p.x+100,p.y,{role:'cop'}); G.peds.push(cop); lawCuffed(cop,a); const J=LAW.jobs[0]; o.job=!!J; const log=[];
for(let i=0;i<40;i++){ await w(1000); const c=J.car; log.push(J.phase[0]); if(!LAW.jobs.includes(J)) break; } o.log=log.join(' '); o.aGone=!G.peds.includes(a); return o;})()
