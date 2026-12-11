(async()=>{const A=W.airport,K=W.track; return {A:A&&[A.X0/T,A.X1/T,A.Y0/T,A.Y1/T], K:K&&[K.X0/T,K.X1/T,K.Y0/T,K.Y1/T], overlap: !!(A&&K&&A.X0<K.X1&&A.X1>K.X0&&A.Y0<K.Y1&&A.Y1>K.Y0)};})()
