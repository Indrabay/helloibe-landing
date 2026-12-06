import { extend } from '@threlte/core'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

extend({ RoundedBoxGeometry })

export const palette = {
  sky: '#f6f1e6',
  grass: '#d7e6c6',
  path: '#f3e6cf',
  river: '#8fd0c4',
  riverDeep: '#6eb8ae',
  trunk: '#c4a574',
  leaf: '#7dbe86',
  leafDeep: '#5eaa72',
  cream: '#f7f1e6',
  blush: '#f6cfc4',
  badge: '#f0b5a3',
  paper: '#fbf7f1',
  coral: '#e48978',
  coralDeep: '#d56a5c',
  wood: '#e6c48a',
  woodDeep: '#d7b074',
  mint: '#8fd0c2',
  mintDeep: '#2f8f7c',
  yolk: '#f3d56a',
  shadow: '#c9b89a'
} as const

export type Vec3 = [number, number, number]

export type CameraKey = {
  t: number
  pos: Vec3
  look: Vec3
}

export type Shot = {
  pos: Vec3
  look: Vec3
}

export const shots: Record<string, Shot> = {
  halo: { pos: [0.04, 1.02, 2.45], look: [0, 0.54, 0] },
  tentang: { pos: [-1.5, 2.05, 3.5], look: [-3.3, 0.7, -2.3] },
  hobi: { pos: [-2.15, 1.28, 0.15], look: [-3.4, 0.48, -2.15] },
  proyek: { pos: [2.35, 1.55, 3.35], look: [3.55, 0.42, 0.15] },
  blog: { pos: [2.18, 0.82, 5.58], look: [2.2, 0.12, 4.35] },
  stack: { pos: [0.05, 1.85, 5.1], look: [0, 1.95, 0] },
  kontak: { pos: [0.08, 1.04, 2.65], look: [0, 0.54, 0] }
}

export const cameraKeys: CameraKey[] = [
  { t: 0, pos: [0.04, 1.02, 2.45], look: [0, 0.54, 0] },
  { t: 0.1, pos: [0.04, 1.02, 2.45], look: [0, 0.54, 0] },
  { t: 0.2, pos: [-1.5, 2.05, 3.5], look: [-3.3, 0.7, -2.3] },
  { t: 0.32, pos: [-1.5, 2.05, 3.5], look: [-3.3, 0.7, -2.3] },
  { t: 0.4, pos: [-2.15, 1.28, 0.15], look: [-3.4, 0.48, -2.15] },
  { t: 0.5, pos: [-2.15, 1.28, 0.15], look: [-3.4, 0.48, -2.15] },
  { t: 0.58, pos: [2.35, 1.55, 3.35], look: [3.55, 0.42, 0.15] },
  { t: 0.7, pos: [2.35, 1.55, 3.35], look: [3.55, 0.42, 0.15] },
  { t: 0.78, pos: [0.05, 1.85, 5.1], look: [0, 1.95, 0] },
  { t: 0.88, pos: [0.05, 1.85, 5.1], look: [0, 1.95, 0] },
  { t: 0.94, pos: [0.08, 1.04, 2.65], look: [0, 0.54, 0] },
  { t: 1, pos: [0.08, 1.04, 2.65], look: [0, 0.54, 0] }
]

export function sampleCamera(t: number): { pos: Vec3; look: Vec3 } {
  const clamped = Math.min(1, Math.max(0, t))
  let index = 0
  while (index < cameraKeys.length - 2 && clamped > cameraKeys[index + 1].t) index += 1
  const from = cameraKeys[index]
  const to = cameraKeys[index + 1]
  const span = to.t - from.t || 1
  const amount = (clamped - from.t) / span
  const smooth = amount * amount * (3 - 2 * amount)
  const mix = (a: Vec3, b: Vec3): Vec3 => [
    a[0] + (b[0] - a[0]) * smooth,
    a[1] + (b[1] - a[1]) * smooth,
    a[2] + (b[2] - a[2]) * smooth
  ]
  return { pos: mix(from.pos, to.pos), look: mix(from.look, to.look) }
}

export type StagePointer = { x: number; y: number }
