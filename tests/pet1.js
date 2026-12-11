(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); const p=G.player, o={}; LIFE().pet={k:'dog',name:'Rex',follow:1,home:null}; await w(600); const a=()=>G.animals.find(x=>x.pet&&!x.dead); o.spawned=!!a();
// walk player away fast along a street; track distance
const sp=randStreetPoint(0,99999,TILE.WALK); p.x=sp.x; p.y=sp.y; await w(800); const ds=[]; for(let i=0;i<12;i++){ p.x+=Math.cos(i*.5)*90; p.y+=Math.sin(i*.5)*90; if(sceneSolid(Math.floor(p.x/T),Math.floor(p.y/T))){p.x-=Math.cos(i*.5)*90;p.y-=Math.sin(i*.5)*90;} await w(500); ds.push(Math.round(dist(a().x,a().y,p.x,p.y))); } o.walkDist=ds;
// teleport player behind a building
const b=W.buildings.find(b=>b.door&&dist2(b.door.x,b.door.y,p.x,p.y)<1500*1500); p.x=b.door.x; p.y=b.door.y+50; await w(3500); o.afterJump=Math.round(dist(a().x,a().y,p.x,p.y));
// car ride
const c=new Car('sedan',p.x+40,p.y,0); G.cars.push(c); enterCar(c); await w(500); o.riding=a().ride; c.x+=2000; await w(500); o.rideDist=Math.round(dist(a().x,a().y,c.x,c.y)); exitCar(true); await w(500); o.out=[a().ride, Math.round(dist(a().x,a().y,p.x,p.y)), !a().dead]; return o;})()
