<template>
  <div class="node-panel">
    <!-- Header -->
    <div class="panel-header" :style="{ '--accent': typeColor }">
      <div class="node-type-badge" :style="{ color: typeColor, borderColor: typeColor + '55', background: typeColor + '11' }">
        {{ typeMeta.icon }} {{ typeMeta.label }}
      </div>
      <h2 class="node-name" :style="{ textShadow: `0 0 20px ${typeColor}88` }">{{ node.name }}</h2>
      <div class="node-state-row">
        <span class="state-badge"
          :style="{ color: stateMeta.color, borderColor: stateMeta.color + '55', textShadow: `0 0 10px ${stateMeta.color}88` }">
          {{ stateMeta.icon }} {{ stateMeta.label }}
        </span>
        <span class="node-level">УР. {{ node.level }}</span>
      </div>
    </div>

    <!-- Метрики -->
    <div class="section">
      <div class="section-title">МЕТРИКИ</div>
      <div class="metric-grid">
        <MetricItem label="ДОХОД"    :value="formatMoney(node.income)"    color="var(--c-green)" />
        <MetricItem label="РАСХОДЫ"  :value="formatMoney(node.expenses)"  color="var(--c-red)" />
        <MetricItem label="ПРИБЫЛЬ"  :value="formatMoney(node.income - node.expenses)"
          :color="node.income - node.expenses >= 0 ? 'var(--c-green)' : 'var(--c-red)'" />
        <MetricItem label="МАРЖА"    :value="profitMargin + '%'" :color="marginColor" />
        <MetricItem v-if="node.population" label="НАСЕЛЕНИЕ" :value="formatNumber(node.population)" />
        <MetricItem v-if="node.workforce"  label="РАБОЧИЕ"   :value="formatNumber(node.workforce)"  />
      </div>
    </div>

    <!-- Эффективность -->
    <div class="section">
      <div class="section-title">ЭФФЕКТИВНОСТЬ</div>
      <div class="bar-row">
        <span class="bar-label">Прибыльность</span>
        <div class="bar-track">
          <div class="bar-fill" :style="{ width: (node.profitability * 100) + '%', background: profitGradient }" />
          <div class="bar-glow" :style="{ width: (node.profitability * 100) + '%', background: profitGradient }" />
        </div>
        <span class="bar-value">{{ Math.round(node.profitability * 100) }}%</span>
      </div>
      <div class="bar-row">
        <span class="bar-label">Заполненность</span>
        <div class="bar-track">
          <div class="bar-fill" :style="{ width: storagePercent + '%', background: storageColor }" />
          <div class="bar-glow" :style="{ width: storagePercent + '%', background: storageColor }" />
        </div>
        <span class="bar-value">{{ storagePercent }}%</span>
      </div>
    </div>

    <!-- Потоки -->
    <div v-if="hasProduction || hasConsumption" class="section">
      <div class="section-title">ПОТОКИ</div>
      <div v-if="hasProduction" class="resource-block">
        <div class="resource-block-label">⬆ ПРОИЗВОДСТВО</div>
        <div v-for="(amt, res) in node.production" :key="'p-'+res" class="resource-row">
          <span class="res-icon" :style="{ color: resourceColor(res), textShadow: `0 0 8px ${resourceColor(res)}` }">{{ resourceIcon(res) }}</span>
          <span class="res-name">{{ resLabel(res) }}</span>
          <span class="res-val">+{{ amt }}/тик</span>
        </div>
      </div>
      <div v-if="hasConsumption" class="resource-block">
        <div class="resource-block-label">⬇ ПОТРЕБЛЕНИЕ</div>
        <div v-for="(amt, res) in node.consumption" :key="'c-'+res" class="resource-row">
          <span class="res-icon" :style="{ color: resourceColor(res), textShadow: `0 0 8px ${resourceColor(res)}` }">{{ resourceIcon(res) }}</span>
          <span class="res-name">{{ resLabel(res) }}</span>
          <span class="res-val consume">-{{ amt }}/тик</span>
        </div>
      </div>
    </div>

    <!-- Запасы -->
    <div class="section">
      <div class="section-title">ЗАПАСЫ</div>
      <div v-for="(amt, res) in node.storage" :key="'s-'+res" class="stock-row">
        <span class="res-icon" :style="{ color: resourceColor(res) }">{{ resourceIcon(res) }}</span>
        <span class="res-name">{{ resLabel(res) }}</span>
        <div class="stock-bar-track">
          <div class="stock-bar-fill" :style="{ width: stockPercent(amt) + '%', background: resourceColor(res) }" />
        </div>
        <span class="stock-value">{{ Math.round(amt) }}</span>
      </div>
    </div>

    <!-- Связи -->
    <div class="section">
      <div class="section-title">СВЯЗИ ({{ connectedEdges.length }})</div>
      <div
        v-for="edge in connectedEdges"
        :key="edge.id"
        class="connection-row"
        @click="ui.selectEdge(edge.id)"
      >
        <span class="conn-dir" :class="{ outgoing: edge.source === node.id }">
          {{ edge.source === node.id ? '→' : '←' }}
        </span>
        <span class="conn-name">{{ otherNodeName(edge) }}</span>
        <div class="conn-load-bar">
          <div class="conn-load-fill"
            :style="{ width: (edge.load/edge.capacity*100) + '%',
              background: edge.overloaded ? 'var(--c-orange)' : 'var(--c-cyan)' }" />
        </div>
        <span class="conn-load-val" :class="{ warn: edge.overloaded }">
          {{ Math.round(edge.load/edge.capacity*100) }}%
        </span>
      </div>
    </div>

    <!-- Проблемы -->
    <div v-if="problems.length" class="section">
      <div class="section-title problems-title">⚠ ПРОБЛЕМЫ</div>
      <div v-for="(p, i) in problems" :key="i" class="problem-row">
        <span class="problem-dot" :class="p.severity"/>
        {{ p.text }}
      </div>
    </div>

    <!-- Действия -->
    <div class="section actions-section">
      <div class="section-title">ДЕЙСТВИЯ</div>
      <button class="action-btn primary" @click="graphStore.upgradeNode(node.id)" :disabled="node.level >= 5">
        ⬆ Улучшить узел (Ур.{{ node.level }})
      </button>
      <button class="action-btn" @click="onIncreaseCapacity">
        ⊞ Расширить склад
      </button>
      <button class="action-btn" @click="onOpenRoute">
        ⊕ Создать маршрут
      </button>
      <button class="action-btn" @click="onSetPriority">
        ⇅ Задать приоритет ресурса
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useGraphStore } from '../../stores/graphStore.js'
import { useUiStore }    from '../../stores/uiStore.js'
import { NODE_META, NODE_STATE_META, RESOURCE_META } from '../../types/index.js'
import MetricItem from './MetricItem.vue'

