<script lang="ts">
	import { onMount } from 'svelte'
	import Logo from '$lib/components/Logo.svelte'
	import LoginBackground from '$lib/login-bg/LoginBackground.svelte'
	import Drawer from '$lib/planet/Drawer.svelte'
	import { stopById, type StopId } from '$lib/planet/data'
	import '$lib/styles/planet.css'

	const order: StopId[] = ['homa', 'sedia', 'undangan', 'blog', 'studio']

	type VillagePlace = { id: string; name: string; summary: string }

	let activeId = $state<StopId | null>(null)
	let village = $state<VillagePlace | null>(null)
	let lastNav = 0

	const drawer = $derived(activeId ? stopById(activeId) : null)

	function openStop(id: StopId) {
		village = null
		activeId = id
	}

	function openPlace(place: VillagePlace) {
		activeId = null
		village = place
	}

	function closeDrawer() {
		const id = activeId
		activeId = null
		if (!id) return
		queueMicrotask(() => {
			document.querySelector<HTMLButtonElement>(`[data-stop="${id}"]`)?.focus()
		})
	}

	function closePlace() {
		village = null
	}

	onMount(() => {
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && (activeId || village)) {
				event.preventDefault()
				if (activeId) closeDrawer()
				village = null
				return
			}
			const target = event.target as HTMLElement | null
			if (target?.closest('[data-planet-drawer]')) return
			const dir =
				event.key === 'ArrowLeft' || event.key === 'ArrowUp'
					? -1
					: event.key === 'ArrowRight' || event.key === 'ArrowDown'
						? 1
						: 0
			if (!dir) return
			event.preventDefault()
			const now = performance.now()
			if (event.repeat && now - lastNav < 420) return
			lastNav = now
			const current = activeId ? order.indexOf(activeId) : -1
			const next = order[(current + dir + order.length) % order.length]
			openStop(next)
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	})
</script>

<svelte:head>
	<title>helloibe Studio — Profile</title>
	<meta
		name="description"
		content="Ruang kerja helloibe: meja, kursi, dan papan nama untuk Homa, Sedia, Undangan Digital, serta Pondok Blog."
	/>
</svelte:head>

<div class="planet fixed inset-0 z-20 overflow-hidden" class:is-open={drawer !== null}>
	<LoginBackground onpick={openStop} onplace={openPlace} />

	<div class="planet-sr" aria-live="polite">
		{#if drawer}
			{drawer.name}. {drawer.status}
		{/if}
	</div>

	<a
		class="absolute top-4 left-4 z-10 flex items-center gap-2 rounded-full bg-white/80 px-2.5 py-1.5 no-underline shadow-md backdrop-blur-md"
		href="/"
		aria-label="helloibe"
	>
		<Logo size={32} />
		<span>
			<strong class="display block text-sm leading-none text-[#1c3330]">helloibe</strong>
			<small class="text-xs text-[#3d6d8c]">Studio</small>
		</span>
	</a>

	<div
		class="planet-dots absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2"
		role="group"
		aria-label="Papan di ruang kerja"
	>
		{#each order as id (id)}
			{@const stop = stopById(id)}
			{#if stop}
				<button
					type="button"
					data-stop={id}
					aria-label={stop.name}
					aria-current={activeId === id ? 'true' : undefined}
					class="h-2.5 rounded-full border border-sky-700/20 shadow-[0_1px_4px_rgb(20_60_90/0.35)] transition-all {activeId ===
					id
						? 'w-7 bg-white'
						: 'w-2.5 bg-white/90'}"
					onclick={() => openStop(id)}
				></button>
			{/if}
		{/each}
	</div>

	{#if drawer}
		<Drawer place={drawer} onClose={closeDrawer} />
	{/if}
	{#if village}
		<button class="fixed inset-0 z-30 cursor-default bg-sky-950/20" aria-label="Tutup detail" onclick={closePlace}></button>
		<aside
			class="fixed z-40 flex flex-col border border-white/70 bg-[rgb(255_252_246/0.95)] text-[#1c3330] shadow-[0_18px_50px_rgb(20_50_30/0.18)] backdrop-blur-xl max-md:inset-x-0 max-md:bottom-0 max-md:rounded-t-[1.7rem] md:inset-y-3 md:right-3 md:w-[min(100%-1.5rem,380px)] md:rounded-[1.7rem]"
			aria-labelledby="desa-place-title"
		>
			<div class="flex items-start justify-between gap-3 px-5 pt-5 pb-2">
				<div>
					<p class="m-0 text-xs font-bold tracking-wide text-[#a56b32] uppercase">Pinggir desa</p>
					<h2 id="desa-place-title" class="m-0 mt-0.5 text-[1.45rem] leading-tight font-bold">{village.name}</h2>
				</div>
				<button
					class="rounded-full bg-white px-3 py-1 text-sm font-bold text-[#1c3330] shadow"
					type="button"
					onclick={closePlace}>Tutup</button>
				>
			</div>
			<p class="m-0 px-5 pb-6 text-[0.95rem] leading-relaxed">{village.summary}</p>
		</aside>
	{/if}
</div>

<style>
	.planet {
		background: #16556c;
	}
</style>
