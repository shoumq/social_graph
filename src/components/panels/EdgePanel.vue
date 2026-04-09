<template>
  <div class="edge-panel">
    <div class="panel-header">
      <div class="edge-type-badge">ТОРГОВЫЙ МАРШРУТ</div>
      <div class="edge-route">
        <span class="route-node">{{ sourceName }}</span>
        <span class="route-arrow">→</span>
        <span class="route-node">{{ targetName }}</span>
      </div>
      <div class="edge-state" :class="{ warn: edge.overloaded, disabled: edge.disabled }">
        {{ edge.disabled ? '⊗ ОТКЛЮЧЁН' : edge.overloaded ? '⚠ ПЕРЕГРУЖЕН' : '● АКТИВЕН' }}
      </div>
    </div>

    <!-- Нагрузка -->
    <div class="section">
      <div class="section-title">ЁМКОСТЬ И НАГРУЗКА</div>
      <div class="load-big">
        <div class="load-bar-outer">
          <div class="load-bar-fill"
            :style="{
              width: loadPct + '%',
              background: edge.overloaded
                ? 'linear-gradient(90deg,#ff8c00,#ff1155)'
                : 'linear-gradient(90deg,#00aa55,#00ffff)'
            }"
          />
          <div class="load-bar-glow"
            :style="{
              width: loadPct + '%',
              background: edge.overloaded ? '#ff8c00' : '#00ffff'
            }"
          />
        </div>
        <div class="load-numbers">
          <span class="load-current" :class="{ warn: edge.overloaded }">{{ edge.load }}</span>
          <span class="load-sep">/</span>
          <span class="load-max">{{ edge.capacity }}</span>
          <span class="load-pct">{{ loadPct }}%</span>
        </div>
      </div>
    </div>

    <!-- Показатели -->
    <div class="section">
      <div class="section-title">ПОКАЗАТЕЛИ</div>
      <div class="metric-grid">
        <MetricItem label="ПРИБЫЛЬНОСТЬ" :value="Math.round(edge.profitability * 100) + '%'"
          :color="edge.profitability > 0.65 ? 'var(--c-green)' : edge.profitability > 0.4 ? 'var(--c-orange)' : 'var(--c-red)'" />
        <MetricItem label="УРОВЕНЬ НАГРУЗКИ" :value="efficiencyLabel" :color="efficiencyColor" />
        <MetricItem label="СВОБОДНО"      :value="String(edge.capacity - edge.load)"  />
        <MetricItem label="НАГРУЗКА"      :value="loadPct + '%'" :color="edge.overloaded ? 'var(--c-orange)' : 'var(--c-cyan)'" />
      </div>
    </div>

    <!-- Ресурсы -->
    <div class="section">
      <div class="section-title">ПЕРЕВОЗИМЫЕ РЕСУРСЫ</div>
      <div v-for="res in edge.resources" :key="res" class="resource-row">
        <span class="res-icon" :style="{ color: resourceColor(res), textShadow: `0 0 8px ${resourceColor(res)}` }">{{ resourceIcon(res) }}</span>
        <span class="res-name">{{ resLabel(res) }}</span>
        <div class="res-bar-track">
          <div class="res-bar-fill" :style="{ width: resLoadPct + '%', background: resourceColor(res) }" />
        </div>
      </div>
    </div>

    <!-- Действия -->
    <div class="section actions-section">
      <div class="section-title">ДЕЙСТВИЯ</div>
      <button class="action-btn primary" @click="graphStore.reinforceRoute(edge.id)">
        ⊞ Укрепить маршрут (+20% ёмкости)
      </button>
      <button class="action-btn" :class="{ danger: !edge.disabled }" @click="graphStore.toggleEdgeDisabled(edge.id)">
        {{ edge.disabled ? '⊕ Включить маршрут' : '⊗ Отключить маршрут' }}
      </button>
      <button class="action-btn" @click="onSetResourcePriority">
        ⇅ Настроить приоритет ресурсов
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGraphStore } from '../../stores/graphStore.js'
import { RESOURCE_META } from '../../types/index.js'
import MetricItem from './MetricItem.vue'

const props = defineProps({
  edge: { type: Object, required: true },
})
const graphStore = useGraphStore()

const sourceName = computed(() => graphStore.nodeMap.get(props.edge.source)?.name || props.edge.source)
const targetName = computed(() => graphStore.nodeMap.get(props.edge.target)?.name || props.edge.target)

const loadPct    = computed(() => Math.round(props.edge.load / props.edge.capacity * 100))
const resLoadPct = computed(() => loadPct.value / (props.edge.resources.length || 1))

const efficiencyLabel = computed(() => {
  const p = loadPct.value
  if (p > 90) return 'КРИТИЧНО'
  if (p > 75) return 'ВЫСОКАЯ'
  if (p > 50) return 'НОРМА'
  return 'НИЗКАЯ'
})
const efficiencyColor = computed(() => {
  const l = efficiencyLabel.value
  if (l === 'КРИТИЧНО') return 'var(--c-red)'
  if (l === 'ВЫСОКАЯ')  return 'var(--c-orange)'
  if (l === 'НОРМА')    return 'var(--c-cyan)'
  return 'var(--c-text-dim)'
})