const props = defineProps({
  node: { type: Object, required: true },
})

const graphStore = useGraphStore()
const ui         = useUiStore()

const typeMeta  = computed(() => NODE_META[props.node.type]  || NODE_META.city)
const stateMeta = computed(() => NODE_STATE_META[props.node.state] || NODE_STATE_META.normal)
const typeColor = computed(() => typeMeta.value.color)

const hasProduction  = computed(() => Object.keys(props.node.production  || {}).length > 0)
const hasConsumption = computed(() => Object.keys(props.node.consumption || {}).length > 0)
const connectedEdges = computed(() => graphStore.connectedEdges(props.node.id))

const otherNodeName = (edge) => {
  const otherId = edge.source === props.node.id ? edge.target : edge.source
  return graphStore.nodeMap.get(otherId)?.name || otherId
}

const totalStorage   = computed(() => Object.values(props.node.storage || {}).reduce((a, b) => a + b, 0))
const storagePercent = computed(() => Math.round(totalStorage.value / props.node.storageCapacity * 100))
const storageColor   = computed(() => {
  if (storagePercent.value > 88) return 'linear-gradient(90deg,#ff3366,#ff8c00)'
  if (storagePercent.value > 65) return 'linear-gradient(90deg,#ffcc22,#ff8c00)'
  return 'linear-gradient(90deg,#00aa55,#00ffff)'
})
const stockPercent = (amt) => Math.min(100, Math.round(amt / props.node.storageCapacity * 100 * 5))

