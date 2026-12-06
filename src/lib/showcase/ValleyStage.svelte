<script lang="ts">
	import { landmarks, valleyContacts, valleyWorld, type Landmark } from '$lib/data/landmarks'
	import CommandPalette from './CommandPalette.svelte'
	import DetailDrawer from './DetailDrawer.svelte'
	import Hud from './Hud.svelte'
	import LandmarkDock from './LandmarkDock.svelte'
	import ListView from './ListView.svelte'
	import Minimap from './Minimap.svelte'
	import TooltipCard from './TooltipCard.svelte'
	import ValleyMap from './ValleyMap.svelte'
	import { ValleyViewport } from './viewport.svelte'
	import '$lib/styles/showcase.css'

	const phrases = [
		'Sedang ngoding di tepi sungai',
		'Lampu rumah Homa masih hangat',
		'Warung Sedia menghitung hari ini',
		'Taman undangan sedang ditata',
		'Catatan di pondok sedang ditulis'
	]

	const viewport = new ValleyViewport()
	viewport.onInteract = () => {
		hintOn = false
	}

	let viewportEl = $state<HTMLDivElement | null>(null)
	let hoveredId = $state<string | null>(null)
	let selected = $state<Landmark | null>(null)
	let listOpen = $state(false)
	let paletteOpen = $state(false)
	let hintOn = $state(true)
	let compact = $state(false)
	let finePointer = $state(false)
	let modLabel = $state('Ctrl')
	let statusIndex = $state(0)
	let toast = $state<string | null>(null)
	let toastToken = $state(0)

	const emailAddress =
		valleyContacts.find((contact) => contact.href.startsWith('mailto:'))?.href.replace('mailto:', '') ??
		''

	const status = $derived(phrases[statusIndex])
	const hovered = $derived(landmarks.find((item) => item.id === hoveredId) ?? null)
	const showTip = $derived(
		finePointer &&
			hovered !== null &&
			!viewport.dragging &&
			!listOpen &&
			!paletteOpen &&
			hovered.id !== selected?.id
	)

	const tip = $derived.by(() => {
		if (!showTip || !hovered) return null
		const sx = hovered.x * viewport.scale + viewport.x
		const sy = hovered.y * viewport.scale + viewport.y
		const width = Math.min(280, Math.max(180, viewport.width - 24))
		const height = 156
		let left = sx - width / 2
		let top = sy - height - 28
		if (top < 92) top = sy + 36
		left = Math.min(Math.max(12, left), Math.max(12, viewport.width - width - 12))
		top = Math.min(Math.max(12, top), Math.max(12, viewport.height - height - 12))
		return { left, top, landmark: hovered }
	})

	const invScale = $derived(viewport.scale > 0 ? 1 / viewport.scale : 1)

	function showToast(message: string) {
		toast = message
		toastToken += 1
	}

	function copyEmail() {
		if (!emailAddress) return
		const field = document.createElement('textarea')
		field.value = emailAddress
		field.style.position = 'fixed'
		field.style.top = '0'
		field.style.left = '0'
		field.style.opacity = '0'
		document.body.appendChild(field)
		field.focus()
		field.select()
		let copied = false
		try {
			copied = document.execCommand('copy')
		} catch {
			copied = false
		}
		field.remove()
		if (copied) {
			showToast('Email disalin')
			return
		}
		const pending = navigator.clipboard.writeText(emailAddress)
		const timeout = new Promise<never>((_, reject) => {
			window.setTimeout(() => reject(new Error('timeout')), 700)
		})
		void Promise.race([pending, timeout]).then(
			() => showToast('Email disalin'),
			() => showToast(`Salin manual: ${emailAddress}`)
		)
	}

	function jumpCamera(worldX: number, worldY: number) {
		hintOn = false
		viewport.focus(worldX, worldY, !compact && selected ? -210 : 0, compact && selected ? -70 : 0)
	}

	function openLandmark(id: string) {
		const item = landmarks.find((entry) => entry.id === id)
		if (!item) return
		hintOn = false
		selected = item
		listOpen = false
		paletteOpen = false
		hoveredId = null
		viewport.focus(item.x, item.y, compact ? 0 : -210, compact ? -70 : 0)
	}

	function onLandmarkClick(event: MouseEvent, id: string) {
		if (viewport.consumeClick()) {
			event.preventDefault()
			return
		}
		openLandmark(id)
	}

	$effect(() => {
		document.documentElement.classList.add('valley-lock')
		return () => document.documentElement.classList.remove('valley-lock')
	})

	$effect(() => {
		if (!viewportEl) return
		return viewport.bind(viewportEl)
	})

	$effect(() => {
		const reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)')
		const compactMq = window.matchMedia('(max-width: 767px)')
		const fineMq = window.matchMedia('(hover: hover) and (pointer: fine)')
		const sync = () => {
			compact = compactMq.matches
			finePointer = fineMq.matches
			viewport.setReduced(reduceMq.matches)
		}
		sync()
		reduceMq.addEventListener('change', sync)
		compactMq.addEventListener('change', sync)
		fineMq.addEventListener('change', sync)
		return () => {
			reduceMq.removeEventListener('change', sync)
			compactMq.removeEventListener('change', sync)
			fineMq.removeEventListener('change', sync)
		}
	})

	$effect(() => {
		if (/Mac|iPhone|iPad/.test(navigator.userAgent)) modLabel = '⌘'
	})

	$effect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
		const id = window.setInterval(() => {
			statusIndex = (statusIndex + 1) % phrases.length
		}, 5200)
		return () => window.clearInterval(id)
	})

	$effect(() => {
		const id = window.setTimeout(() => {
			hintOn = false
		}, 7400)
		return () => window.clearTimeout(id)
	})

	$effect(() => {
		toastToken
		if (!toast) return
		const id = window.setTimeout(() => {
			toast = null
		}, 2400)
		return () => window.clearTimeout(id)
	})

	$effect(() => {
		const onKey = (event: KeyboardEvent) => {
			const meta = event.metaKey || event.ctrlKey
			if (meta && event.key.toLowerCase() === 'k') {
				event.preventDefault()
				paletteOpen = !paletteOpen
				if (paletteOpen) listOpen = false
				return
			}
			if (event.key === 'Escape') {
				if (paletteOpen) paletteOpen = false
				else if (listOpen) listOpen = false
				else if (selected) selected = null
				else viewport.reset(true)
				return
			}
			if (paletteOpen || listOpen) return
			const target = event.target as HTMLElement | null
			if (target?.closest('.vv-drawer, input, textarea')) return
			if (event.key === '+' || event.key === '=') {
				event.preventDefault()
				viewport.zoomBy(1.12)
			} else if (event.key === '-' || event.key === '_') {
				event.preventDefault()
				viewport.zoomBy(1 / 1.12)
			} else if (event.key === '0' && !meta) {
				viewport.reset(true)
			} else if (event.key === 'ArrowLeft') {
				event.preventDefault()
				viewport.nudge(event.shiftKey ? 160 : 90, 0)
			} else if (event.key === 'ArrowRight') {
				event.preventDefault()
				viewport.nudge(event.shiftKey ? -160 : -90, 0)
			} else if (event.key === 'ArrowUp') {
				event.preventDefault()
				viewport.nudge(0, event.shiftKey ? 160 : 90)
			} else if (event.key === 'ArrowDown') {
				event.preventDefault()
				viewport.nudge(0, event.shiftKey ? -160 : -90)
			}
		}
		window.addEventListener('keydown', onKey)
		return () => window.removeEventListener('keydown', onKey)
	})
