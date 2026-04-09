<template>
  <div class="graph-scene" ref="containerRef">
    <!-- CSS2D label layer (injected by Three CSS2DRenderer) -->
    <div ref="labelLayerRef" class="label-layer" />
    <!-- Interaction hint -->
    <div class="orbit-hint" :class="{ hidden: hintHidden }">
      <span>ЛКМ — вращение · Прокрутка — масштаб · ПКМ — перемещение</span>
    </div>
    <!-- Zoom controls -->
    <div class="zoom-controls">
      <button class="zoom-btn" @click="zoomIn"  title="Zoom in">+</button>
      <button class="zoom-btn" @click="zoomOut" title="Zoom out">−</button>
      <button class="zoom-btn" @click="resetCamera" title="Reset camera">⌂</button>
    </div>
  </div>
</template>

<script setup>
import {
  ref, onMounted, onUnmounted, watch,
} from 'vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { CSS2DRenderer, CSS2DObject } from 'three/examples/jsm/renderers/CSS2DRenderer.js'

import { useGraphStore } from '../../stores/graphStore.js'
import { useUiStore }    from '../../stores/uiStore.js'
import { useGameStore }  from '../../stores/gameStore.js'
import { NODE_META, NODE_STATE_META, RESOURCE_META } from '../../types/index.js'

// ─────────────────────────────────────────────────────────────────────────────
const containerRef  = ref(null)
const labelLayerRef = ref(null)
const hintHidden    = ref(false)

const graphStore = useGraphStore()
const uiStore    = useUiStore()
const gameStore  = useGameStore()

// ── Three.js singletons ──────────────────────────────────────────────────────
let renderer     = null
let cssRenderer  = null
let scene        = null
let camera       = null
let controls     = null
let animFrameId  = null

// ── Object maps ──────────────────────────────────────────────────────────────
const nodeMeshMap     = new Map()  // nodeId → THREE.Mesh (body)
const nodeGlowMap     = new Map()  // nodeId → THREE.Mesh (glow ring)
const edgeLineMap     = new Map()  // edgeId → THREE.Line (base line)
const edgeFlowMap     = new Map()  // edgeId → { particles: THREE.Mesh[], t: number[] }
const labelObjectMap  = new Map()  // nodeId → CSS2DObject

// ── Raycasting ───────────────────────────────────────────────────────────────
const raycaster  = new THREE.Raycaster()
const mouse      = new THREE.Vector2()
let allNodeMeshes = []   // flat array for raycasting

// ── Helpers ───────────────────────────────────────────────────────────────────
const hexToThree = (hex) => new THREE.Color(hex)

const nodeColor = (type) => NODE_META[type]?.color  || '#4488ff'
const stateColor = (state) => NODE_STATE_META[state]?.color || '#4488ff'
const resColor  = (res)  => RESOURCE_META[res]?.color || '#4488ff'

/** Map node world position */
const nodePos = (node) => new THREE.Vector3(node.x, node.y, node.z || 0)

/** Base radius by type + level */
const nodeRadius = (node) => {
  const base = { city: 16, factory: 12, mine: 10, farm: 10, warehouse: 11, port: 13, market: 12 }
  return (base[node.type] || 10) + node.level * 1.2
}

// ─────────────────────────────────────────────────────────────────────────────
//  SCENE BUILD
// ─────────────────────────────────────────────────────────────────────────────

