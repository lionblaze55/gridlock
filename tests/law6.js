(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; G.tod=13; p.hp=9999; G.heat=0;
// body seen while player is far -> panic + police come look; then seen with player near -> report
const v=new Ped(p.x+40,p.y+40,{role:'civ'}); G.peds.push(v); v.die(null,'gun'); const wit=new Ped(v.x+60,v.y,{role:'civ'}); wit.state='idle'; G.peds.push(wit); await w(1200); o.panic=[wit.sawBody,wit.state]; o.reportFar=G.reports.length;
const v2=new Ped(p.x-40,p.y+40,{role:'civ'}); G.peds.push(v2); v2.hurt(999,p,'gun'); const wit2=new Ped(v2.x-50,v2.y,{role:'civ'}); wit2.state='idle'; G.peds.push(wit2); await w(1200); o.reportNear=G.reports.filter(r=>r.who===wit2).length; G.reports.length=0; G.heat=0;
// foot traffic: count spawn-at-door and enter events over 25s
let n0=G.peds.length; let entered=0; const orig=G.peds.splice; await w(25000); o.peds=[n0,G.peds.length]; o.enterB=G.peds.filter(q=>q.enterB).length;
// gun collection
G.cash=50000; giveWeapon('pistol',30); const u={k:'z',id:'pistol',m:{},c:{frame:.6,barrel:.6,action:.6,mag:.6},ammo:5,price:200,sold:0}; buyUsed(u); o.dlg=document.querySelector('#dlg').classList.contains('show'); o.coll=SPARES().length; takeGun({id:'pistol',mods:{laser:1},wc:{frame:.5,barrel:.5,action:.5,mag:.5},ammo:7}); o.coll2=SPARES().length; return o;})()