</script>

<div class="valley">
	<div
		class="vv-viewport"
		class:is-dragging={viewport.dragging}
		bind:this={viewportEl}
		onpointerdown={viewport.pointerDown}
		onpointermove={viewport.pointerMove}
		onpointerup={viewport.pointerUp}
		onpointercancel={viewport.pointerUp}
		role="region"
		aria-label="Peta helloibe Valley. Geser untuk menjelajah, gulir untuk zoom, atau buka List View."
	>
		<div
			class="vv-world"
			class:is-ready={viewport.ready}
			style:width="{valleyWorld.width}px"
			style:height="{valleyWorld.height}px"
			style:transform="translate3d({viewport.x}px, {viewport.y}px, 0) scale({viewport.scale})"
			style:--inv-scale={invScale}
		>
			<ValleyMap hoveredId={hoveredId} selectedId={selected?.id ?? null} />
			{#each landmarks as landmark (landmark.id)}
				<button
					class="vv-hotspot"
					type="button"
					style:left="{landmark.x}px"
					style:top="{landmark.y}px"
					style:width="{landmark.hitW}px"
					style:height="{landmark.hitH}px"
					data-open={selected?.id === landmark.id}
					aria-label="{landmark.place}: {landmark.name}. {landmark.blurb}"
					aria-expanded={selected?.id === landmark.id}
					aria-controls="valley-drawer"
					onpointerdown={(event) => {
						event.stopPropagation()
						viewport.prepareClick()
					}}
					onpointerenter={() => {
						if (!viewport.dragging) hoveredId = landmark.id
					}}
					onpointerleave={() => {
						if (hoveredId === landmark.id) hoveredId = null
					}}
					onclick={(event) => onLandmarkClick(event, landmark.id)}
				>
					<span class="vv-ring"></span>
					<span class="vv-plate" style:--accent={landmark.accent}><i></i>{landmark.name}</span>
				</button>
			{/each}
		</div>
	</div>

	<div class="vv-vignette" aria-hidden="true"></div>

	<Minimap
		x={viewport.x}
		y={viewport.y}
		scale={viewport.scale}
		width={viewport.width}
		height={viewport.height}
		currentId={selected?.id ?? null}
		onPick={openLandmark}
		onJump={jumpCamera}
	/>

	{#if compact}
		<LandmarkDock currentId={selected?.id ?? null} onPick={openLandmark} />
	{/if}

	{#if toast}
		<p class="vv-toast" role="status">{toast}</p>
	{/if}

	<p class="vv-hint" class:is-gone={!hintOn || !viewport.ready}>
		Geser untuk menjelajah · gulir untuk zoom
	</p>

	{#if tip}
		<TooltipCard landmark={tip.landmark} left={tip.left} top={tip.top} />
	{/if}

	<Hud
		{status}
		{modLabel}
		scale={viewport.scale}
		{listOpen}
		onZoomIn={() => viewport.zoomBy(1.12)}
		onZoomOut={() => viewport.zoomBy(1 / 1.12)}
		onReset={() => viewport.reset(true)}
		onToggleList={() => {
			listOpen = !listOpen
			if (listOpen) paletteOpen = false
		}}
		onCommand={() => {
			paletteOpen = !paletteOpen
			if (paletteOpen) listOpen = false
		}}
		onBlog={() => openLandmark('blog')}
		onContact={() => openLandmark('studio')}
	/>

	{#if selected}
		<DetailDrawer landmark={selected} onClose={() => (selected = null)} />
	{/if}

	{#if listOpen}
		<ListView currentId={selected?.id ?? null} onPick={openLandmark} onClose={() => (listOpen = false)} />
	{/if}

	{#if paletteOpen}
		<CommandPalette onPick={openLandmark} onCopyEmail={copyEmail} onClose={() => (paletteOpen = false)} />
	{/if}
</div>