const resourceColor = (res) => RESOURCE_META[res]?.color || '#4488ff'
const resourceIcon  = (res) => RESOURCE_META[res]?.icon  || '●'
const resLabel      = (res) => RESOURCE_META[res]?.label || res

const onSetResourcePriority = () => {}
</script>

<style scoped>
.edge-panel { padding: 0 0 24px 0; }

.panel-header {
  padding: 16px 16px 14px;
  border-bottom: 1px solid rgba(0,255,255,0.08);
  position: relative;
}
.panel-header::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, #00ffff, #ff00ff, transparent);
  opacity: 0.6;
}

.edge-type-badge {
  font-size: 7px;
  letter-spacing: 2.5px;
  color: rgba(0,255,255,0.5);
  border: 1px solid rgba(0,255,255,0.2);
  padding: 2px 8px;
  border-radius: 2px;
  display: inline-block;
  margin-bottom: 10px;
  background: rgba(0,255,255,0.04);
  text-transform: uppercase;
  box-shadow: 0 0 10px rgba(0,255,255,0.08);
}
.edge-route {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}
.route-node {
  font-size: 12px;
  font-weight: 700;
  color: #aaccee;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}
.route-arrow {
  color: #00ffff;
  font-size: 16px;
  text-shadow: var(--neon-cyan);
}
.edge-state {
  font-size: 9px;
  letter-spacing: 2px;
  font-weight: 700;
  color: var(--c-green);
  text-shadow: var(--neon-green);
  text-transform: uppercase;
}
.edge-state.warn     { color: var(--c-orange); text-shadow: var(--neon-orange); }
.edge-state.disabled { color: rgba(0,200,255,0.2); text-shadow: none; }

.section {
  padding: 12px 16px 8px;
  border-bottom: 1px solid rgba(0,255,255,0.05);
}
.section-title {
  font-size: 7px;
  letter-spacing: 2.5px;
  color: rgba(0,255,255,0.22);
  font-weight: 700;
  margin-bottom: 10px;
  text-transform: uppercase;
}

.load-big {}
.load-bar-outer {
  height: 6px;
  background: rgba(255,255,255,0.04);
  border-radius: 3px;
  overflow: visible;
  margin-bottom: 10px;
  position: relative;
}
.load-bar-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
  position: relative;
  z-index: 1;
}
.load-bar-glow {
  position: absolute;
  top: -3px;
  left: 0;
  height: 12px;
  border-radius: 6px;
  filter: blur(5px);
  opacity: 0.5;
  transition: width 0.5s ease;
}
.load-numbers {
  display: flex;
  align-items: baseline;
  gap: 5px;
}
.load-current {
  font-size: 26px;
  font-weight: 900;
  font-family: 'Courier New', monospace;
  color: var(--c-green);
  text-shadow: var(--neon-green);
}
.load-current.warn { color: var(--c-orange); text-shadow: var(--neon-orange); }
.load-sep  { font-size: 16px; color: rgba(0,200,255,0.2); }
.load-max  { font-size: 16px; color: rgba(0,200,255,0.4); font-family: 'Courier New', monospace; }
.load-pct  { margin-left: auto; font-size: 11px; color: rgba(0,200,255,0.4); font-family: 'Courier New', monospace; }

.metric-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.resource-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 0;
}
.res-icon  { font-size: 14px; }
.res-name  { font-size: 10px; color: rgba(0,200,255,0.45); width: 70px; }
.res-bar-track {
  flex: 1;
  height: 4px;
  background: rgba(255,255,255,0.04);
  border-radius: 2px;
  overflow: hidden;
}
.res-bar-fill { height: 100%; border-radius: 2px; transition: width 0.4s; opacity: 0.75; }

.actions-section { border-bottom: none; }
.action-btn {
  display: block;
  width: 100%;
  padding: 8px 12px;
  margin-bottom: 5px;
  background: rgba(0,255,255,0.02);
  border: 1px solid rgba(0,255,255,0.1);
  border-radius: 3px;
  color: rgba(0,200,255,0.4);
  font-size: 10px;
  letter-spacing: 0.5px;
  cursor: pointer;
  text-align: left;
  transition: all 0.15s;
  font-family: 'Exo 2', inherit;
  text-transform: uppercase;
}
.action-btn:hover {
  border-color: rgba(0,255,255,0.4);
  color: rgba(0,255,255,0.9);
  background: rgba(0,255,255,0.06);
  box-shadow: 0 0 12px rgba(0,255,255,0.08);
  text-shadow: 0 0 8px rgba(0,255,255,0.5);
}
.action-btn.primary {
  border-color: rgba(0,255,136,0.2);
  color: rgba(0,255,136,0.5);
}
.action-btn.primary:hover {
  border-color: rgba(0,255,136,0.5);
  background: rgba(0,255,136,0.06);
  color: var(--c-green);
  text-shadow: var(--neon-green);
}
.action-btn.danger {
  border-color: rgba(255,17,85,0.2);
  color: rgba(255,17,85,0.5);
}
.action-btn.danger:hover {
  border-color: rgba(255,17,85,0.5);
  background: rgba(255,17,85,0.05);
  color: var(--c-red);
  text-shadow: var(--neon-red);
}
</style>