function buildScene() {
  const container = containerRef.value
  const W = container.clientWidth
  const H = container.clientHeight

  // ── Renderer ───────────────────────────────────────────────────────────────
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.setSize(W, H)
  renderer.setClearColor(0x020508, 1)
  renderer.shadowMap.enabled = false
  container.appendChild(renderer.domElement)

  // ── CSS2D renderer for labels ──────────────────────────────────────────────
  cssRenderer = new CSS2DRenderer({ element: labelLayerRef.value })
  cssRenderer.setSize(W, H)

  // ── Scene ─────────────────────────────────────────────────────────────────
  scene = new THREE.Scene()
  scene.fog = new THREE.FogExp2(0x020508, 0.0008)

  // ── Camera ────────────────────────────────────────────────────────────────
  camera = new THREE.PerspectiveCamera(55, W / H, 1, 4000)
  camera.position.set(0, 0, 750)

  // ── Controls ─────────────────────────────────────────────────────────────
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping    = true
  controls.dampingFactor    = 0.06
  controls.rotateSpeed      = 0.55
  controls.zoomSpeed        = 0.9
  controls.panSpeed         = 0.6
  controls.minDistance      = 80
  controls.maxDistance      = 2200
  controls.target.set(0, 0, 0)
  controls.update()

  // ── Lighting ──────────────────────────────────────────────────────────────
  const ambient = new THREE.AmbientLight(0x0a1828, 3.5)
  scene.add(ambient)

  const dirLight = new THREE.DirectionalLight(0x3388cc, 2.0)
  dirLight.position.set(200, 400, 300)
  scene.add(dirLight)

  const rimLight = new THREE.DirectionalLight(0x00d4ff, 0.8)
  rimLight.position.set(-300, -200, -400)
  scene.add(rimLight)

  const pointGlow = new THREE.PointLight(0x00aaff, 1.2, 600)
  pointGlow.position.set(0, 0, 0)
  scene.add(pointGlow)

  // ── Graph objects ─────────────────────────────────────────────────────────
  buildNodes()
  buildEdges()

  // ── Grid plane (depth reference) ──────────────────────────────────────────
  buildGridPlane()

  // ── Events ────────────────────────────────────────────────────────────────
  renderer.domElement.addEventListener('click',     onCanvasClick)
  renderer.domElement.addEventListener('mousemove', onCanvasMouseMove)
  window.addEventListener('resize', onResize)

  // Hide hint after 4 s
  setTimeout(() => { hintHidden.value = true }, 4000)
}

// ─────────────────────────────────────────────────────────────────────────────
//  NODES
// ─────────────────────────────────────────────────────────────────────────────

function buildNodes() {
  graphStore.nodes.forEach(node => {
    createNodeMesh(node)
  })
  allNodeMeshes = [...nodeMeshMap.values()]
}

