<template>
  <div class="stat-widget">
    <span class="stat-icon" :style="{ color: color || 'var(--c-cyan)', textShadow: glowFor(color) }">{{ icon }}</span>
    <div class="stat-body">
      <span class="stat-label">{{ label }}</span>
      <span class="stat-value" :style="{ color: color || 'var(--c-text)', textShadow: glowFor(color) }">{{ value }}</span>
    </div>
    <span v-if="trend" class="stat-trend" :class="trend">{{ trend === 'up' ? '▲' : '▼' }}</span>
  </div>
</template>

<script setup>
defineProps({
  icon:  { type: String, required: true },
  label: { type: String, required: true },
  value: { type: String, required: true },
  color: { type: String, default: null },
  trend: { type: String, default: null },
})

function glowFor(color) {
  if (!color) return 'none'
  if (color.includes('green') || color === 'var(--c-green)') return 'var(--neon-green)'
  if (color.includes('red')   || color === 'var(--c-red)')   return 'var(--neon-red)'
  if (color.includes('orange')|| color === 'var(--c-orange)') return 'var(--neon-orange)'
  return 'none'
}
</script>

<style scoped>
.stat-widget {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 8px;
}
.stat-icon {
  font-size: 11px;
  opacity: 0.9;
}
.stat-body {
  display: flex;
  flex-direction: column;
  gap: 1px;
}
.stat-label {
  font-size: 7px;
  letter-spacing: 1.5px;
  color: rgba(0,255,255,0.3);
  font-weight: 700;
  text-transform: uppercase;
}
.stat-value {
  font-size: 13px;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}
.stat-trend {
  font-size: 9px;
}
.stat-trend.up   { color: var(--c-green);  text-shadow: var(--neon-green); }
.stat-trend.down { color: var(--c-red);    text-shadow: var(--neon-red); }
</style>
