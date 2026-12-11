(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; const dlg=()=>({t:document.querySelector('#dlg').innerText.replace(/\n/g,' / ').slice(0,260), btns:[...document.querySelectorAll('#dlg button')].map(b=>b.textContent)}); const click=t=>{const b=[...document.querySelectorAll('#dlg button')].find(b=>b.textContent.includes(t)); b&&b.click(); return !!b;};
G.cash=3e6; o.res0=residences().map(b=>b.name); o.cap0=garCap(); o.bunker=W.bunker&&[W.bunker.name,W.bunker.realty.price,DISTRICTS[W.bunker.d]&&DISTRICTS[W.bunker.d].name];
Panel.open('phone',{tab:'empire'}); Panel.tab='empire'; Panel.render(); await w(200); o.empire=document.querySelector('#panel .pbody').innerText.replace(/\n/g,' / ').slice(0,300); Panel.close();
sellPlace(aptB()); await w(150); o.lastBlock=dlg(); closeDialog();
const flat=W.realty.find(r=>r.name==='Midtown Flat'); buyProperty(flat); await w(100); o.res1=residences().length;
sellPlace(aptB()); await w(150); o.d1=dlg(); click('Continue'); await w(150); o.d2=dlg(); const c0=G.cash; click('Yes, sell'); await w(200); o.sold={aptSold:LIFE().aptSold, got:G.cash-c0, cap:garCap(), inRealty:!!W.realty.find(r=>r.apt), spawnOk: dist(spawnPoint().x,spawnPoint().y,aptB().door.x,aptB().door.y)>200, garages:homeGarages().map(g=>g.b.name)};
// sell last one blocked
sellPlace(W.buildings[flat.id]); await w(150); o.flatBlock=dlg().t.slice(0,60); closeDialog();
// buy back
buyProperty(W.realty.find(r=>r.apt)); await w(100); o.back={aptSold:LIFE().aptSold, inRealty:!!W.realty.find(r=>r.apt), cap:garCap()};
// sell a biz with cancel then confirm
const biz=W.realty.find(r=>r.kind==='biz'); buyProperty(biz); sellPlace(W.buildings[biz.id]); await w(150); click('Continue'); await w(150); click('Cancel'); await w(100); o.bizKept=!!LIFE().own[biz.id]; sellPlace(W.buildings[biz.id]); await w(150); click('Continue'); await w(150); click('Yes, sell'); await w(150); o.bizSold=!LIFE().own[biz.id];
// bunker
buyProperty(W.bunker.realty); o.bunkOwned=bunkOwned(); o.cap2=garCap(); o.garB=homeGarages().some(g=>g.b===W.bunker); G.player.x=W.bunker.door.x; G.player.y=W.bunker.door.y+40; await w(500); G.heat=3.5; enterBuilding(W.bunker); await w(400); const s=G.scene; o.inBunker=s&&s.b===W.bunker; o.items=s&&s.items.map(i=>i.t).join(','); o.sc=[]; for(let i=0;i<6;i++){ await w(1000); o.sc.push(G.scene?G.scene.b.name:'none'); } o.heatAfter6s=+G.heat.toFixed(2);
if(!s||!G.scene) return o; const bed=s.items.find(i=>i.t==='bed'); useItem(bed); await w(150); o.sleep=dlg().t.slice(0,80); closeDialog(); o.spawnBunker=G.save.spawn===W.bunker.id;
const arm=s.items.find(i=>i.t==='armory'); giveWeapon('pistol',10); useItem(arm); await w(150); o.armory=dlg().t.slice(0,90); closeDialog();
return o;})()