const profitGradient = computed(() => {
  const p = props.node.profitability
  if (p > 0.7)  return 'linear-gradient(90deg,#00aa55,#00ff88)'
  if (p > 0.45) return 'linear-gradient(90deg,#aa7700,#ffcc22)'
  return 'linear-gradient(90deg,#aa1133,#ff1155)'
})

const profitMargin = computed(() => {
  if (!props.node.income) return 0
  return Math.round((props.node.income - props.node.expenses) / props.node.income * 100)
})
const marginColor = computed(() =>
  profitMargin.value > 15 ? 'var(--c-green)'
  : profitMargin.value > 0 ? 'var(--c-orange)'
  : 'var(--c-red)'
)

const resourceColor = (res) => RESOURCE_META[res]?.color || '#4488ff'
const resourceIcon  = (res) => RESOURCE_META[res]?.icon  || '●'
const resLabel      = (res) => RESOURCE_META[res]?.label || res

const formatMoney  = (n) => n >= 1_000_000 ? `${(n/1_000_000).toFixed(2)}М` : n >= 1000 ? `${(n/1000).toFixed(1)}К` : String(Math.round(n))
const formatNumber = (n) => n >= 1000 ? `${(n/1000).toFixed(1)}К` : String(n)

const problems = computed(() => {
  const list = []
  if (props.node.state === 'deficit')    list.push({ text: 'Критический дефицит ресурсов', severity: 'danger' })
  if (props.node.state === 'overloaded') list.push({ text: 'Склад переполнен', severity: 'warn' })
  if (props.node.profitability < 0.35)   list.push({ text: 'Низкая прибыльность', severity: 'warn' })
  if (storagePercent.value > 90)         list.push({ text: 'Склад почти полон', severity: 'warn' })
  connectedEdges.value.filter(e => e.overloaded).forEach(e => {
    list.push({ text: `Маршрут к ${otherNodeName(e)} перегружен`, severity: 'warn' })
  })
  return list
})

const onIncreaseCapacity = () => {
  const node = graphStore.nodes.find(n => n.id === props.node.id)
  if (node) node.storageCapacity = Math.round(node.storageCapacity * 1.25)
}
const onOpenRoute   = () => {}
const onSetPriority = () => {}
</script>

<style scoped>
.node-panel {
  padding: 0 0 24px 0;
  display: flex;
  flex-direction: column;
}

.panel-header {
  padding: 16px 16px 14px;
  border-bottom: 1px solid rgba(0,255,255,0.08);
  position: relative;
  overflow: hidden;
}
/* accent gradient bar at top of header */
.panel-header::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 2px;
  background: linear-gradient(90deg, transparent, var(--accent, #00ffff), transparent);
  opacity: 0.8;
}

.node-type-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 8px;
  letter-spacing: 2px;
  font-weight: 700;
  padding: 3px 8px;
  border-radius: 2px;
  border: 1px solid;
  margin-bottom: 8px;
  text-transform: uppercase;
}
.node-name {
  font-size: 16px;
  font-weight: 900;
  color: #ddeeff;
  letter-spacing: 1px;
  margin: 0 0 10px 0;
  text-transform: uppercase;
}
.node-state-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.state-badge {
  font-size: 9px;
  letter-spacing: 1px;
  border: 1px solid;
  border-radius: 2px;
  padding: 2px 8px;
  text-transform: uppercase;
  font-weight: 700;
}
.node-level {
  font-size: 8px;
  letter-spacing: 2px;
  color: rgba(0,255,255,0.2);
  font-weight: 700;
}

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
.problems-title { color: rgba(255,100,0,0.5); }

