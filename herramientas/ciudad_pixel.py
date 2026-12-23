# Ciudad publicada -> ciudad con aviso de cookies y píxel de Meta.
# uso: python3 ciudad_pixel.py ENTRADA.html SALIDA.html
# El permiso es el mismo de la tienda (se guarda en lkCookies): quien ya eligió en la tienda no vuelve a ver el aviso.
import sys
s=open(sys.argv[1],encoding='utf8').read()
def rep(a,b):
    global s
    assert s.count(a)==1,(a[:60],s.count(a)); s=s.replace(a,b)
BLOQUE=r'''<style>
#lkCk{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:rgba(6,9,14,.55);-webkit-backdrop-filter:blur(9px);backdrop-filter:blur(9px);font-family:Outfit,system-ui,sans-serif}
#lkCk .c{width:min(420px,100%);background:#11151c;color:#f6f4ef;border:1px solid #ffffff1f;border-radius:22px;padding:28px 22px 18px;box-shadow:0 12px 60px rgba(0,0,0,.5);text-align:center;font-size:16px;line-height:1.5}
#lkCk h3{margin:0 0 8px;font-size:21px;font-weight:600}#lkCk p{margin:0 0 18px;color:#c9ced8}
#lkCk .si{display:block;width:100%;min-height:54px;border:0;border-radius:999px;background:#48b4ff;color:#06111b;font:600 17px Outfit,system-ui,sans-serif;cursor:pointer}
#lkCk .no{display:block;margin:12px auto 0;background:none;border:0;padding:8px;font:14px Outfit,system-ui,sans-serif;color:#a9b0bc;text-decoration:underline;text-underline-offset:3px;cursor:pointer}
</style>
<script>
/* Píxel de Meta: solo mide cuando la persona acepta las cookies (mismo permiso de la tienda) */
(function(){var ya=!!window.fbq;
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
var K='lkCookies',mem='';
function lee(){try{return localStorage.getItem(K)||mem}catch(e){return mem}}
function guarda(v){mem=v;try{localStorage.setItem(K,v)}catch(e){}fbq('consent',v==='todas'?'grant':'revoke')}
fbq('consent',lee()==='todas'?'grant':'revoke');
if(!ya){fbq('init','516199041168228');fbq('track','PageView')}
window.lkPx=function(ev,p){try{fbq('track',ev,p?{content_name:p.nombre,content_type:'product',value:p.precio,currency:'COP'}:{})}catch(e){}};
function aviso(){if(lee()||document.getElementById('lkCk'))return;
 var c=document.createElement('section');c.id='lkCk';c.setAttribute('role','dialog');c.setAttribute('aria-modal','true');c.setAttribute('aria-label','Aviso de cookies');
 c.innerHTML='<div class="c"><h3>Bienvenido a Ciudad Leeds</h3><p>Usamos cookies necesarias para que la ciudad y la tienda funcionen. Con tu permiso, también para medir visitas y mostrarte anuncios. Puedes cambiar tu decisión en la tienda, abajo, en «Cookies».</p><button type="button" class="si" data-v="todas">Aceptar cookies</button><button type="button" class="no" data-v="necesarias">Solo necesarias</button></div>';
 ['click','pointerdown','mousedown','touchstart','keydown'].forEach(function(t){c.addEventListener(t,function(e){e.stopPropagation()})});
 c.addEventListener('click',function(e){var b=e.target.closest('[data-v]');if(b){guarda(b.getAttribute('data-v'));c.parentNode.removeChild(c)}});
 document.body.appendChild(c)}
if(document.body)aviso();else document.addEventListener('DOMContentLoaded',aviso);
})();
</script>
</head>'''
rep('</head>',BLOQUE)
rep("function openProd(p){if(!p)return;","function openProd(p){if(!p)return;window.lkPx&&lkPx('ViewContent',p);")
rep("saveCart(1);return true}","saveCart(1);window.lkPx&&lkPx('AddToCart',p);return true}")
open(sys.argv[2],'w',encoding='utf8').write(s); print(len(s))
