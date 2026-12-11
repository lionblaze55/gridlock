(async()=>{Panel.tab='parts'; Panel.render(); await new Promise(r=>setTimeout(r,150)); return document.querySelector('#panel').innerText.replace(/\n+/g,' | ').slice(0,1200);})()
