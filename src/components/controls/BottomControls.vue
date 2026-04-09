<template>
  <footer class="bottom-controls">
    <!-- Скорость симуляции -->
    <div class="control-group">
      <span class="group-label">СИМУЛЯЦИЯ</span>
      <div class="speed-buttons">
        <button
          v-for="opt in game.speedOptions"
          :key="opt.key"
          class="speed-btn"
          :class="{ active: game.speed === opt.key }"
          @click="game.setSpeed(opt.key)"
          :title="opt.label"
        >
          <span class="speed-icon">{{ opt.icon }}</span>
          <span class="speed-label">{{ opt.label }}</span>
        </button>
      </div>
    </div>

    <div class="ctrl-divider"/>

    <!-- Фильтр маршрутов -->
    <div class="control-group">
      <span class="group-label">МАРШРУТЫ</span>
      <div class="filter-buttons">
        <button
          v-for="f in ui.routeFilters"
          :key="f.key"
          class="filter-btn"
          :class="{ active: ui.routeFilter === f.key }"
          @click="ui.routeFilter = f.key"
          :title="f.label"
        >
          <span>{{ f.icon }}</span>
          <span class="filter-label">{{ f.label }}</span>
        </button>
      </div>
    </div>

    <div class="ctrl-divider"/>

    <!-- Режим отображения -->
    <div class="control-group">
      <span class="group-label">ВИД</span>
      <div class="mode-buttons">
        <button
          v-for="m in ui.viewModes"
          :key="m.key"
          class="mode-btn"
          :class="{ active: ui.viewMode === m.key }"
          @click="ui.viewMode = m.key"
        >{{ m.label }}</button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { useGameStore } from '../../stores/gameStore.js'
import { useUiStore }   from '../../stores/uiStore.js'

const game = useGameStore()
const ui   = useUiStore()
</script>

<style scoped>
.bottom-controls {
  height: 54px;
  background: linear-gradient(0deg, #030c18 0%, #020810 100%);
  border-top: 1px solid rgba(0,255,255,0.15);
  box-shadow: 0 -2px 20px rgba(0,255,255,0.05), inset 0 1px 0 rgba(0,255,255,0.07);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 10px;
  flex-shrink: 0;
  overflow-x: auto;
  position: relative;
}

/* bottom neon line */
.bottom-controls::after {
  content: '';
  position: absolute;
  bottom: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #ff00ff, #00ffff, #ff00ff, transparent);
  opacity: 0.4;
}

.ctrl-divider {
  width: 1px;
  height: 26px;
  background: linear-gradient(180deg, transparent, rgba(0,255,255,0.2), transparent);
  flex-shrink: 0;
  margin: 0 4px;
}

.control-group {
  display: flex;
  align-items: center;
  gap: 7px;
  flex-shrink: 0;
}

.group-label {
  font-size: 7px;
  letter-spacing: 2px;
  color: rgba(0,255,255,0.2);
  font-weight: 700;
  white-space: nowrap;
  text-transform: uppercase;
}

.speed-buttons, .filter-buttons, .mode-buttons {
  display: flex;
  gap: 3px;
}

.speed-btn, .filter-btn, .mode-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 4px 9px;
  border-radius: 3px;
  border: 1px solid rgba(0,255,255,0.12);
  background: rgba(0,255,255,0.02);
  color: rgba(0,200,255,0.4);
  cursor: pointer;
  transition: all 0.12s;
  font-size: 10px;
  white-space: nowrap;
  font-family: 'Exo 2', inherit;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.speed-btn:hover, .filter-btn:hover, .mode-btn:hover {
  border-color: rgba(0,255,255,0.4);
  color: rgba(0,255,255,0.85);
  background: rgba(0,255,255,0.06);
  box-shadow: 0 0 8px rgba(0,255,255,0.1);
}
.speed-btn.active, .filter-btn.active, .mode-btn.active {
  border-color: #00ffff;
  color: #00ffff;
  background: rgba(0,255,255,0.08);
  box-shadow:
    0 0 6px rgba(0,255,255,0.4),
    0 0 16px rgba(0,255,255,0.15),
    inset 0 0 8px rgba(0,255,255,0.06);
  text-shadow: 0 0 8px #00ffff;
}

.speed-icon  { font-size: 12px; }
.speed-label { font-size: 9px; letter-spacing: 0.5px; font-weight: 700; }
.filter-label{ font-size: 9px; }
</style>
