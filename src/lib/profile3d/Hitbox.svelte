<script lang="ts">
  import { T } from '@threlte/core'
  import type { IntersectionEvent } from '@threlte/extras'

  interface Props {
    size: [number, number, number]
    position?: [number, number, number]
    onenter: () => void
    onleave: () => void
    onpick: () => void
  }

  let { size, position = [0, 0.6, 0], onenter, onleave, onpick }: Props = $props()
</script>

<T.Mesh
  {position}
  onclick={(event: IntersectionEvent<MouseEvent>) => {
    event.stopPropagation()
    onpick()
  }}
  onpointerenter={(event: IntersectionEvent<PointerEvent>) => {
    event.stopPropagation()
    onenter()
  }}
  onpointerleave={(event: IntersectionEvent<PointerEvent>) => {
    event.stopPropagation()
    onleave()
  }}
>
  <T.BoxGeometry args={size} />
  <T.MeshBasicMaterial transparent opacity={0} depthWrite={false} />
</T.Mesh>