function createNodeMesh(node) {
  const r     = nodeRadius(node)
  const color = hexToThree(nodeColor(node.type))
  const pos   = nodePos(node)

  // ── Body sphere ────────────────────────────────────────────────────────────
  const geo = new THREE.SphereGeometry(r, 24, 18)
  const mat = new THREE.MeshPhongMaterial({
    color,
    emissive: color.clone().multiplyScalar(0.35),
    shininess: 120,
    specular: new THREE.Color(0x88ccff),
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.position.copy(pos)
  mesh.userData = { nodeId: node.id, type: 'node' }
  scene.add(mesh)
  nodeMeshMap.set(node.id, mesh)

  // ── Glow ring (torus around equator) ──────────────────────────────────────
  const ringGeo = new THREE.TorusGeometry(r + 4, 1.2, 8, 48)
  const ringMat = new THREE.MeshBasicMaterial({
    color: hexToThree(stateColor(node.state)),
    transparent: true,
    opacity: node.state === 'normal' ? 0.18 : 0.7,
  })
  const ring = new THREE.Mesh(ringGeo, ringMat)
  ring.position.copy(pos)
  ring.rotation.x = Math.PI / 2
  scene.add(ring)
  nodeGlowMap.set(node.id, ring)

  // ── Level pips (small spheres above the node) ─────────────────────────────
  for (let i = 0; i < node.level; i++) {
    const pipGeo = new THREE.SphereGeometry(1.6, 8, 8)
    const pipMat = new THREE.MeshBasicMaterial({ color })
    const pip    = new THREE.Mesh(pipGeo, pipMat)
    const angle  = (i / node.level) * Math.PI * 2
    pip.position.set(
      pos.x + Math.cos(angle) * (r + 7),
      pos.y + r + 8,
      pos.z + Math.sin(angle) * (r + 7)
    )
    scene.add(pip)
  }

  // ── CSS2D label ────────────────────────────────────────────────────────────
  const div = document.createElement('div')
  div.className = 'node-label'
  div.innerHTML = `<span class="label-icon">${NODE_META[node.type]?.icon || '●'}</span><span class="label-name">${node.name}</span>`
  const labelObj = new CSS2DObject(div)
  labelObj.position.set(pos.x, pos.y - r - 14, pos.z)
  scene.add(labelObj)
  labelObjectMap.set(node.id, labelObj)
}

// ─────────────────────────────────────────────────────────────────────────────
//  EDGES
// ─────────────────────────────────────────────────────────────────────────────

function buildEdges() {
  graphStore.edges.forEach(edge => {
    createEdgeLine(edge)
  })

}

function createEdgeLine(edge) {
  const srcNode = graphStore.nodeMap.get(edge.source)
  const tgtNode = graphStore.nodeMap.get(edge.target)
  if (!srcNode || !tgtNode) return

  const src = nodePos(srcNode)
  const tgt = nodePos(tgtNode)

  // ── Base tube (thin cylinder along the edge) ───────────────────────────────
  const dir    = new THREE.Vector3().subVectors(tgt, src)
  const len    = dir.length()
  const mid    = new THREE.Vector3().addVectors(src, tgt).multiplyScalar(0.5)

  const loadRatio = edge.load / edge.capacity
  const color     = edge.overloaded
    ? new THREE.Color(0xff8c00)
    : hexToThree(resColor(edge.resources[0]))

  const tubeGeo = new THREE.CylinderGeometry(
    0.5 + loadRatio * 1.5,   // top radius
    0.5 + loadRatio * 1.5,   // bottom radius
    len,
    6, 1
  )
  const tubeMat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
  })
  const tube = new THREE.Mesh(tubeGeo, tubeMat)
  tube.position.copy(mid)
  tube.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    dir.clone().normalize()
  )
  tube.userData = { edgeId: edge.id, type: 'edge' }
  scene.add(tube)
  edgeLineMap.set(edge.id, tube)

  // ── Outer glow line ────────────────────────────────────────────────────────
  const points  = [src, tgt]
  const lineGeo = new THREE.BufferGeometry().setFromPoints(points)
  const lineMat = new THREE.LineBasicMaterial({
    color,
    transparent: true,
    opacity: 0.3,
    linewidth: 1,  // WebGL limitation: always 1 on most platforms
  })
  const line = new THREE.Line(lineGeo, lineMat)
  scene.add(line)

  // ── Flow particles ────────────────────────────────────────────────────────
  const particleCount = 3 + Math.round(loadRatio * 4)
  const particles = []
  const ts        = []

  for (let i = 0; i < particleCount; i++) {
    const pGeo = new THREE.SphereGeometry(1.4, 6, 6)
    const pMat = new THREE.MeshBasicMaterial({
      color: color.clone().lerp(new THREE.Color(0xffffff), 0.4),
      transparent: true,
      opacity: 0.85,
    })
    const pMesh = new THREE.Mesh(pGeo, pMat)
    const t0 = i / particleCount
    pMesh.position.lerpVectors(src, tgt, t0)
    scene.add(pMesh)
    particles.push(pMesh)
    ts.push(t0)
  }
  edgeFlowMap.set(edge.id, { particles, ts, src, tgt })
}

// ─────────────────────────────────────────────────────────────────────────────
//  BACKGROUND GRID
// ─────────────────────────────────────────────────────────────────────────────

function buildGridPlane() {
  // XY-plane grid at z = -210 (deepest layer reference)
  const gridHelper = new THREE.GridHelper(1200, 28, 0x00ffff, 0x003344)
  gridHelper.rotation.x = Math.PI / 2
  gridHelper.position.z = -230
  gridHelper.material.transparent = true
  gridHelper.material.opacity = 0.18
  scene.add(gridHelper)

  // Horizon XZ grid at y = -340
  const floorGrid = new THREE.GridHelper(1400, 20, 0xff00ff, 0x220033)
  floorGrid.position.y = -360
  floorGrid.material.transparent = true
  floorGrid.material.opacity = 0.12
  scene.add(floorGrid)
}

