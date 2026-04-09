import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { MOCK_NODES, MOCK_EDGES } from '../data/mockGraph.js'

/**
 * @typedef {Object} GraphNode
 * @property {string} id
 * @property {string} type
 * @property {string} name
 * @property {number} x
 * @property {number} y
 * @property {number} level
 * @property {number} population
 * @property {number} workforce
 * @property {Object} production
 * @property {Object} consumption
 * @property {Object} storage
 * @property {number} storageCapacity
 * @property {number} profitability
 * @property {string} state
 * @property {number} income
 * @property {number} expenses
 */

/**
 * @typedef {Object} GraphEdge
 * @property {string} id
 * @property {string} source
 * @property {string} target
 * @property {number} capacity
 * @property {number} load
 * @property {string[]} resources
 * @property {number} profitability
 * @property {boolean} overloaded
 * @property {boolean} [disabled]
 */

export const useGraphStore = defineStore('graph', () => {
  /** @type {import('vue').Ref<GraphNode[]>} */
  const nodes = ref(MOCK_NODES.map(n => ({ ...n })))

  /** @type {import('vue').Ref<GraphEdge[]>} */
  const edges = ref(MOCK_EDGES.map(e => ({ ...e })))

  const nodeMap = computed(() => {
    /** @type {Map<string, GraphNode>} */
    const m = new Map()
    nodes.value.forEach(n => m.set(n.id, n))
    return m
  })

  /** @param {string} nodeId */
  const connectedEdges = (nodeId) =>
    edges.value.filter(e => e.source === nodeId || e.target === nodeId)

  /** @param {string} nodeId */
  const neighborIds = (nodeId) => {
    const set = new Set()
    connectedEdges(nodeId).forEach(e => {
      set.add(e.source === nodeId ? e.target : e.source)
    })
    return set
  }

  /** @param {string} nodeId */
  function upgradeNode(nodeId) {
    const node = nodes.value.find(n => n.id === nodeId)
    if (node) {
      node.level = Math.min(node.level + 1, 5)
      node.profitability = Math.min(node.profitability + 0.05, 1)
    }
  }

  /** @param {string} edgeId */
  function toggleEdgeDisabled(edgeId) {
    const edge = edges.value.find(e => e.id === edgeId)
    if (edge) edge.disabled = !edge.disabled
  }

  /** @param {string} edgeId */
  function reinforceRoute(edgeId) {
    const edge = edges.value.find(e => e.id === edgeId)
    if (edge) {
      edge.capacity = Math.round(edge.capacity * 1.2)
    }
  }

  // Simulation tick: mutate data slightly each tick
  function simulationTick() {
    nodes.value.forEach(node => {
      // Drift profitability ±2%
      const drift = (Math.random() - 0.5) * 0.04
      node.profitability = Math.max(0.05, Math.min(0.99, node.profitability + drift))

      // Update storage with production/consumption delta
      Object.entries(node.production || {}).forEach(([res, amt]) => {
        node.storage[res] = Math.min(
          node.storageCapacity * 0.3,
          (node.storage[res] || 0) + amt * 0.01
        )
      })
      Object.entries(node.consumption || {}).forEach(([res, amt]) => {
        node.storage[res] = Math.max(0, (node.storage[res] || 0) - amt * 0.008)
      })

      // Update state based on metrics
      const totalStorage = Object.values(node.storage).reduce((a, b) => a + b, 0)
      const storageRatio = totalStorage / node.storageCapacity
      if (node.profitability > 0.75 && storageRatio < 0.85) {
        node.state = 'growth'
      } else if (node.profitability < 0.4) {
        node.state = 'deficit'
      } else if (storageRatio > 0.88) {
        node.state = 'overloaded'
      } else if (node.profitability < 0.55 && storageRatio > 0.6) {
        node.state = 'stagnation'
      } else {
        node.state = 'normal'
      }

      // Income/expenses drift
      node.income = Math.round(node.income * (1 + (Math.random() - 0.48) * 0.02))
      node.expenses = Math.round(node.expenses * (1 + (Math.random() - 0.52) * 0.02))
    })

    edges.value.forEach(edge => {
      // Load fluctuation ±5%
      const loadDrift = (Math.random() - 0.5) * 0.1
      edge.load = Math.max(0, Math.min(edge.capacity, Math.round(edge.load * (1 + loadDrift))))
      edge.overloaded = edge.load > edge.capacity * 0.9
    })
  }

  return {
    nodes, edges, nodeMap,
    connectedEdges, neighborIds,
    upgradeNode, toggleEdgeDisabled, reinforceRoute,
    simulationTick,
  }
})
