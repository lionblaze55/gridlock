(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={runs:[]}; if(G.save) G.save.fix195=1;
const cv=document.querySelector('canvas'); const r=cv.getBoundingClientRect(); const sx=r.width/VW; const fb=(Input._L||Input.layout()).btns.find(b=>b.id==='fire');
const ev=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{clientX:r.left+x*sx,clientY:r.top+y*sx,pointerId:7,pointerType:'touch',bubbles:true,isPrimary:true}));
const J=[roadCX(6),roadCY(6)]; for(const ang of [0, 1.2, 2.4, Math.PI]){ p.x=J[0]; p.y=J[1]; p.hp=9999; p.a=0; const wi=WI.pistol; p.weapon=wi; p.ammo[wi]=300;
 const q=new Ped(p.x+Math.cos(ang)*170,p.y+Math.sin(ang)*170,{gang:'hounds'}); q.weapon=WI.pistol; q.hp=100; q.state='fight'; q.target=p; q.timer=60; q.hostile=1; q.still=1; G.peds.push(q);
 // passerby civilian in front of player as a decoy
 const c=new Ped(p.x+120,p.y+30,{role:'civ'}); G.peds.push(c);
 await w(900); // let enemy hurt player first
 const hp0=q.hp, chp=c.hp; for(let i=0;i<10;i++){ ev('pointerdown',fb.x,fb.y); await w(120); ev('pointerup',fb.x,fb.y); await w(160);} 
 o.runs.push({ang:+ang.toFixed(1), enemyDmg:Math.round(hp0-Math.max(0,q.hp)), enemyDead:!!q.dead, civDmg:Math.round(chp-Math.max(0,c.hp)), aimAt: G.aimTarget===q?'enemy':G.aimTarget===c?'civ':(G.aimTarget?'other':'none')});
 q.dead=1; removePed&&removePed(q); removePed&&removePed(c); await w(300); }
return o;})()