// ─────────────────────────────────────────────────────────────────────────────
//  ANIMATION LOOP
// ─────────────────────────────────────────────────────────────────────────────

// eslint-disable-next-line no-new
const clock = { startTime: performance.now(), getDelta: null, getElapsedTime: null }
clock.getDelta = (() => {
  let last = clock.startTime
  return () => { const now = performance.now(); const d = (now - last) / 1000; last = now; return d }
})()
clock.getElapsedTime = () => (performance.now() - clock.startTime) / 1000

function animate() {
  animFrameId = requestAnimationFrame(animate)
  const delta = clock.getDelta()
  const elapsed = clock.getElapsedTime()

  controls.update()

  if (gameStore.isPlaying) {
    animateFlowParticles(delta, elapsed)
  }

  syncHighlights()
  syncNodeStates()

  renderer.render(scene, camera)
  cssRenderer.render(scene, camera)
}

// ── Flow particle animation ────────────────────────────────────────────────
function animateFlowParticles(delta, elapsed) {
  const speedMult = { playing: 1, fast: 2.5, ultra: 7 }[gameStore.speed] || 1

  edgeFlowMap.forEach((data, edgeId) => {
    const edge = graphStore.edges.find(e => e.id === edgeId)
    if (!edge || edge.disabled) {
      data.particles.forEach(p => { p.visible = false })
      return
    }
    data.particles.forEach(p => { p.visible = true })

    const loadRatio = edge.load / edge.capacity
    const baseSpeed = 0.12 + loadRatio * 0.25

    for (let i = 0; i < data.particles.length; i++) {
      data.ts[i] = (data.ts[i] + delta * baseSpeed * speedMult) % 1
      data.particles[i].position.lerpVectors(data.src, data.tgt, data.ts[i])

      // Pulse opacity
      const pulse = 0.5 + 0.5 * Math.sin(elapsed * 4 + i * 1.2)
      data.particles[i].material.opacity = 0.5 + pulse * 0.4
    }
  })
}

// ─────────────────────────────────────────────────────────────────────────────
//  SELECTION / HIGHLIGHT SYNC
// ─────────────────────────────────────────────────────────────────────────────

let lastSelectedNode = null
let lastSelectedEdge = null
let lastHoveredNode  = null

function syncHighlights() {
  const selNode  = uiStore.selectedNodeId
  const selEdge  = uiStore.selectedEdgeId
  const hovNode  = uiStore.hoveredNodeId
  const neighbors = selNode ? graphStore.neighborIds(selNode) : new Set()

  if (selNode !== lastSelectedNode || selEdge !== lastSelectedEdge || hovNode !== lastHoveredNode) {
    lastSelectedNode = selNode
    lastSelectedEdge = selEdge
    lastHoveredNode  = hovNode

    // Reset all node appearances
    nodeMeshMap.forEach((mesh, nodeId) => {
      const node = graphStore.nodeMap.get(nodeId)
      if (!node) return

      const baseColor = hexToThree(nodeColor(node.type))
      mesh.material.color.copy(baseColor)
      mesh.material.emissive.copy(baseColor.clone().multiplyScalar(0.3))
      mesh.material.opacity   = 1
      mesh.material.transparent = false

      if (nodeId === selNode) {
        mesh.material.emissive.copy(baseColor.clone().multiplyScalar(0.7))
        mesh.scale.setScalar(1.18)
      } else if (nodeId === hovNode) {
        mesh.material.emissive.copy(hexToThree('#ffffff').multiplyScalar(0.25))
        mesh.scale.setScalar(1.12)
      } else if (selNode && !neighbors.has(nodeId)) {
        mesh.material.transparent = true
        mesh.material.opacity = 0.25
        mesh.scale.setScalar(1.0)
      } else {
        mesh.scale.setScalar(1.0)
      }

      // Label visibility
      const labelObj = labelObjectMap.get(nodeId)
      if (labelObj) {
        const el = labelObj.element
        if (nodeId === selNode || nodeId === hovNode || !selNode) {
          el.style.opacity = '1'
        } else if (neighbors.has(nodeId)) {
          el.style.opacity = '0.7'
        } else {
          el.style.opacity = '0.2'
        }
      }
    })

    // Reset all edge appearances
    edgeLineMap.forEach((tube, edgeId) => {
      const edge = graphStore.edges.find(e => e.id === edgeId)
      if (!edge) return

      const color = edge.overloaded
        ? new THREE.Color(0xff8c00)
        : hexToThree(resColor(edge.resources[0]))

      tube.material.color.copy(color)
      tube.material.transparent = true

      const isConnected = selNode && (edge.source === selNode || edge.target === selNode)
      const isSelected  = edgeId === selEdge

      if (isSelected) {
        tube.material.opacity = 1.0
        tube.material.color.lerp(new THREE.Color(0x00d4ff), 0.7)
      } else if (isConnected) {
        tube.material.opacity = 0.85
      } else if (selNode) {
        tube.material.opacity = 0.08
      } else {
        tube.material.opacity = 0.55
      }
    })
  }
}

