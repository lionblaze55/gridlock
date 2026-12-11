(()=>{ G.cash=5e6; const L=LIFE(); const kinds={};
for (const r of W.realty.slice().sort((a,b)=>a.price-b.price)) { const k=r.kind||(W.buildings[r.id].realty||{}).kind; if(!kinds[k]){ kinds[k]=1; buyProperty(r);} }
for (const w of ['pistol','uzi','shotgun','rifle']) giveWeapon(w,60);
for (const t of ['compact','sports','sedan','muscle','pickup']) if (CAR_TYPES[t]) myCars().push({type:t,mods:{},legit:1});
try{garAssign();}catch(e){}
partAdd('eng',2,2); partAdd('tur',1,1); partAdd('rim',3,1); partAdd('exh',2,1);
invAdd('medkit',3); invAdd('repairkit',2);
return {owned:Object.keys(L.own).length, kinds:Object.keys(kinds), cars:myCars().length, gar:homeGarages().length};})()
