<script lang="ts">
	import { landmarks, type Landmark } from '$lib/data/landmarks'

	let {
		currentId = null,
		onPick,
		onClose
	}: {
		currentId?: string | null
		onPick: (id: string) => void
		onClose: () => void
	} = $props()

	function pick(item: Landmark) {
		onPick(item.id)
	}
</script>

<div class="vv-overlay vv-front">
	<button class="vv-scrim" type="button" tabindex="-1" aria-label="Tutup daftar" onclick={onClose}></button>
	<div class="vv-list" role="dialog" aria-modal="true" aria-label="List view landmark">
		<div class="mb-3 flex items-start justify-between gap-3">
			<div>
				<p class="vv-eyebrow">Akses cepat</p>
				<h2 class="vv-title mt-1 text-2xl">List View</h2>
			</div>
			<button class="vv-close" type="button" onclick={onClose} aria-label="Tutup daftar">×</button>
		</div>
		<ul class="grid min-h-0 flex-1 gap-2 overflow-y-auto">
			{#each landmarks as item (item.id)}
				<li>
					<button
						class="vv-card"
						type="button"
						data-current={currentId === item.id}
						onclick={() => pick(item)}
					>
						<span class="vv-eyebrow">{item.place}</span>
						<span class="font-display text-lg font-bold">{item.name}</span>
						<span class="vv-badge mt-1">{item.badge}</span>
						<small>{item.blurb}</small>
					</button>
				</li>
			{/each}
		</ul>
	</div>
</div>
