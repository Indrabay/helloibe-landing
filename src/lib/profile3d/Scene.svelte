<script lang="ts">
  import { T, useTask, useThrelte } from '@threlte/core'
  import { interactivity } from '@threlte/extras'
  import { Color, Fog, PerspectiveCamera } from 'three'
import Journal from './Journal.svelte'
import Mascot from './Mascot.svelte'
import Products from './Products.svelte'
  import StackRing from './StackRing.svelte'
  import World from './World.svelte'
  import { palette, shots, type StagePointer } from './setup'

  interface Props {
    chapter: string
    pointer: StagePointer
    parallax: boolean
    reduceMotion: boolean
    compact: boolean
    hovered: string | null
    onhover: (id: string | null) => void
    onpick: (id: string) => void
  }

  let {
    chapter,
    pointer,
    parallax,
    reduceMotion,
    compact,
    hovered,
    onhover,
    onpick
  }: Props = $props()

  interactivity()

  const { scene, renderer } = useThrelte()
  scene.background = new Color(palette.sky)
  scene.fog = new Fog(palette.sky, 10, 20)
  renderer.toneMappingExposure = 1.16

  let rig = $state.raw<PerspectiveCamera>()
  const live = { chapter: 'halo', parallax: true, reduce: false, compact: false }

  $effect(() => {
    live.chapter = chapter
    live.parallax = parallax
    live.reduce = reduceMotion
    live.compact = compact
  })

  useTask((delta) => {
    if (!rig) return
    const sample = shots[live.chapter] ?? shots.halo
    const sway = live.parallax ? pointer.x : 0
    const lift = live.parallax ? pointer.y : 0
    const extraZ = live.compact ? 0.85 : 0
    const extraY = live.compact ? 0.28 : 0
    const k = live.reduce ? 1 : 1 - Math.exp(-3.4 * delta)
    rig.position.x += (sample.pos[0] + sway * 0.22 - rig.position.x) * k
    rig.position.y += (sample.pos[1] + extraY - lift * 0.1 - rig.position.y) * k
    rig.position.z += (sample.pos[2] + extraZ - rig.position.z) * k
    rig.lookAt(sample.look[0] + sway * 0.08, sample.look[1] + extraY * 0.4, sample.look[2])
  })
</script>

<T.PerspectiveCamera
  makeDefault
  fov={34}
  near={0.1}
  far={40}
  oncreate={(cam) => {
    rig = cam
    const start = shots.halo
    cam.position.set(start.pos[0], start.pos[1], start.pos[2])
    cam.lookAt(start.look[0], start.look[1], start.look[2])
  }}
/>

<T.AmbientLight intensity={0.74} color="#fff6ee" />
<T.HemisphereLight args={['#fff8f2', '#d5e4c4', 0.62]} />
<T.DirectionalLight intensity={2.35} color="#fffaf4" position={[4.5, 7, 4]} />
<T.DirectionalLight intensity={0.7} color="#ffd8cc" position={[-4, 3, 2]} />

<World />
<Journal />
<Mascot {reduceMotion} />
<Products
  {hovered}
  {reduceMotion}
  openCard={chapter === 'proyek'}
  {onhover}
  {onpick}
/>
<StackRing {reduceMotion} />
