<script lang="ts">
	import { landmarks } from '$lib/data/landmarks'

	let {
		currentId = null,
		onPick
	}: {
		currentId?: string | null
		onPick: (id: string) => void
	} = $props()

	let scroller = $state<HTMLElement | null>(null)

	$effect(() => {
		currentId
		scroller
			?.querySelector<HTMLElement>('[aria-current="true"]')
			?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' })
	})
</script>

<nav class="vv-dock" aria-label="Pindah landmark" bind:this={scroller}>
	{#each landmarks as item (item.id)}
		<button
			class="vv-dock-item"
			type="button"
			aria-current={currentId === item.id ? 'true' : undefined}
			onclick={() => onPick(item.id)}
		>
			<i style:background={item.accent}></i>
			<span>{item.name}</span>
		</button>
	{/each}
</nav>
