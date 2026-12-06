<script lang="ts">
  import { T, useTask, useThrelte } from '@threlte/core'
  import type { Group } from 'three'
  import { palette } from './setup'

  interface Props {
    reduceMotion: boolean
  }

  let { reduceMotion }: Props = $props()

  let pivot = $state.raw<Group>()
  const live = { reduce: false }
  const { camera } = useThrelte()

  $effect(() => {
    live.reduce = reduceMotion
  })

  useTask((delta) => {
    if (!pivot) return
    const cam = camera.current
    const dx = cam.position.x - pivot.position.x
    const dz = cam.position.z - pivot.position.z
    const targetYaw = Math.atan2(dx, dz)
    let turn = targetYaw - pivot.rotation.y
    while (turn > Math.PI) turn -= Math.PI * 2
    while (turn < -Math.PI) turn += Math.PI * 2
    const follow = 1 - Math.exp(-6 * delta)
    pivot.rotation.y += turn * follow

    const bob = live.reduce ? 0 : Math.sin(performance.now() / 1000 * 1.15) * 0.035
    pivot.position.y += (bob - pivot.position.y) * follow
  })
</script>

<T.Group
  oncreate={(ref) => {
    pivot = ref
  }}
>
  <T.Mesh rotation.x={-Math.PI / 2} position.y={0.02}>
    <T.CircleGeometry args={[0.42, 32]} />
    <T.MeshBasicMaterial color={palette.shadow} transparent opacity={0.28} depthWrite={false} />
  </T.Mesh>
  <T.Mesh position.y={0.52}>
    <T.SphereGeometry args={[0.46, 40, 40]} />
    <T.MeshStandardMaterial color={palette.badge} roughness={0.62} />
  </T.Mesh>
  <T.Mesh position={[-0.13, 0.6, 0.4]}>
    <T.SphereGeometry args={[0.055, 16, 16]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[0.13, 0.6, 0.4]}>
    <T.SphereGeometry args={[0.055, 16, 16]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[0.03, 0.5, 0.46]}>
    <T.SphereGeometry args={[0.028, 12, 12]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[-0.15, 0.4, 0.44]}>
    <T.SphereGeometry args={[0.026, 10, 10]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[-0.08, 0.34, 0.46]}>
    <T.SphereGeometry args={[0.026, 10, 10]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[0, 0.31, 0.47]}>
    <T.SphereGeometry args={[0.026, 10, 10]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[0.08, 0.34, 0.46]}>
    <T.SphereGeometry args={[0.026, 10, 10]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
  <T.Mesh position={[0.15, 0.4, 0.44]}>
    <T.SphereGeometry args={[0.026, 10, 10]} />
    <T.MeshBasicMaterial color={palette.paper} />
  </T.Mesh>
</T.Group>
