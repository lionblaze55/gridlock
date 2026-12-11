(async()=>{Panel.close(); await new Promise(r=>setTimeout(r,300)); return {scene:!!G.scene, items:(G.scene&&G.scene.items||[]).map(i=>i.k).join(',')};})()