function syncNodeStates() {
  // Animate glow rings
  const t = clock.getElapsedTime()
  nodeGlowMap.forEach((ring, nodeId) => {
    const node = graphStore.nodeMap.get(nodeId)
    if (!node) return
    const sc = node.state === 'normal' ? 0.18 : 0.5 + 0.3 * Math.sin(t * 2.5 + nodeId.length)
    ring.material.opacity  = sc
    ring.material.color.set(hexToThree(stateColor(node.state)))
    ring.rotation.z = t * 0.3
  })
}

// ─────────────────────────────────────────────────────────────────────────────
//  INTERACTION
// ─────────────────────────────────────────────────────────────────────────────

function getIntersects(event, objects) {
  const el    = renderer.domElement
  const rect  = el.getBoundingClientRect()
  mouse.x =  ((event.clientX - rect.left) / rect.width)  * 2 - 1
  mouse.y = -((event.clientY - rect.top)  / rect.height) * 2 + 1
  raycaster.setFromCamera(mouse, camera)
  return raycaster.intersectObjects(objects, false)
}

function onCanvasClick(event) {
  // Nodes first
  const nodeHits = getIntersects(event, allNodeMeshes)
  if (nodeHits.length) {
    const nodeId = nodeHits[0].object.userData.nodeId
    uiStore.selectNode(nodeId)
    return
  }
  // Then edges
  const edgeHits = getIntersects(event, [...edgeLineMap.values()])
  if (edgeHits.length) {
    const edgeId = edgeHits[0].object.userData.edgeId
    if (edgeId) { uiStore.selectEdge(edgeId); return }
  }
  uiStore.clearSelection()
}

function onCanvasMouseMove(event) {
  const hits = getIntersects(event, allNodeMeshes)
  if (hits.length) {
    uiStore.hoveredNodeId = hits[0].object.userData.nodeId
    renderer.domElement.style.cursor = 'pointer'
  } else {
    uiStore.hoveredNodeId = null
    renderer.domElement.style.cursor = 'default'
  }
}

// ─────────────────────────────────────────────────────────────────────────────
//  CAMERA CONTROLS
// ─────────────────────────────────────────────────────────────────────────────

function zoomIn()  { camera.position.multiplyScalar(0.82); controls.update() }
function zoomOut() { camera.position.multiplyScalar(1.22); controls.update() }
function resetCamera() {
  camera.position.set(0, 0, 750)
  controls.target.set(0, 0, 0)
  controls.update()
}

// ─────────────────────────────────────────────────────────────────────────────
//  RESIZE
// ─────────────────────────────────────────────────────────────────────────────

function onResize() {
  if (!containerRef.value) return
  const W = containerRef.value.clientWidth
  const H = containerRef.value.clientHeight
  camera.aspect = W / H
  camera.updateProjectionMatrix()
  renderer.setSize(W, H)
  cssRenderer.setSize(W, H)
}

