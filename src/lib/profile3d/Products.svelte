<script lang="ts">
  import { T, useTask } from '@threlte/core'
  import type { Group } from 'three'
  import Hitbox from './Hitbox.svelte'
  import SoftBox from './SoftBox.svelte'
  import { palette } from './setup'

  interface Props {
    hovered: string | null
    openCard: boolean
    reduceMotion: boolean
    onhover: (id: string | null) => void
    onpick: (id: string) => void
  }

  let { hovered, openCard, reduceMotion, onhover, onpick }: Props = $props()

  let house = $state.raw<Group>()
  let card = $state.raw<Group>()
  let stall = $state.raw<Group>()
  let hinge = $state.raw<Group>()
  const live = { hovered: null as string | null, open: false, reduce: false }

  $effect(() => {
    live.hovered = hovered
    live.open = openCard
    live.reduce = reduceMotion
  })

  function settle(group: Group | undefined, id: string, phase: number, delta: number) {
    if (!group) return
    const time = performance.now() / 1000
    const bob = live.reduce ? 0 : Math.sin(time * 1.2 + phase) * 0.03
    const lift = live.hovered === id ? 0.14 : 0
    const k = 1 - Math.exp(-7 * delta)
    group.position.y += (bob + lift - group.position.y) * k
  }

  useTask((delta) => {
    settle(house, 'homa', 0.2, delta)
    settle(card, 'undangan', 1.4, delta)
    settle(stall, 'sedia', 2.3, delta)
    if (!hinge) return
    const target = live.open || live.hovered === 'undangan' ? -0.78 : -0.34
    const k = 1 - Math.exp(-6 * delta)
    hinge.rotation.y += (target - hinge.rotation.y) * k
  })
</script>

<T.Group position={[3.45, 0, 0.1]}>
  <T.Mesh rotation.x={-Math.PI / 2} position.y={0.02}>
    <T.CircleGeometry args={[1.7, 40]} />
    <T.MeshStandardMaterial color={palette.path} roughness={1} />
  </T.Mesh>

  <T.Group
    oncreate={(ref) => {
      house = ref
      ref.position.set(-0.95, 0, 0.05)
    }}
  >
    <SoftBox size={[0.72, 0.58, 0.66]} position={[0, 0.29, 0]} color={palette.cream} radius={0.08} />
    <T.Mesh position={[0, 0.68, 0]} rotation.y={Math.PI / 4}>
      <T.ConeGeometry args={[0.52, 0.36, 4]} />
      <T.MeshStandardMaterial color={palette.coral} roughness={0.55} />
    </T.Mesh>
    <SoftBox size={[0.18, 0.28, 0.05]} position={[-0.08, 0.16, 0.34]} color={palette.mintDeep} radius={0.03} />
    <T.Mesh position={[0.14, 0.38, 0.34]}>
      <T.CircleGeometry args={[0.07, 18]} />
      <T.MeshStandardMaterial color={palette.yolk} roughness={0.4} />
    </T.Mesh>
    <Hitbox
      size={[0.9, 1.05, 0.85]}
      position={[0, 0.48, 0]}
      onenter={() => onhover('homa')}
      onleave={() => onhover(null)}
      onpick={() => onpick('homa')}
    />
  </T.Group>

  <T.Group
    oncreate={(ref) => {
      card = ref
      ref.position.set(0.05, 0, 0.12)
    }}
  >
    <T.Group position={[-0.16, 0.42, 0]} rotation.y={0.4}>
      <SoftBox size={[0.42, 0.78, 0.04]} color={palette.paper} radius={0.016} />
      <SoftBox size={[0.22, 0.025, 0.012]} position={[0, 0.12, 0.028]} color="#ecd9c2" radius={0.006} />
      <SoftBox size={[0.22, 0.025, 0.012]} position={[0, 0, 0.028]} color="#ecd9c2" radius={0.006} />
      <SoftBox size={[0.14, 0.025, 0.012]} position={[-0.04, -0.12, 0.028]} color="#ecd9c2" radius={0.006} />
    </T.Group>
    <T.Group
      oncreate={(ref) => {
        hinge = ref
        ref.position.set(0.18, 0.42, 0.02)
        ref.rotation.y = -0.34
      }}
    >
      <SoftBox size={[0.46, 0.78, 0.045]} color={palette.blush} radius={0.016} />
      <T.Mesh position={[0.06, -0.02, 0.035]} rotation.x={Math.PI / 2}>
        <T.CylinderGeometry args={[0.07, 0.07, 0.02, 20]} />
        <T.MeshStandardMaterial color={palette.coralDeep} roughness={0.4} />
      </T.Mesh>
    </T.Group>
    <Hitbox
      size={[0.95, 0.95, 0.7]}
      position={[0.02, 0.42, 0]}
      onenter={() => onhover('undangan')}
      onleave={() => onhover(null)}
      onpick={() => onpick('undangan')}
    />
  </T.Group>

  <T.Group
    oncreate={(ref) => {
      stall = ref
      ref.position.set(1.05, 0, 0)
    }}
  >
    <SoftBox size={[0.9, 0.42, 0.5]} position={[0, 0.21, 0]} color={palette.wood} radius={0.05} />
    <SoftBox size={[0.98, 0.06, 0.56]} position={[0, 0.44, 0]} color={palette.cream} radius={0.02} />
    <T.Mesh position={[-0.34, 0.68, -0.16]}>
      <T.CylinderGeometry args={[0.025, 0.025, 0.46, 10]} />
      <T.MeshStandardMaterial color={palette.woodDeep} roughness={0.6} />
    </T.Mesh>
    <T.Mesh position={[0.34, 0.68, -0.16]}>
      <T.CylinderGeometry args={[0.025, 0.025, 0.46, 10]} />
      <T.MeshStandardMaterial color={palette.woodDeep} roughness={0.6} />
    </T.Mesh>
    <SoftBox size={[1.12, 0.07, 0.7]} position={[0, 0.92, -0.04]} color={palette.mint} radius={0.03} />
    <SoftBox size={[1.12, 0.08, 0.1]} position={[0, 0.9, 0.26]} color={palette.coral} radius={0.02} />
    <T.Mesh position={[-0.18, 0.58, 0.08]}>
      <T.CylinderGeometry args={[0.07, 0.065, 0.22, 16]} />
      <T.MeshStandardMaterial color="#f7fbfa" transparent opacity={0.55} roughness={0.15} />
    </T.Mesh>
    <SoftBox size={[0.14, 0.12, 0.12]} position={[0.16, 0.54, 0.08]} color={palette.coral} radius={0.02} />
    <SoftBox size={[0.12, 0.18, 0.12]} position={[0.32, 0.56, 0.04]} color={palette.yolk} radius={0.02} />
    <Hitbox
      size={[1.2, 1.15, 0.85]}
      position={[0, 0.55, 0]}
      onenter={() => onhover('sedia')}
      onleave={() => onhover(null)}
      onpick={() => onpick('sedia')}
    />
  </T.Group>
</T.Group>
