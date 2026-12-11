(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; giveWeapon('pistol',40); giveWeapon('shotgun',12); G.wmods.pistol={laser:1}; WCOND().pistol={frame:.7,barrel:.6,action:.5,mag:.8}; p.weapon=WI.pistol; p.ammo[WI.pistol]=33; p.clip[WI.pistol]=5;
const n0=G.drops.length; p.hp=1; playerDie(null); await w(200); o.drops=G.drops.length-n0; G.respawnKind='hospital'; respawn(); await w(200); o.afterDeath=[p.ammo[WI.pistol], p.ammo[WI.shotgun], JSON.stringify(G.wmods.pistol), WCOND().pistol.barrel, p.weapon===WI.pistol];
// busted while resisting
G.heat=2.2; G.bustInfo={rap:[], st:2, sur:0}; G.respawnKind='police'; p.dead=1; respawn(); await w(200); o.afterBust=[p.ammo[WI.pistol], p.ammo[WI.shotgun]]; o.dlg=(document.querySelector('#dlg')||{}).innerText?.slice(0,90);
// cop uniforms
const cops=[]; for(let i=0;i<60;i++){ const q=new Ped(0,0,{role:'cop'}); cops.push(q); } o.copJackets=cops.filter(q=>q.jk).length; return o;})()
