<template>
  <div class="game-view">
    <TopBar />
    <div class="game-main">
      <div class="graph-container">
        <GraphScene />
      </div>
      <RightPanel />
    </div>
    <BottomControls />
  </div>
</template>

<script setup>
import { onMounted, onUnmounted } from 'vue'
import { useGameStore }  from '../stores/gameStore.js'
import { useGraphStore } from '../stores/graphStore.js'
import TopBar        from '../components/topbar/TopBar.vue'
import GraphScene    from '../components/graph/GraphScene.vue'
import RightPanel    from '../components/panels/RightPanel.vue'
import BottomControls from '../components/controls/BottomControls.vue'

const game  = useGameStore()
const graph = useGraphStore()

let intervalId = null
let ticks      = 0

function tick() {
  if (!game.isPlaying) return
  const multiplier = { playing: 1, fast: 3, ultra: 10 }[game.speed] || 1
  for (let i = 0; i < multiplier; i++) {
    game.simulationTick()
    ticks++
    // Update graph every 5 base ticks
    if (ticks % 5 === 0) graph.simulationTick()
  }
}

onMounted(() => {
  intervalId = setInterval(tick, 250)
})
onUnmounted(() => {
  if (intervalId) clearInterval(intervalId)
})
</script>

<style scoped>
.game-view {
  width: 100vw;
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #060a14;
  overflow: hidden;
  font-family: 'Inter', system-ui, -apple-system, sans-serif;
}

.game-main {
  flex: 1;
  display: flex;
  overflow: hidden;
  min-height: 0;
}

.graph-container {
  flex: 1;
  overflow: hidden;
  min-width: 0;
}
</style>
