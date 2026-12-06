<script lang="ts">
	import Logo from '$lib/components/Logo.svelte'

	let {
		status,
		modLabel,
		scale,
		listOpen,
		onZoomIn,
		onZoomOut,
		onReset,
		onToggleList,
		onCommand,
		onBlog,
		onContact
	}: {
		status: string
		modLabel: string
		scale: number
		listOpen: boolean
		onZoomIn: () => void
		onZoomOut: () => void
		onReset: () => void
		onToggleList: () => void
		onCommand: () => void
		onBlog: () => void
		onContact: () => void
	} = $props()

	const percent = $derived(Math.round(scale * 100))
</script>

<header class="vv-hud">
	<div>
		<div class="vv-brand">
			<Logo size={36} />
			<div>
				<h1 class="vv-word">helloibe</h1>
				<p class="vv-sub">Valley</p>
			</div>
		</div>
		<p class="vv-status">
			<span class="vv-dot" aria-hidden="true"></span>
			{#key status}
				<span class="vv-status-text">{status}</span>
			{/key}
		</p>
	</div>

	<nav class="vv-nav" aria-label="Navigasi">
		<a class="vv-chip" href="/">Home</a>
		<button class="vv-chip" type="button" onclick={onBlog}>Blog</button>
		<button class="vv-chip" type="button" onclick={onContact}>Kontak</button>
		<button
			class="vv-chip"
			type="button"
			onclick={onCommand}
			aria-label="Buka command palette"
			aria-keyshortcuts="Control+K"
		>
			{modLabel} + K
		</button>
	</nav>
</header>

<div class="vv-controls">
	<div class="vv-zoom" role="group" aria-label="Zoom">
		<button class="vv-iconbtn" type="button" onclick={onZoomIn} aria-label="Perbesar" disabled={scale >= 1.59}>
			+
		</button>
		<div class="vv-zoomlabel">{percent}%</div>
		<button class="vv-iconbtn" type="button" onclick={onZoomOut} aria-label="Perkecil" disabled={scale <= 0.61}>
			−
		</button>
		<button class="vv-iconbtn" type="button" onclick={onReset} aria-label="Reset view">
			<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
				<circle cx="12" cy="12" r="3" fill="currentColor" />
				<path d="M12 3v3M12 18v3M3 12h3M18 12h3" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
			</svg>
		</button>
	</div>
	<button class="vv-listbtn" type="button" aria-pressed={listOpen} onclick={onToggleList}>
		List View
	</button>
</div>
