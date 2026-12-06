<script lang="ts">
  import { T } from '@threlte/core'
  import './setup'

  interface Props {
    size: [number, number, number]
    color: string
    radius?: number
    position?: [number, number, number]
    rotation?: [number, number, number]
    roughness?: number
  }

  let {
    size,
    color,
    radius = 0.06,
    position = [0, 0, 0],
    rotation = [0, 0, 0],
    roughness = 0.58
  }: Props = $props()

  const safeRadius = $derived(
    Math.max(
      0.004,
      Math.min(radius, size[0] / 2 - 0.004, size[1] / 2 - 0.004, size[2] / 2 - 0.004)
    )
  )
</script>

<T.Mesh {position} {rotation}>
  <T.RoundedBoxGeometry args={[size[0], size[1], size[2], 4, safeRadius]} />
  <T.MeshStandardMaterial {color} {roughness} metalness={0} />
</T.Mesh>
