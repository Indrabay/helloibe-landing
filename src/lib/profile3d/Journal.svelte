<script lang="ts">
  import { T } from '@threlte/core'
  import SoftBox from './SoftBox.svelte'
  import { palette } from './setup'
</script>

<T.Group position={[2.2, 0, 4.35]} rotation.y={-0.15}>
  <T.Mesh rotation.x={-Math.PI / 2} position.y={0.015}>
    <T.CircleGeometry args={[0.72, 28]} />
    <T.MeshStandardMaterial color={palette.path} roughness={1} />
  </T.Mesh>

  <SoftBox size={[0.8, 0.05, 0.58]} position={[0, 0.05, 0]} color={palette.blush} radius={0.02} />
  <SoftBox size={[0.74, 0.02, 0.52]} position={[0.02, 0.084, 0]} color={palette.paper} radius={0.008} />

  <T.Group position={[-0.38, 0.09, 0]} rotation.z={0.62}>
    <SoftBox size={[0.76, 0.03, 0.56]} position={[-0.38, 0.02, 0]} color={palette.coral} radius={0.016} />
  </T.Group>

  <SoftBox size={[0.045, 0.012, 0.18]} position={[0.12, 0.1, 0.22]} color={palette.mint} radius={0.006} />
</T.Group>
