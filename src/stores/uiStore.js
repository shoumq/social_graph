import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

/** @typedef {'all'|'profitable'|'overloaded'|'food'|'wood'|'iron'|'coal'|'goods'} RouteFilter */
/** @typedef {'default'|'profitability'|'deficit'} ViewMode */

export const useUiStore = defineStore('ui', () => {
  /** @type {import('vue').Ref<string|null>} */
  const selectedNodeId = ref(null)

  /** @type {import('vue').Ref<string|null>} */
  const selectedEdgeId = ref(null)

  /** @type {import('vue').Ref<string|null>} */
  const hoveredNodeId = ref(null)

  /** @type {import('vue').Ref<string|null>} */
  const hoveredEdgeId = ref(null)

  /** @type {import('vue').Ref<RouteFilter>} */
  const routeFilter = ref('all')

  /** @type {import('vue').Ref<ViewMode>} */
  const viewMode = ref('default')

  const routeFilters = [
    { key: 'all',        label: 'Все',         icon: '⬡' },
    { key: 'profitable', label: 'Прибыльные',  icon: '↑' },
    { key: 'overloaded', label: 'Перегруженные', icon: '⚠' },
    { key: 'food',       label: 'Еда',         icon: '🌾' },
    { key: 'wood',       label: 'Дерево',      icon: '🪵' },
    { key: 'iron',       label: 'Железо',      icon: '⚙' },
    { key: 'coal',       label: 'Уголь',       icon: '🔩' },
    { key: 'goods',      label: 'Товары',      icon: '📦' },
  ]

  const viewModes = [
    { key: 'default',       label: 'Обзор' },
    { key: 'profitability', label: 'Прибыль' },
    { key: 'deficit',       label: 'Дефицит' },
  ]

  const selectionType = computed(() => {
    if (selectedNodeId.value) return 'node'
    if (selectedEdgeId.value) return 'edge'
    return null
  })

  /** @param {string} id */
  function selectNode(id) {
    selectedNodeId.value = selectedNodeId.value === id ? null : id
    selectedEdgeId.value = null
  }

  /** @param {string} id */
  function selectEdge(id) {
    selectedEdgeId.value = selectedEdgeId.value === id ? null : id
    selectedNodeId.value = null
  }

  function clearSelection() {
    selectedNodeId.value = null
    selectedEdgeId.value = null
  }

  return {
    selectedNodeId, selectedEdgeId,
    hoveredNodeId, hoveredEdgeId,
    routeFilter, viewMode,
    routeFilters, viewModes,
    selectionType,
    selectNode, selectEdge, clearSelection,
  }
})
