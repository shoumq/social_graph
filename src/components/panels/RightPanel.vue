<template>
  <aside class="right-panel">
    <!-- Empty state -->
    <div v-if="!ui.selectionType" class="empty-state">
      <div class="empty-icon">⬡</div>
      <p>Выберите узел или маршрут<br>для просмотра деталей</p>
      <div class="hint-list">
        <span>Нажмите на узел</span>
        <span>Нажмите на маршрут</span>
        <span>Прокрутка — масштаб</span>
        <span>Перетащите — навигация</span>
      </div>
    </div>

    <!-- Node panel -->
    <div v-else-if="ui.selectionType === 'node' && selectedNode" class="panel-content">
      <NodePanel :node="selectedNode" />
    </div>

    <!-- Edge panel -->
    <div v-else-if="ui.selectionType === 'edge' && selectedEdge" class="panel-content">
      <EdgePanel :edge="selectedEdge" />
    </div>
  </aside>
</template>

<script setup>
import { computed } from 'vue'
import { useUiStore }    from '../../stores/uiStore.js'
import { useGraphStore } from '../../stores/graphStore.js'
import NodePanel from './NodePanel.vue'
import EdgePanel from './EdgePanel.vue'

const ui         = useUiStore()
const graphStore = useGraphStore()

const selectedNode = computed(() =>
  ui.selectedNodeId ? graphStore.nodeMap.get(ui.selectedNodeId) : null
)
const selectedEdge = computed(() =>
  ui.selectedEdgeId ? graphStore.edges.find(e => e.id === ui.selectedEdgeId) : null
)
</script>

<style scoped>
.right-panel {
  width: 300px;
  min-width: 300px;
  background: linear-gradient(180deg, #030c18 0%, #020810 100%);
  border-left: 1px solid rgba(0,255,255,0.12);
  box-shadow: -4px 0 30px rgba(0,255,255,0.04);
  display: flex;
  flex-direction: column;
  overflow: hidden;
  flex-shrink: 0;
  position: relative;
}

/* Left neon accent line */
.right-panel::before {
  content: '';
  position: absolute;
  top: 0; left: 0; bottom: 0;
  width: 1px;
  background: linear-gradient(180deg, transparent, #00ffff, #ff00ff, #00ffff, transparent);
  opacity: 0.3;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  gap: 16px;
  padding: 24px;
  text-align: center;
}
.empty-icon {
  font-size: 44px;
  color: rgba(0,255,255,0.12);
  text-shadow: 0 0 30px rgba(0,255,255,0.2);
  animation: float 4s ease-in-out infinite;
}
@keyframes float {
  0%, 100% { transform: translateY(0); }
  50%       { transform: translateY(-8px); }
}
.empty-state p {
  font-size: 11px;
  line-height: 1.8;
  color: rgba(0,200,255,0.25);
  letter-spacing: 0.5px;
}
.hint-list {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-top: 8px;
}
.hint-list span {
  font-size: 9px;
  letter-spacing: 1px;
  color: rgba(0,255,255,0.18);
  border: 1px solid rgba(0,255,255,0.08);
  padding: 4px 12px;
  border-radius: 2px;
  text-transform: uppercase;
}

.panel-content {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}
.panel-content::-webkit-scrollbar { width: 2px; }
.panel-content::-webkit-scrollbar-track { background: transparent; }
.panel-content::-webkit-scrollbar-thumb { background: rgba(0,255,255,0.2); border-radius: 1px; }
</style>