.metric-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 5px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}
.bar-label {
  font-size: 9px;
  color: rgba(0,200,255,0.35);
  width: 80px;
  flex-shrink: 0;
  letter-spacing: 0.3px;
}
.bar-track {
  flex: 1;
  height: 4px;
  background: rgba(255,255,255,0.04);
  border-radius: 2px;
  overflow: visible;
  position: relative;
}
.bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.5s ease;
  position: relative;
  z-index: 1;
}
.bar-glow {
  position: absolute;
  top: -2px;
  left: 0;
  height: 8px;
  border-radius: 4px;
  filter: blur(4px);
  opacity: 0.5;
  transition: width 0.5s ease;
}
.bar-value {
  font-size: 10px;
  color: rgba(0,200,255,0.5);
  width: 32px;
  text-align: right;
  font-family: 'Courier New', monospace;
}

.resource-block { margin-bottom: 10px; }
.resource-block-label {
  font-size: 7px;
  letter-spacing: 1.5px;
  color: rgba(0,255,255,0.2);
  margin-bottom: 6px;
  text-transform: uppercase;
}
.resource-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 3px 0;
}
.res-icon { font-size: 12px; }
.res-name { font-size: 10px; color: rgba(0,200,255,0.45); flex: 1; }
.res-val {
  font-size: 10px;
  color: var(--c-green);
  text-shadow: var(--neon-green);
  font-family: 'Courier New', monospace;
  font-weight: 700;
}
.res-val.consume { color: var(--c-red); text-shadow: var(--neon-red); }

.stock-row {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 6px;
}
.stock-bar-track {
  flex: 1;
  height: 3px;
  background: rgba(255,255,255,0.04);
  border-radius: 2px;
  overflow: hidden;
}
.stock-bar-fill {
  height: 100%;
  border-radius: 2px;
  transition: width 0.4s ease;
  opacity: 0.75;
}
.stock-value {
  font-size: 9px;
  color: rgba(0,200,255,0.3);
  width: 28px;
  text-align: right;
  font-family: 'Courier New', monospace;
}

.connection-row {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 6px;
  border-radius: 3px;
  margin-bottom: 2px;
  cursor: pointer;
  border: 1px solid transparent;
  transition: all 0.12s;
}
.connection-row:hover {
  background: rgba(0,255,255,0.04);
  border-color: rgba(0,255,255,0.12);
}
.conn-dir { font-size: 12px; color: rgba(0,200,255,0.4); width: 14px; }
.conn-dir.outgoing { color: rgba(0,255,136,0.6); text-shadow: 0 0 8px rgba(0,255,136,0.4); }
.conn-name { font-size: 10px; color: rgba(0,200,255,0.5); flex: 1; }
.conn-load-bar {
  width: 48px;
  height: 3px;
  background: rgba(255,255,255,0.04);
  border-radius: 2px;
  overflow: hidden;
}
.conn-load-fill { height: 100%; border-radius: 2px; transition: width 0.4s; }
.conn-load-val { font-size: 9px; color: rgba(0,200,255,0.35); width: 28px; text-align: right; font-family: 'Courier New', monospace; }
.conn-load-val.warn { color: var(--c-orange); text-shadow: 0 0 6px rgba(255,140,0,0.5); }

.problem-row {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 10px;
  color: rgba(255,140,0,0.7);
  padding: 3px 0;
}
.problem-dot { width: 5px; height: 5px; border-radius: 50%; flex-shrink: 0; }
.problem-dot.danger { background: var(--c-red);    box-shadow: 0 0 6px var(--c-red); }
.problem-dot.warn   { background: var(--c-orange); box-shadow: 0 0 6px var(--c-orange); }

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
  border-color: rgba(0,255,255,0.35);
  color: rgba(0,255,255,0.9);
  background: rgba(0,255,255,0.06);
  box-shadow: 0 0 12px rgba(0,255,255,0.08), inset 0 0 8px rgba(0,255,255,0.03);
  text-shadow: 0 0 8px rgba(0,255,255,0.5);
}
.action-btn.primary {
  border-color: rgba(0,255,136,0.2);
  color: rgba(0,255,136,0.55);
}
.action-btn.primary:hover {
  border-color: rgba(0,255,136,0.5);
  background: rgba(0,255,136,0.06);
  box-shadow: 0 0 12px rgba(0,255,136,0.1);
  color: var(--c-green);
  text-shadow: var(--neon-green);
}
.action-btn:disabled { opacity: 0.2; cursor: not-allowed; }
</style>
