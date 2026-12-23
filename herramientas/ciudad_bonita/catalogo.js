const PRECIOS={Conjuntos:127900,Camisetas:64900},G3='https://lh3.googleusercontent.com/d/',DENIM='#34466f';
/*CATDATA*/
const nz=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ').trim();
/* Colores según la descripción (mientras llega la foto; después se toman de la foto) */
const COLS=[['azul claro','#9cc3e4'],['azul oscuro','#1f2c4d'],['azul rey','#2346b8'],['gris claro','#c9cbd0'],['gris oscuro','#55585e'],['cafe claro','#b9916c'],['blanc','#f2f0eb'],['negr','#1e1e20'],['crema','#ece3cf'],['beige','#d9c6a5'],['caqui','#b7a37e'],['cafe','#6e4b32'],['roj','#b3292b'],['azul','#2f5fa8'],['verde','#1f6b4a'],['naranja','#f26a1b'],['gris','#8e9197'],['amarill','#e8c33a'],['rosa','#e79ab0'],['morad','#6a4a9c'],['vinotinto','#6b1f2a']];
function colorDe(desc){const t=nz(desc),hits=[];let u=t;COLS.forEach(([w,c])=>{let i;while((i=u.indexOf(w))>=0){hits.push([i,c]);u=u.slice(0,i)+'#'.repeat(w.length)+u.slice(i+w.length)}});hits.sort((a,b)=>a[0]-b[0]);
 if(!hits.length)return['#e9e6df','#3a3f4a'];const a=hits[0][1],sh=t.indexOf('short'),con=t.indexOf(' con ');let b=a;
 if(sh>=0){const h=hits.find(x=>x[0]>sh);if(h)b=h[1]}else if(hits[1]&&(con<0||hits[1][0]<con))b=hits[1][1];return[a,b]}
const fotoId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{10,100}$/.test(v)?v:'';
/* Misma regla que la tienda: se muestra lo que tiene unidades en el inventario, con sus tallas disponibles.
   Las prendas nuevas que la app marca "Mostrar en la tienda web" entran solas. */
function armarCatalogo(inv){const out=[],ids={},seen={},S={},NOM={},NOMW={},nuevos=[];
 const add=(id,nombre,cat,desc,f1,f2,st)=>{const tallas=TALLAS.filter(t=>st&&st[t]>0);if(!tallas.length||ids[id]||!PRECIOS[cat]||!/^[a-z0-9-]+$/.test(id))return;ids[id]=1;const c=colorDe(desc),cam=cat==='Camisetas',u=f=>!f?'':/^https?:/.test(f)?f:G3+f;
  out.push({id,nombre,cat,desc,precio:PRECIOS[cat],antes:0,tallas,max:st,arriba:c[0],abajo:cam?DENIM:c[1],foto:u(f1),fotoEspalda:u(f2),tipo:cam?'Camiseta':'Conjunto',tiendas:[]})};
 if(inv&&Array.isArray(inv.p))inv.p.forEach(p=>{if(!p||typeof p.id!=='string'||!p.stock||typeof p.stock!=='object')return;const st={};TALLAS.forEach(t=>{const n=Math.floor(Number(p.stock[t]));st[t]=isFinite(n)&&n>0?n:0});S[p.id]=st;
  const n=nz(p.modelo);if(n)NOM[n]=NOM.hasOwnProperty(n)?'':p.id;
  const nw=typeof p.nombreWeb==='string'?p.nombreWeb.replace(/\s+/g,' ').trim().slice(0,60):'';
  if(p.enWeb===true&&nw){const k=nz(nw);NOMW[k]=NOMW.hasOwnProperty(k)?'':p.id;const cat=/conjunto/i.test(p.tipo||'')?'Conjuntos':/camiseta/i.test(p.tipo||'')?'Camisetas':'',f1=fotoId(p.fotoWeb);
   if(cat&&f1)nuevos.push([p.id,nw,cat,typeof p.descWeb==='string'?p.descWeb.replace(/\s+/g,' ').trim().slice(0,80):'',f1,fotoId(p.fotoWeb2)])}});
 const vivo=Object.keys(S).length>0;WEBCAT.forEach(r=>seen[nz(r[1])]=1);
 if(vivo){const nv=[];for(let i=nuevos.length-1;i>=0;i--){const x=nuevos[i],k=nz(x[1]);if(seen[k])continue;seen[k]=1;nv.unshift(x)}
  nv.forEach(x=>{const id=NOMW[nz(x[1])];add('inv-'+x[0],x[1],x[2],x[3],x[4],x[5],id&&S[id])})}
 else WEBX.forEach(r=>add(r[0],r[1],r[2],r[3],r[4],r[5],SNAP[r[0]]));
 WEBCAT.forEach(r=>{const k=nz(r[1]);let st;if(vivo){const id=r[6]||NOMW[k]||NOM[k]||'';st=id&&S[id]}else st=SNAP[r[0]];add(r[0],r[1],r[2],r[3],r[4],r[5],st)});
 return out}
const CATALOGO=armarCatalogo(__INV);
const CONJ=CATALOGO.filter(p=>p.cat==='Conjuntos'),CAMI=CATALOGO.filter(p=>p.cat==='Camisetas');
/* Reparto: paredes (cuadros con foto) y percheros. Conjuntos Leeds Kids: conjuntos en las paredes y todas las camisetas en los percheros.
   Sport: el resto de conjuntos. Moda Urbana: camisetas. Toda prenda con unidades queda en alguna tienda. */
const cupoB=o=>o.w>=20?9:7,cupoL=o=>(o.d||0)>=14?4:3;
let REP=null;function reparto(){if(REP)return REP;const cap=id=>{const t=TIENDAS.find(t=>t.id===id);return cupoB(t)+2*cupoL(t)},nI=cap('infantiles'),nS=cap('sport'),nU=cap('urbana');
 const sw=CONJ.length>nI?CONJ.slice(nI,nI+nS):CONJ.slice(0,nS),uw=CAMI.length?CAMI.slice(0,nU):CONJ.slice(0,nU);let ur=CAMI.slice(nU);if(ur.length<8)ur=ur.concat(CONJ.slice(0,16-ur.length));
 const R={infantiles:{w:CONJ.slice(0,nI),r:CAMI.length?CAMI:CONJ.slice(nI)},sport:{w:sw,r:CONJ.filter(p=>!sw.includes(p))},urbana:{w:uw,r:ur}};
 Object.keys(R).forEach(id=>R[id].w.concat(R[id].r).forEach(p=>{if(!p.tiendas.includes(id))p.tiendas.push(id)}));return REP=R}
const lim=(p,s)=>Math.max(1,Math.min(STOCK,(p&&p.max&&p.max[s])|0||STOCK));
const imgS=(u,w)=>u&&u.indexOf('lh3.googleusercontent.com/d/')>0&&!/=[wsh]\d+$/.test(u)?u+'=w'+w:u;
const corto=p=>p.nombre.replace(/^(Conjunto|Camiseta) /,'');
