<script lang="ts">
	import { onMount } from 'svelte'
	import Logo from '$lib/components/Logo.svelte'
	import { compass, stopById, stops, type StopId } from './data'
	import Drawer from './Drawer.svelte'
	import { mountGlobe, type GlobeApi } from './scene'

	let canvasEl = $state<HTMLCanvasElement | null>(null)
	let labelEl = $state<HTMLDivElement | null>(null)
	let activeId = $state<StopId>('studio')
	let hoveredId = $state<string | null>(null)
	let drawerId = $state<StopId | null>(null)
	let ready = $state(false)
	let failed = $state(false)
	let dragging = $state(false)
	let hintOn = $state(true)
	let compact = $state(false)

	const hovered = $derived(hoveredId ? stopById(hoveredId) : null)
	const drawer = $derived(drawerId ? stopById(drawerId) : null)
	const active = $derived(stopById(activeId) ?? stops[0])

	let api: GlobeApi | null = null
	let moved = false
	let startX = 0
	let startY = 0
	let lastX = 0
	let lastY = 0
	let lastT = 0
	let vx = 0
	let vy = 0
	let lastNav = 0

	function ndc(event: PointerEvent) {
		const rect = canvasEl?.getBoundingClientRect()
		if (!rect) return null
		return {
			x: ((event.clientX - rect.left) / rect.width) * 2 - 1,
			y: -((event.clientY - rect.top) / rect.height) * 2 + 1
		}
	}

	function selectStop(id: StopId) {
		activeId = id
		api?.focus(id)
		hintOn = false
	}

	function openStop(id: StopId) {
		selectStop(id)
		drawerId = id
	}

	function closeDrawer() {
		const id = drawerId
		drawerId = null
		if (!id) return
		queueMicrotask(() => {
			document.querySelector<HTMLButtonElement>(`[data-stop="${id}"]`)?.focus()
		})
	}

	function pointerDown(event: PointerEvent) {
		if (event.button !== 0 || !canvasEl) return
		dragging = true
		moved = false
		startX = lastX = event.clientX
		startY = lastY = event.clientY
		lastT = performance.now()
		vx = 0
		vy = 0
		canvasEl.setPointerCapture(event.pointerId)
		api?.beginDrag()
		hintOn = false
	}

	function pointerMove(event: PointerEvent) {
		if (!dragging) {
			api?.hover(ndc(event))
			return
		}
		const now = performance.now()
		const dt = Math.max(0.016, (now - lastT) / 1000)
		const dx = event.clientX - lastX
		const dy = event.clientY - lastY
		if (Math.hypot(event.clientX - startX, event.clientY - startY) > 6) moved = true
		vx = dx / dt
		vy = dy / dt
		api?.drag(dx, dy)
		lastX = event.clientX
		lastY = event.clientY
		lastT = now
	}

	function pointerUp(event: PointerEvent) {
		if (!dragging) return
		dragging = false
		if (!moved) {
			const id = api?.pick(ndc(event) ?? { x: 0, y: 0 })
			if (id && stopById(id)) openStop(id as StopId)
			api?.hover(ndc(event))
		} else {
			api?.endDrag(vx, vy)
		}
	}

	$effect(() => {
		document.documentElement.classList.add('planet-lock')
		const mq = window.matchMedia('(max-width: 767px)')
		const sync = () => {
			compact = mq.matches
		}
		sync()
		mq.addEventListener('change', sync)
		return () => {
			mq.removeEventListener('change', sync)
			document.documentElement.classList.remove('planet-lock')
		}
	})

	onMount(() => {
		const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
		if (canvasEl) {
			try {
				api = mountGlobe(canvasEl, {
					reducedMotion,
					onHover(id) {
						hoveredId = id
					},
					onLabel(x, y) {
						if (!labelEl) return
						labelEl.style.left = `${x}px`
						labelEl.style.top = `${y}px`
					},
					onActive(id) {
						if (id !== activeId) activeId = id
					},
					onReady() {
						ready = true
					},
					onFail() {
						failed = true
					}
				})
			} catch (error) {
				failed = true
				console.error(error)
			}
		}

		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape' && drawerId) {
				event.preventDefault()
				closeDrawer()
				return
			}
			const target = event.target as HTMLElement | null
			if (target?.closest('[data-planet-drawer]')) return
			const dir =
				event.key === 'ArrowLeft'
					? 'left'
					: event.key === 'ArrowRight'
						? 'right'
						: event.key === 'ArrowUp'
							? 'up'
							: event.key === 'ArrowDown'
								? 'down'
								: null
			if (!dir) return
			event.preventDefault()
			const now = performance.now()
			if (event.repeat && now - lastNav < 420) return
			lastNav = now
			hintOn = false
			selectStop(compass[activeId][dir])
		}
		window.addEventListener('keydown', onKey)
		const hintTimer = window.setTimeout(() => {
			hintOn = false
		}, 7000)

		return () => {
			window.clearTimeout(hintTimer)
			window.removeEventListener('keydown', onKey)
			api?.dispose()
			api = null
		}
	})
</script>

<div
	class="planet fixed inset-0 z-20 overflow-hidden bg-gradient-to-b from-sky-400 via-sky-200 to-sky-100"
	class:is-open={drawer !== null}
	class:is-sheet={drawer !== null && compact}
