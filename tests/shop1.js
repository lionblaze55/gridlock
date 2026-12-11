(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; p.hp=9999; G.tod=13; const b=W.buildings.find(b=>b.type==='gunshop'&&b.door); p.x=b.door.x; p.y=b.door.y+40; await w(300); enterBuilding(b); await w(600); const s=G.scene; const reg=s.items.find(i=>i.t==='register'); o.hasReg=!!reg; giveWeapon('pistol',30); p.weapon=WI.pistol;
useItem0(reg); await w(200); o.dlg=[...document.querySelectorAll('#dlg .opts button')].map(b=>b.textContent); 
[...document.querySelectorAll('#dlg .opts button')].find(b=>/Rob/.test(b.textContent)).click(); await w(400);
const owners=s.peds.filter(q=>q.gunOwner&&!q.dead); o.owners=owners.length; o.firing=owners.filter(q=>q.state==='fight'&&q.target===p).length; o.goHot=s.goHot;
// owner hits player → no security called on owner
const ow=owners[0]; hurtPlayer(5, ow, 'gun'); await w(100); o.secFor=s.secFor===ow?'owner':s.secFor===p?'player':String(s.secFor); o.ownerTrouble=!!ow.troubleT;
// a guard enters; owner's stray hits guard → no damage, guard targets player
const gd=secGuard(s, null); gd.ejOf=null; const hp0=gd.hp; gd.hurt(20, ow, 'gun'); await w(800); o.guard=[hp0-gd.hp, gd.state, gd.target===p, gd.ejOf===ow]; 
// customer (non-owner) bystander hit by owner → owner not troublemaker
const civ=new Ped(ow.x+20,ow.y,{role:'patron'}); civ.inside=s; s.peds.push(civ); civ.hurt(5, ow, 'gun'); await w(300); o.ownerAfter=[!!ow.troubleT, s.peds.filter(q=>q.ejOf===ow).length];
return o;})()
