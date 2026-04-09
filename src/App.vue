<template>
  <GameView />
</template>

<script setup>
import GameView from './views/GameView.vue'
</script>

<style>
/* ── Google Font: Exo 2 (кириллица, техно) ──────────────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Exo+2:wght@300;400;500;700;900&display=swap');

/* ── Design Tokens ──────────────────────────────────────────────────────── */
:root {
  --c-bg:         #020508;
  --c-bg-panel:   #040a10;
  --c-bg-card:    #060d18;
  --c-border:     rgba(0, 255, 255, 0.15);
  --c-cyan:       #00ffff;
  --c-cyan-dim:   #00aacc;
  --c-green:      #00ff88;
  --c-orange:     #ff8c00;
  --c-red:        #ff1155;
  --c-magenta:    #ff00ff;
  --c-yellow:     #ffff00;
  --c-text:       #b0ddf0;
  --c-text-dim:   #2a5080;
  --c-text-muted: #0e2035;

  --neon-cyan:    0 0 4px #00ffff, 0 0 12px #00ccff, 0 0 28px #008899;
  --neon-green:   0 0 4px #00ff88, 0 0 14px #00cc66, 0 0 30px #004422;
  --neon-red:     0 0 4px #ff1155, 0 0 14px #cc0044, 0 0 30px #440011;
  --neon-orange:  0 0 4px #ff8c00, 0 0 14px #cc6600, 0 0 28px #442200;
  --neon-magenta: 0 0 4px #ff00ff, 0 0 14px #cc00cc, 0 0 30px #440044;
}

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

html, body, #app {
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: var(--c-bg);
}

body {
  font-family: 'Exo 2', 'Inter', system-ui, sans-serif;
  color: var(--c-text);
  -webkit-font-smoothing: antialiased;
}

/* ── Scanline overlay ──────────────────────────────────────────────────── */
body::after {
  content: '';
  position: fixed;
  inset: 0;
  background: repeating-linear-gradient(
    0deg,
    transparent,
    transparent 2px,
    rgba(0, 0, 0, 0.06) 2px,
    rgba(0, 0, 0, 0.06) 4px
  );
  pointer-events: none;
  z-index: 9999;
}

::-webkit-scrollbar       { width: 3px; height: 3px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: rgba(0,255,255,0.2); border-radius: 2px; }
::-webkit-scrollbar-thumb:hover { background: rgba(0,255,255,0.4); }

/* ── Neon text utilities ────────────────────────────────────────────────── */
.neon-cyan    { text-shadow: var(--neon-cyan); color: var(--c-cyan); }
.neon-green   { text-shadow: var(--neon-green); color: var(--c-green); }
.neon-red     { text-shadow: var(--neon-red); color: var(--c-red); }
.neon-orange  { text-shadow: var(--neon-orange); color: var(--c-orange); }
.neon-magenta { text-shadow: var(--neon-magenta); color: var(--c-magenta); }
</style>
