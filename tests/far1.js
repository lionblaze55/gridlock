(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const o={}; o.N=N; o.nOld=W.nOld; o.nb=W.buildings.length; o.realty=W.realty.length; o.downs=!!W.downs; o.links=!!W.links; o.club=W.downs&&W.downs.club&&W.downs.club.name; o.lclub=W.links&&W.links.club&&W.links.club.name;
o.labs=W.realty.filter(r=>r.kind==='lab').map(r=>r.id+':'+r.name).join(','); o.bunker=W.bunker&&W.bunker.id; o.apt=aptB().id; o.newFarms=FARMS.filter(f=>f.b.x>=NOLD||f.b.y>=NOLD).length;
o.d1=districtAt(450*T,100*T); o.d2=districtAt(100*T,450*T); o.dtrack=districtAt(W.downs.cx,W.downs.cy);
G.tod=13; G.player.x=W.downs.cx; G.player.y=W.downs.seatY0-60; await w(2500); o.peds=G.peds.filter(q=>q.member).length+'m/'+G.peds.filter(q=>q.tote).length+'t'; return o;})()
