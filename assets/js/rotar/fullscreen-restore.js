(function () {
  'use strict';
 
  if (sessionStorage.getItem('restoreFullscreen') !== 'true') return;
  sessionStorage.removeItem('restoreFullscreen');
 
  function requestFS() {
    var el = document.documentElement;
    var p = el.requestFullscreen       ? el.requestFullscreen()       :
            el.webkitRequestFullscreen ? el.webkitRequestFullscreen() :
            el.mozRequestFullScreen    ? el.mozRequestFullScreen()    :
            el.msRequestFullscreen     ? el.msRequestFullscreen()     : null;
 
    if (p && p.then) {
      p.then(removeOverlay).catch(removeOverlay);
    } else {
      removeOverlay();
    }
  }
 
  function removeOverlay() {
    var ov = document.getElementById('fs-restore-overlay');
    if (ov) ov.remove();
    var st = document.getElementById('fs-restore-style');
    if (st) st.remove();
  }
 
  function inject() {
    /* ── Estilos ── */
    var style = document.createElement('style');
    style.id = 'fs-restore-style';
    style.textContent = [
      '#fs-restore-overlay{',
        'position:fixed;inset:0;z-index:2147483647;',
        'background:#000000;',
        'display:flex;align-items:center;justify-content:center;',
        'cursor:pointer;',
      '}',
      '#fs-restore-inner{',
        'text-align:center;padding:2rem;',
        'border:2px solid #39FF14;border-radius:12px;',
        'animation:fs-pulse 1.4s ease-in-out infinite;',
      '}',
      '#fs-restore-inner p{',
        'font-family:Tomorrow,sans-serif;font-weight:bold;',
        'font-size:clamp(1rem,4vw,1.5rem);',
        'color:#39FF14;margin:0;letter-spacing:0.06em;',
      '}',
      '@keyframes fs-pulse{',
        '0%,100%{opacity:1;}50%{opacity:0.5;}',
      '}'
    ].join('');
 
    /* ── Overlay ── */
    var overlay = document.createElement('div');
    overlay.id = 'fs-restore-overlay';
 
    var inner = document.createElement('div');
    inner.id = 'fs-restore-inner';
 
    var p = document.createElement('p');
    p.textContent = 'Toca para continuar en pantalla completa';
 
    inner.appendChild(p);
    overlay.appendChild(inner);
 
    overlay.addEventListener('click', requestFS);
    overlay.addEventListener('touchend', function(e) {
      e.preventDefault();
      requestFS();
    });
 
    /* ── Insertar en DOM ── */
    (document.head || document.documentElement).appendChild(style);
    (document.body || document.documentElement).appendChild(overlay);
  }
 
  /* Garantizar que body exista antes de inyectar */
  if (document.body) {
    inject();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', inject);
  } else {
    window.addEventListener('load', inject);
  }
 
})();