<script lang="ts">
  import { Canvas } from '@threlte/core'
  import { ACESFilmicToneMapping } from 'three'
  import Scene from './Scene.svelte'
  import type { StagePointer } from './setup'

  interface Props {
    chapter: string
    parallax: boolean
    reduceMotion: boolean
    compact: boolean
    hovered: string | null
    onhover: (id: string | null) => void
    onpick: (id: string) => void
  }

  let { chapter, parallax, reduceMotion, compact, hovered, onhover, onpick }: Props = $props()

  const pointer: StagePointer = { x: 0, y: 0 }
  let shell = $state<HTMLDivElement>()

  function move(event: PointerEvent) {
    if (!parallax || !shell) return
    const rect = shell.getBoundingClientRect()
    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
    pointer.y = ((event.clientY - rect.top) / rect.height) * 2 - 1
  }

  function leave() {
    pointer.x = 0
    pointer.y = 0
    onhover(null)
  }
</script>

<div
  class="shell"
  bind:this={shell}
  onpointermove={move}
  onpointerleave={leave}
  role="img"
  aria-label="Dunia 3D helloibe: wajah, sungai dan pohon, proyek, buku catatan, serta perkakas"
>
  <Canvas shadows={false} dpr={[1, 2]} toneMapping={ACESFilmicToneMapping}>
    <Scene {chapter} {pointer} {parallax} {reduceMotion} {compact} {hovered} {onhover} {onpick} />
  </Canvas>
</div>

<style>
  .shell {
    position: absolute;
    inset: 0;
    touch-action: pan-y;
  }
</style>
