<script lang="ts">
  import { T } from '@threlte/core'
  import { palette } from './setup'

  const trees: { position: [number, number, number]; scale: number; color: string }[] = [
    { position: [-3.7, 0, -2.35], scale: 1.2, color: palette.leaf },
    { position: [-2.55, 0, -2.85], scale: 0.86, color: '#8fc99a' },
    { position: [-4.35, 0, -1.25], scale: 0.72, color: palette.leafDeep }
  ]

  const stones = [
    [-1.7, -0.7],
    [-2.1, -1.15],
    [-2.55, -1.6],
    [-3.0, -2.05]
  ]
</script>

<T.Mesh rotation.x={-Math.PI / 2} position.y={0}>
  <T.CircleGeometry args={[16, 72]} />
  <T.MeshStandardMaterial color={palette.grass} roughness={1} />
</T.Mesh>

<T.Mesh rotation.x={-Math.PI / 2} position={[0, 0.012, 0]}>
  <T.CircleGeometry args={[0.7, 32]} />
  <T.MeshStandardMaterial color={palette.path} roughness={0.95} />
</T.Mesh>

{#each stones as stone, index (index)}
  <T.Mesh rotation.x={-Math.PI / 2} position={[stone[0], 0.02, stone[1]]}>
    <T.CircleGeometry args={[0.16 - index * 0.012, 20]} />
    <T.MeshStandardMaterial color={palette.path} roughness={1} />
  </T.Mesh>
{/each}

<T.Mesh position={[-3.35, 0.04, -2.15]} rotation.y={0.4}>
  <T.BoxGeometry args={[0.7, 0.045, 2.6]} />
  <T.MeshStandardMaterial color={palette.river} roughness={0.22} metalness={0.04} />
</T.Mesh>
<T.Mesh position={[-3.28, 0.055, -2.15]} rotation.y={0.4}>
  <T.BoxGeometry args={[0.18, 0.02, 1.7]} />
  <T.MeshStandardMaterial color="#e7f7f3" roughness={0.15} />
</T.Mesh>

{#each trees as tree (tree.position[0])}
  <T.Group position={tree.position} scale={tree.scale}>
    <T.Mesh position.y={0.38}>
      <T.CylinderGeometry args={[0.07, 0.1, 0.76, 12]} />
      <T.MeshStandardMaterial color={palette.trunk} roughness={0.75} />
    </T.Mesh>
    <T.Mesh position.y={0.92}>
      <T.SphereGeometry args={[0.4, 22, 22]} />
      <T.MeshStandardMaterial color={tree.color} roughness={0.82} />
    </T.Mesh>
    <T.Mesh position={[0.16, 1.02, 0.08]}>
      <T.SphereGeometry args={[0.24, 18, 18]} />
      <T.MeshStandardMaterial color={tree.color} roughness={0.8} />
    </T.Mesh>
  </T.Group>
{/each}
