<script lang="ts">
  import { T, useTask, useThrelte } from '@threlte/core'
  import { CanvasTexture, Mesh, SRGBColorSpace, type Group } from 'three'

  interface Props {
    reduceMotion: boolean
  }

  let { reduceMotion }: Props = $props()

  const labels = ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Svelte 5', 'Tailwind', 'Python', 'FastAPI']

  let textures = $state.raw<CanvasTexture[]>([])
  let ring = $state.raw<Group>()
  const planes: Mesh[] = []
  const live = { reduce: false }
  const { camera } = useThrelte()

  $effect(() => {
    live.reduce = reduceMotion
  })

  function roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    width: number,
    height: number,
    radius: number
  ) {
    ctx.beginPath()
    ctx.moveTo(x + radius, y)
    ctx.arcTo(x + width, y, x + width, y + height, radius)
    ctx.arcTo(x + width, y + height, x, y + height, radius)
    ctx.arcTo(x, y + height, x, y, radius)
    ctx.arcTo(x, y, x + width, y, radius)
    ctx.closePath()
  }

  function makeLabel(text: string, background: string, foreground: string) {
    const canvas = document.createElement('canvas')
    canvas.width = 512
    canvas.height = 200
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas 2D tidak tersedia')
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = background
    roundRect(ctx, 12, 28, 488, 144, 72)
    ctx.fill()
    let size = 68
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = foreground
    ctx.font = `600 ${size}px Nunito, sans-serif`
    while (ctx.measureText(text).width > 430 && size > 36) {
      size -= 2
      ctx.font = `600 ${size}px Nunito, sans-serif`
    }
    ctx.fillText(text, 256, 102)
    const texture = new CanvasTexture(canvas)
    texture.colorSpace = SRGBColorSpace
    texture.needsUpdate = true
    return texture
  }

  $effect(() => {
    let cancelled = false
    let created: CanvasTexture[] = []
    const paint = () => {
      if (cancelled) return
      planes.length = 0
      created = labels.map((label, index) =>
        makeLabel(
          label,
          index % 2 === 0 ? '#e7f6f1' : '#fde8e2',
          index % 2 === 0 ? '#1d6b5c' : '#9a4036'
        )
      )
      textures = created
    }
    const ready = document.fonts?.load ? document.fonts.load('600 64px Nunito') : Promise.resolve()
    void ready.then(paint)
    return () => {
      cancelled = true
      for (const texture of created) texture.dispose()
    }
  })

  useTask((delta) => {
    if (ring && !live.reduce) ring.rotation.y += delta * 0.32
    const cam = camera.current
    for (const plane of planes) plane.lookAt(cam.position)
  })
</script>

{#if textures.length === labels.length}
  <T.Group
    oncreate={(ref) => {
      ring = ref
    }}
  >
    {#each labels as label, index (label)}
      <T.Mesh
        position={[
          Math.cos((index / labels.length) * Math.PI * 2) * 1.7,
          2.05 + Math.sin(index * 1.3) * 0.12,
          Math.sin((index / labels.length) * Math.PI * 2) * 1.7
        ]}
        oncreate={(ref) => {
          planes.push(ref)
        }}
      >
        <T.PlaneGeometry args={[1.2, 0.48]} />
        <T.MeshBasicMaterial map={textures[index]} transparent alphaTest={0.45} />
      </T.Mesh>
    {/each}
  </T.Group>
{/if}