// ─────────────────────────────────────────────────────────────────────────────
//  REACTIVE STORE WATCHERS (filter / viewMode changes)
// ─────────────────────────────────────────────────────────────────────────────

watch(() => uiStore.routeFilter, () => {
  const filter = uiStore.routeFilter
  edgeLineMap.forEach((tube, edgeId) => {
    const edge = graphStore.edges.find(e => e.id === edgeId)
    if (!edge) return
    const visible = filter === 'all'         ? true
      : filter === 'profitable' ? edge.profitability > 0.65
      : filter === 'overloaded' ? edge.overloaded
      : edge.resources.includes(filter)
    tube.visible = visible
    const flowData = edgeFlowMap.get(edgeId)
    if (flowData) flowData.particles.forEach(p => { p.visible = visible })
  })
})

// ─────────────────────────────────────────────────────────────────────────────
//  LIFECYCLE
// ─────────────────────────────────────────────────────────────────────────────

onMounted(() => {
  buildScene()
  animate()
})

onUnmounted(() => {
  if (animFrameId) cancelAnimationFrame(animFrameId)
  renderer?.domElement.removeEventListener('click',     onCanvasClick)
  renderer?.domElement.removeEventListener('mousemove', onCanvasMouseMove)
  window.removeEventListener('resize', onResize)
  controls?.dispose()
  renderer?.dispose()
})
</script>

<style scoped>
.graph-scene {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #020508;
}

.label-layer {
  position: absolute;
  top: 0; left: 0;
  pointer-events: none;
}

.orbit-hint {
  position: absolute;
  bottom: 68px;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(0, 5, 12, 0.85);
  border: 1px solid rgba(0, 255, 255, 0.2);
  box-shadow: 0 0 16px rgba(0, 255, 255, 0.1), inset 0 0 10px rgba(0, 255, 255, 0.03);
  color: rgba(0, 255, 255, 0.55);
  font-size: 9px;
  letter-spacing: 1.5px;
  text-transform: uppercase;
  padding: 5px 16px;
  border-radius: 2px;
  pointer-events: none;
  transition: opacity 0.8s ease;
  backdrop-filter: blur(4px);
  font-family: 'Exo 2', system-ui, sans-serif;
}
.orbit-hint.hidden { opacity: 0; }

.zoom-controls {
  position: absolute;
  bottom: 20px;
  right: 20px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  z-index: 10;
}

.zoom-btn {
  width: 32px;
  height: 32px;
  background: rgba(2, 8, 18, 0.92);
  border: 1px solid rgba(0, 255, 255, 0.2);
  color: rgba(0, 200, 255, 0.5);
  font-size: 15px;
  border-radius: 2px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
  font-family: system-ui, sans-serif;
  backdrop-filter: blur(6px);
}
.zoom-btn:hover {
  border-color: #00ffff;
  color: #00ffff;
  background: rgba(0, 255, 255, 0.07);
  box-shadow: 0 0 10px rgba(0, 255, 255, 0.2), inset 0 0 6px rgba(0, 255, 255, 0.04);
  text-shadow: 0 0 8px #00ffff;
}
</style>

<!-- Global: node label styles injected into CSS2DRenderer layer -->
<style>
@import url('https://fonts.googleapis.com/css2?family=Exo+2:wght@500;700&display=swap');

.node-label {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  pointer-events: none;
  user-select: none;
  transition: opacity 0.2s;
}
.label-icon {
  font-size: 13px;
  line-height: 1;
  filter: drop-shadow(0 0 6px rgba(0,255,255,0.6));
}
.label-name {
  font-size: 9px;
  color: rgba(0, 220, 255, 0.85);
  font-family: 'Exo 2', 'Inter', system-ui, sans-serif;
  letter-spacing: 1px;
  font-weight: 700;
  text-transform: uppercase;
  text-shadow:
    0 0 6px rgba(0, 255, 255, 0.7),
    0 0 14px rgba(0, 200, 255, 0.4),
    0 2px 4px rgba(0, 0, 0, 0.98);
  white-space: nowrap;
}
</style>
