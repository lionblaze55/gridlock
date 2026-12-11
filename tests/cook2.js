(async()=>{const w=ms=>new Promise(r=>setTimeout(r,ms)); document.querySelector('.ckstop').click(); await w(300); return document.querySelector('.ckmsg').innerText;})()
