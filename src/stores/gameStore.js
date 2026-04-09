import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useGameStore = defineStore('game', () => {
  const money = ref(842600)
  const totalIncome = ref(48200)
  const totalExpenses = ref(31400)
  const population = ref(48000)
  const tick = ref(0)

  /** @type {import('vue').Ref<'paused'|'playing'|'fast'|'ultra'>} */
  const speed = ref('playing')

  const speedOptions = [
    { key: 'paused', label: 'Пауза', multiplier: 0,   icon: '⏸' },
    { key: 'playing', label: '1×',   multiplier: 1,   icon: '▶' },
    { key: 'fast',    label: '3×',   multiplier: 3,   icon: '⏩' },
    { key: 'ultra',   label: '10×',  multiplier: 10,  icon: '⏭' },
  ]

  const isPlaying = computed(() => speed.value !== 'paused')
  const netProfit = computed(() => totalIncome.value - totalExpenses.value)
  const profitMargin = computed(() => totalIncome.value > 0 ? netProfit.value / totalIncome.value : 0)

  /** @param {'paused'|'playing'|'fast'|'ultra'} s */
  function setSpeed(s) { speed.value = s }

  function togglePause() {
    speed.value = speed.value === 'paused' ? 'playing' : 'paused'
  }

  function simulationTick() {
    tick.value++
    const profitDelta = netProfit.value * (0.0003 + (Math.random() - 0.5) * 0.0001)
    money.value = Math.round(money.value + profitDelta)
    totalIncome.value = Math.round(totalIncome.value * (1 + (Math.random() - 0.49) * 0.005))
    totalExpenses.value = Math.round(totalExpenses.value * (1 + (Math.random() - 0.51) * 0.005))
    population.value = Math.round(population.value * (1 + (Math.random() - 0.497) * 0.001))
  }

  return {
    money, totalIncome, totalExpenses, population, tick,
    speed, speedOptions, isPlaying, netProfit, profitMargin,
    setSpeed, togglePause, simulationTick,
  }
})
