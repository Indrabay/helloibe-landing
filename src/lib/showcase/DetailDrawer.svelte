<script lang="ts">
	import type { Landmark } from '$lib/data/landmarks'
	import Mockup from './Mockup.svelte'

	let { landmark, onClose }: { landmark: Landmark; onClose: () => void } = $props()

	let closeBtn = $state<HTMLButtonElement | null>(null)
	let body = $state<HTMLElement | null>(null)

	$effect(() => {
		landmark.id
		body?.scrollTo({ top: 0 })
		closeBtn?.focus()
	})
</script>

<div class="vv-overlay">
	<button class="vv-scrim" type="button" tabindex="-1" aria-label="Tutup detail" onclick={onClose}></button>
	<div
		class="vv-drawer"
		id="valley-drawer"
		role="dialog"
		aria-modal="true"
		aria-labelledby="valley-drawer-title"
		tabindex="-1"
	>
		<div class="vv-handle" aria-hidden="true"></div>
		<div class="mb-3 flex items-start justify-between gap-3">
			<div class="min-w-0">
				<p class="vv-eyebrow">{landmark.place}</p>
				<h2 id="valley-drawer-title" class="vv-title mt-1">{landmark.name}</h2>
			</div>
			<button
				bind:this={closeBtn}
				class="vv-close shrink-0"
				type="button"
				onclick={onClose}
				aria-label="Tutup detail"
			>
				×
			</button>
		</div>
		<div class="vv-drawer-body flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto pr-1" bind:this={body}>
			<p class="vv-badge">{landmark.badge}</p>
			<p class="vv-copy">{landmark.description}</p>
			<div>
				<p class="vv-section-label mb-2">Pratinjau</p>
				<Mockup kind={landmark.kind} />
			</div>
			<div>
				<h3 class="vv-section-label mb-2">{landmark.featureLabel}</h3>
				<ul class="grid gap-2">
					{#each landmark.features as feature (feature)}
						<li class="vv-feature">{feature}</li>
					{/each}
				</ul>
			</div>
			<div>
				<h3 class="vv-section-label mb-2">{landmark.stackLabel}</h3>
				<ul class="vv-tags">
					{#each landmark.stack as tool (tool)}
						<li class="vv-tag">{tool}</li>
					{/each}
				</ul>
			</div>
			<div class="vv-actions pb-1">
				{#each landmark.actions as action (action.label)}
					<a
						class="vv-action"
						class:secondary={!action.primary}
						href={action.href}
						target={action.blank ? '_blank' : undefined}
						rel={action.blank ? 'noopener noreferrer' : undefined}
					>
						{action.label}
					</a>
				{/each}
			</div>
		</div>
	</div>
</div>