>
	<div class="pointer-events-none absolute top-[76%] left-1/2 z-0 h-10 w-[min(52vw,440px)] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse,rgb(14_70_110/0.28),transparent_70%)]"></div>

	<div class="cloud top-[4%] left-[-6%] h-32 w-64" style:animation-delay="-4s" aria-hidden="true">
		<span class="top-6 left-8 h-16 w-28"></span>
		<span class="top-2 left-20 h-20 w-36"></span>
		<span class="top-8 left-36 h-14 w-24"></span>
	</div>
	<div class="cloud top-[10%] right-[-4%] h-28 w-56" style:animation-delay="-12s" aria-hidden="true">
		<span class="top-4 left-4 h-14 w-24"></span>
		<span class="top-0 left-16 h-18 w-32"></span>
	</div>
	<div class="cloud bottom-[6%] left-[-2%] h-24 w-52" style:animation-delay="-8s" aria-hidden="true">
		<span class="top-2 left-6 h-14 w-28"></span>
		<span class="top-6 left-24 h-12 w-24"></span>
	</div>
	<div class="cloud right-[-3%] bottom-[8%] h-28 w-60" style:animation-delay="-18s" aria-hidden="true">
		<span class="top-3 left-6 h-16 w-28"></span>
		<span class="top-0 left-20 h-16 w-32"></span>
	</div>
	<div class="cloud top-[38%] left-[-8%] h-20 w-40" style:animation-delay="-2s" aria-hidden="true">
		<span class="top-1 left-4 h-12 w-28"></span>
	</div>
	<div class="cloud top-[42%] right-[-7%] h-20 w-40" style:animation-delay="-15s" aria-hidden="true">
		<span class="top-1 left-2 h-12 w-28"></span>
	</div>

	<canvas
		bind:this={canvasEl}
		class="absolute inset-0 z-[1] h-full w-full touch-none transition-opacity duration-700 {ready
			? 'opacity-100'
			: 'opacity-0'} {dragging ? 'cursor-grabbing' : hovered ? 'cursor-pointer' : 'cursor-grab'}"
		aria-hidden="true"
		onpointerdown={pointerDown}
		onpointermove={pointerMove}
		onpointerup={pointerUp}
		onpointercancel={pointerUp}
		onpointerleave={() => {
			if (!dragging) api?.hover(null)
		}}
	></canvas>

	<div
		class="planet-sr"
		aria-live="polite"
	>
		{active.name}. {active.status}
	</div>

	<header class="absolute top-4 left-4 z-10 flex flex-wrap items-center gap-2">
		<a
			class="flex items-center gap-2 rounded-full bg-white/80 px-2.5 py-1.5 no-underline shadow-md backdrop-blur-md"
			href="/"
			aria-label="Kembali ke beranda"
		>
			<Logo size={32} />
			<span>
				<strong class="display block text-sm leading-none text-[#1c3330]">helloibe</strong>
				<small class="text-xs text-[#3d6d8c]">World</small>
			</span>
		</a>
		<a class="display rounded-full bg-white/80 px-3 py-2 text-sm font-bold text-[#1c3330] no-underline shadow-md backdrop-blur-md" href="/">Beranda</a>
		<a class="display rounded-full bg-white/80 px-3 py-2 text-sm font-bold text-[#1c3330] no-underline shadow-md backdrop-blur-md" href="/blog">Blog</a>
	</header>

	<p
		class="pointer-events-none absolute bottom-16 left-1/2 z-10 -translate-x-1/2 rounded-full bg-white/80 px-3 py-1 text-sm shadow-sm transition-opacity duration-500 {hintOn && ready
			? 'opacity-100'
			: 'opacity-0'}"
	>
		Seret untuk memutar · panah untuk berpindah tempat
	</p>

	{#if !ready && !failed}
		<p class="display absolute top-1/2 left-1/2 z-10 m-0 -translate-x-1/2 -translate-y-1/2 text-lg font-bold text-white drop-shadow">
			Menyusun dunia…
		</p>
	{/if}
	{#if failed}
		<p class="absolute top-1/2 left-1/2 z-10 m-0 -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white/90 px-4 py-3 text-center">
			Dunia 3D tidak bisa dibuka di peramban ini.
		</p>
	{/if}

	<button class="orbit-btn orbit-up" type="button" aria-label="Ke atas" onclick={() => selectStop(compass[activeId].up)}>
		<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M6 14l6-6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>
	<button class="orbit-btn orbit-down" type="button" aria-label="Ke bawah" onclick={() => selectStop(compass[activeId].down)}>
		<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M6 10l6 6 6-6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>
	<button class="orbit-btn orbit-left" type="button" aria-label="Ke kiri" onclick={() => selectStop(compass[activeId].left)}>
		<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M14 6l-6 6 6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>
	<button class="orbit-btn orbit-right" type="button" aria-label="Ke kanan" onclick={() => selectStop(compass[activeId].right)}>
		<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
			<path d="M10 6l6 6-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
		</svg>
	</button>

	<div class="planet-dots absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2" role="group" aria-label="Tempat di dunia">
		{#each stops as stop (stop.id)}
			<button
				type="button"
				data-stop={stop.id}
				aria-label={stop.name}
				aria-current={activeId === stop.id ? 'true' : undefined}
				class="h-2.5 rounded-full border border-sky-700/20 shadow-[0_1px_4px_rgb(20_60_90/0.35)] transition-all {activeId === stop.id
					? 'w-7 bg-white'
					: 'w-2.5 bg-white/90'}"
				onclick={() => selectStop(stop.id)}
			></button>
		{/each}
	</div>

	<div
		bind:this={labelEl}
		class="pointer-events-none absolute z-20 -translate-x-1/2 -translate-y-full rounded-full border border-white/80 bg-white/75 px-3 py-1.5 shadow-lg backdrop-blur-md {hovered
			? ''
			: 'hidden'}"
	>
		{#if hovered}
			<strong class="display block text-sm leading-tight">{hovered.name}</strong>
			<span class="block text-center text-[0.7rem] text-[#3d6d8c]">{hovered.status}</span>
		{/if}
	</div>

	{#if drawer}
		<Drawer place={drawer} onClose={closeDrawer} />
	{/if}
</div>
