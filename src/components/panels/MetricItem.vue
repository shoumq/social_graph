<template>
  <div class="metric-item">
    <span class="metric-label">{{ label }}</span>
    <span class="metric-value" :style="{ color: color || 'var(--c-text)', textShadow: color ? glowFor(color) : 'none' }">{{ value }}</span>
  </div>
</template>

<script setup>
defineProps({
  label: { type: String, required: true },
  value: { type: String, required: true },
  color: { type: String, default: null },
})

function glowFor(color) {
  if (color.includes('green')) return 'var(--neon-green)'
  if (color.includes('red'))   return 'var(--neon-red)'
  if (color.includes('orange'))return 'var(--neon-orange)'
  if (color.includes('cyan'))  return 'var(--neon-cyan)'
  return 'none'
}
</script>

<style scoped>
.metric-item {
  background: rgba(0,255,255,0.02);
  border: 1px solid rgba(0,255,255,0.08);
  border-radius: 3px;
  padding: 7px 9px;
  display: flex;
  flex-direction: column;
  gap: 3px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.metric-item:hover {
  border-color: rgba(0,255,255,0.2);
  box-shadow: 0 0 10px rgba(0,255,255,0.06);
}
.metric-label {
  font-size: 7px;
  letter-spacing: 1.5px;
  color: rgba(0,255,255,0.25);
  font-weight: 700;
  text-transform: uppercase;
}
.metric-value {
  font-size: 13px;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  letter-spacing: 1px;
}
</style>
