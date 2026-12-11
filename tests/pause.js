(async()=>{Input.stick={active:false}; openPause(); await new Promise(r=>setTimeout(r,300)); return document.querySelector('#menu')?document.querySelector('#menu').innerText.slice(0,600):'';})()
