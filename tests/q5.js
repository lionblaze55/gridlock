(()=>Object.entries(CAR_TYPES).filter(([k,v])=>!v.boat&&!v.air&&!v.heli&&!v.plane).map(([k,v])=>k+":"+(v.mass||1)+"/"+v.grip+"/"+v.hp).join(" "))()
