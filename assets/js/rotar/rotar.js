/* ═══════════════════════════════════════════════════════
   rotar.js – Leer instrucción "pantalla completa"
   Equipo: Insight Digital Labs | Grupo 952 | UABC
═══════════════════════════════════════════════════════

   CONVENCIÓN authState en localStorage
   ─────────────────────────────────────
   Desde iniciarSesion.html:
     localStorage.setItem('authState', 'login');

   Desde registrarse.html:
     localStorage.setItem('authState', 'register');

   RUTAS DE REDIRECCIÓN
   ─────────────────────
   'login'    → ../../pages/panelPrincipal.html
   'register' → ../../pages/formularioEntrada.html
   (ninguna)  → se queda aquí sin redirigir

══════════════════════════════════════════════════════ */

(function () {
    'use strict';

    /* ─── Referencias al DOM ─────────────────────────── */
    const portraitView = document.getElementById('portrait-view');
    const landscapeView = document.getElementById('landscape-view');
    const btnActivar = document.getElementById('btn-activar');

    /* ─── Rutas de redirección ───────────────────────── */
    const ROUTES = {
        login: '../../pages/panelPrincipal.html',
        register: '../../pages/formularioEntrada.html'
    };

    /* ─── Leer authState ─────────────────────────────── */
    function getAuthState() {
        localStorage.setItem('authState', 'login')
        return localStorage.getItem('authState');
    }

    
    function redirectByAuth() {
        const dest = ROUTES[getAuthState()];
        if (dest) {
            sessionStorage.setItem('restoreFullscreen', 'true'); // ← agregar esto
            window.location.href = dest;
        }
    }


    /* ─── Detectar landscape ─────────────────────────── */
    function isLandscape() {
        if (screen.orientation && screen.orientation.type) {
            return screen.orientation.type.startsWith('landscape');
        }
        return window.matchMedia('(orientation: landscape)').matches;
    }

    /* ─── Detectar iOS ───────────────────────────────── */
    function isIOS() {
        return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
            (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    }

    /* ─── Detectar PWA standalone ────────────────────── */
    function isStandalone() {
        return window.navigator.standalone === true ||
            window.matchMedia('(display-mode: standalone)').matches;
    }

    /* ─── Detectar si hay fullscreen activo ─────────── */
    function isFullscreen() {
        return !!(
            document.fullscreenElement ||
            document.webkitFullscreenElement ||
            document.mozFullScreenElement ||
            document.msFullscreenElement
        );
    }

    /* ─── Mostrar modal iOS ──────────────────────────── */
    function showIOSInstructions() {
        document.getElementById('ios-modal').classList.remove('hidden');
    }

    /* ══════════════════════════════════════════════════
       LÓGICA DE ORIENTACIÓN
       ┌─ landscape ──────────────────────────────────┐
       │  iOS  + standalone  → redirigir              │  ← acceso directo
       │  iOS  + no standalone → no hacer nada        │  ← Safari normal
       │  Android + fullscreen → redirigir            │  ← ya activó pantalla completa
       │  Android + no fullscreen → mostrar ACTIVAR   │
       └──────────────────────────────────────────────┘
       ┌─ portrait ───────────────────────────────────┐
       │  cualquiera → mostrar "Gira tu dispositivo"  │
       └──────────────────────────────────────────────┘
    ══════════════════════════════════════════════════ */
    function checkOrientation() {
        if (isLandscape()) {
            portraitView.classList.add('hidden');
            landscapeView.classList.remove('hidden');

            if (isIOS()) {
                // iOS: solo redirigir si viene del acceso directo (standalone)
                if (isStandalone()) redirectByAuth();
                // Si está en Safari normal, no hacer nada — el modal lo guía
            } else {
                // Android / desktop: redirigir si ya está en fullscreen
                if (isFullscreen()) redirectByAuth();
            }

        } else {
            landscapeView.classList.add('hidden');
            portraitView.classList.remove('hidden');
        }
    }

    /* ─── Acción del botón ACTIVAR ───────────────────── */
    function handleActivar() {
        if (isIOS()) {
            if (isStandalone()) {
                redirectByAuth();  // PWA iOS en landscape — redirigir directo
            } else {
                showIOSInstructions(); // Safari normal — guiar al usuario
            }
            return;
        }

        // Android / desktop: solicitar fullscreen
        const el = document.documentElement;
        if (el.requestFullscreen) el.requestFullscreen();
        else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
        else if (el.mozRequestFullScreen) el.mozRequestFullScreen();
        else if (el.msRequestFullscreen) el.msRequestFullscreen();
        // La redirección ocurre en el listener fullscreenchange ↓
    }

    /* ─── Listener: fullscreen activado (Android) ───── */
    function onFullscreenChange() {
        if (isFullscreen() && isLandscape()) {
            redirectByAuth();
        }
    }

    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    document.addEventListener('mozfullscreenchange', onFullscreenChange);
    document.addEventListener('MSFullscreenChange', onFullscreenChange);

    /* ─── Listeners de orientación ───────────────────── */
    if (screen.orientation) {
        screen.orientation.addEventListener('change', function () {
            setTimeout(checkOrientation, 100);
        });
    }

    window.addEventListener('orientationchange', function () {
        setTimeout(checkOrientation, 150);
    });

    window.addEventListener('resize', checkOrientation);

    /* ─── Botón ACTIVAR ──────────────────────────────── */
    btnActivar.addEventListener('click', handleActivar);

    /* ─── Cerrar modal iOS ───────────────────────────── */
    document.getElementById('ios-modal-close').addEventListener('click', function () {
        document.getElementById('ios-modal').classList.add('hidden');
    });

    /* ─── Ejecución inicial ──────────────────────────── */
    checkOrientation();

})();