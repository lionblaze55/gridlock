(()=>Object.keys(MODOPTS).map(k=>k+'|'+MODOPTS[k].n+'|'+MODOPTS[k].o.length+'|'+MODOPTS[k].o.slice(1,4).map(o=>o[0]).join(';')).join('\n'))()
