// ─── Resource Types ───────────────────────────────────────────────────────────

export const RESOURCE_TYPES = /** @type {const} */ (['food', 'wood', 'iron', 'coal', 'goods'])

/** @typedef {'food'|'wood'|'iron'|'coal'|'goods'} ResourceType */

export const RESOURCE_META = {
  food:  { label: 'Еда',     color: '#44ee44', icon: '🌾' },
  wood:  { label: 'Дерево',  color: '#cc9944', icon: '🪵' },
  iron:  { label: 'Железо',  color: '#99bbcc', icon: '⚙️' },
  coal:  { label: 'Уголь',   color: '#7788bb', icon: '🔩' },
  goods: { label: 'Товары',  color: '#ffee22', icon: '📦' },
}

// ─── Node Types ───────────────────────────────────────────────────────────────

export const NODE_TYPES = /** @type {const} */ (['city','factory','mine','farm','warehouse','port','market'])

/** @typedef {'city'|'factory'|'mine'|'farm'|'warehouse'|'port'|'market'} NodeType */

export const NODE_META = {
  city:      { label: 'Город',   color: '#3d7fff', shape: 'hexagon', icon: '🏙' },
  factory:   { label: 'Завод',   color: '#ff8c00', shape: 'square',  icon: '🏭' },
  mine:      { label: 'Шахта',   color: '#8899aa', shape: 'diamond', icon: '⛏' },
  farm:      { label: 'Ферма',   color: '#44bb44', shape: 'circle',  icon: '🌾' },
  warehouse: { label: 'Склад',   color: '#9955ff', shape: 'square',  icon: '🏗' },
  port:      { label: 'Порт',    color: '#00ccdd', shape: 'hexagon', icon: '⚓' },
  market:    { label: 'Рынок',   color: '#ffcc22', shape: 'circle',  icon: '🏪' },
}

// ─── Node States ──────────────────────────────────────────────────────────────

/** @typedef {'growth'|'deficit'|'overloaded'|'stagnation'|'normal'} NodeState */

export const NODE_STATE_META = {
  growth:     { label: 'Рост',       color: '#00ff88', icon: '▲' },
  deficit:    { label: 'Дефицит',    color: '#ff3366', icon: '▼' },
  overloaded: { label: 'Перегрузка', color: '#ff8c00', icon: '⚠' },
  stagnation: { label: 'Стагнация',  color: '#8899aa', icon: '─' },
  normal:     { label: 'Норма',      color: '#4488ff', icon: '●' },
}
