<template>
  <header class="top-bar">
    <div class="top-bar__brand">
      <span class="brand-icon">⬡</span>
      <span class="brand-name">ЭКО<span class="brand-accent">ГРАФ</span></span>
    </div>

    <div class="top-bar__stats">
      <StatWidget icon="◈" label="КАЗНА"     :value="formatMoney(game.money)"        :trend="game.netProfit > 0 ? 'up' : 'down'" />
      <div class="stat-divider"/>
      <StatWidget icon="↑" label="ДОХОД"     :value="formatMoney(game.totalIncome)"  color="var(--c-green)" />
      <StatWidget icon="↓" label="РАСХОДЫ"   :value="formatMoney(game.totalExpenses)" color="var(--c-red)" />
      <div class="stat-divider"/>
      <StatWidget icon="◉" label="ПРИБЫЛЬ"
        :value="(game.netProfit > 0 ? '+' : '') + formatMoney(game.netProfit)"
        :color="game.netProfit > 0 ? 'var(--c-green)' : 'var(--c-red)'"
      />
      <div class="stat-divider"/>
      <StatWidget icon="▲" label="УЗЛЫ"      :value="String(graphStore.nodes.length)" />
      <StatWidget icon="─" label="МАРШРУТЫ"  :value="String(graphStore.edges.length)" />
      <div class="stat-divider"/>
      <StatWidget icon="♟" label="НАСЕЛЕНИЕ" :value="formatNumber(game.population)" />
    </div>

    <div class="top-bar__right">
      <div class="tick-counter">
        <span class="tick-label">ТИК</span>
        <span class="tick-value">{{ String(game.tick).padStart(6, '0') }}</span>
      </div>
    </div>
  </header>
</template>

<script setup>
import { useGameStore }  from '../../stores/gameStore.js'
import { useGraphStore } from '../../stores/graphStore.js'
import StatWidget from './StatWidget.vue'

const game       = useGameStore()
const graphStore = useGraphStore()

const formatMoney  = (n) => n >= 1_000_000 ? `${(n/1_000_000).toFixed(2)}М` : n >= 1000 ? `${(n/1000).toFixed(1)}К` : String(Math.round(n))
const formatNumber = (n) => n >= 1_000_000 ? `${(n/1_000_000).toFixed(1)}М` : n >= 1000 ? `${(n/1000).toFixed(1)}К` : String(n)
</script>

<style scoped>
.top-bar {
  height: 50px;
  background: linear-gradient(180deg, #030c18 0%, #020810 100%);
  border-bottom: 1px solid rgba(0, 255, 255, 0.2);
  box-shadow: 0 2px 20px rgba(0, 255, 255, 0.06), inset 0 -1px 0 rgba(0,255,255,0.08);
  display: flex;
  align-items: center;
  padding: 0 16px;
  gap: 12px;
  flex-shrink: 0;
  position: relative;
  z-index: 10;
}

/* top neon line */
.top-bar::before {
  content: '';
  position: absolute;
  top: 0; left: 0; right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent, #00ffff, #ff00ff, #00ffff, transparent);
  opacity: 0.6;
}

.top-bar__brand {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 140px;
}
.brand-icon {
  color: #00ffff;
  font-size: 22px;
  text-shadow: var(--neon-cyan);
  animation: pulse-icon 3s ease-in-out infinite;
}
@keyframes pulse-icon {
  0%, 100% { text-shadow: var(--neon-cyan); }
  50%       { text-shadow: 0 0 8px #00ffff, 0 0 24px #00ccff, 0 0 50px #006688; }
}
.brand-name {
  font-size: 15px;
  font-weight: 900;
  letter-spacing: 4px;
  color: #88ccff;
  text-transform: uppercase;
  text-shadow: 0 0 10px rgba(0,200,255,0.4);
}
.brand-accent {
  color: #00ffff;
  text-shadow: var(--neon-cyan);
}

.top-bar__stats {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: 1;
}
.stat-divider {
  width: 1px;
  height: 24px;
  background: linear-gradient(180deg, transparent, rgba(0,255,255,0.25), transparent);
  margin: 0 6px;
}

.top-bar__right {
  min-width: 110px;
  display: flex;
  justify-content: flex-end;
}

.tick-counter {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}
.tick-label {
  font-size: 7px;
  letter-spacing: 2px;
  color: rgba(0,255,255,0.35);
  font-weight: 700;
  text-transform: uppercase;
}
.tick-value {
  font-size: 12px;
  color: rgba(0,200,255,0.6);
  font-family: 'Courier New', monospace;
  letter-spacing: 2px;
  text-shadow: 0 0 8px rgba(0,200,255,0.4);
}
</style>
