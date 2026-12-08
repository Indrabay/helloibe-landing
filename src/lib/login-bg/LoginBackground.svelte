<script lang="ts">
	import { onMount } from 'svelte'
	import type { StopId } from '$lib/planet/data'
	import { SVG_BASE, SVG_FX, SVG_GIANT, SVG_PARTS, VIEWBOX } from './scene'

	type Place = { id: string; name: string; summary: string }
	type Tip = Place & { x: number; y: number; below: boolean }

	let {
		onpick,
		onplace,
		tips = true,
		onhover,
		startZoom = 1
	}: {
		onpick?: (id: StopId) => void
		onplace?: (place: Place) => void
		/** The small built-in label. Turn off when a parent draws its own card. */
		tips?: boolean
		onhover?: (tip: Tip | null) => void
		/** 1 shows the whole sea. Higher starts closer on the village. */
		startZoom?: number
	} = $props()

	const stops = new Set<StopId>(['homa', 'sedia', 'undangan', 'blog', 'studio'])

	let suppressClick = false
	let tip = $state<Tip | null>(null)
	let panning = $state(false)
	let zoomIn = $state(() => {})
	let zoomOut = $state(() => {})

	function openNode(node: Element) {
		const id = node.getAttribute('data-stop')
		const summary = node.getAttribute('data-summary')
		if (!id) return
		if (stops.has(id as StopId)) onpick?.(id as StopId)
		else if (summary) onplace?.({ id, name: node.getAttribute('data-tip') ?? id, summary })
	}

	function pick(event: MouseEvent) {
		if (suppressClick) {
			suppressClick = false
			return
		}
		const node = (event.target as Element | null)?.closest?.('[data-stop]')
		if (node) openNode(node)
	}

	const [, , VIEW_W, VIEW_H] = VIEWBOX.split(/[ ,]+/).map(Number)
	// Below this, the village stays this big and the rest is reached by dragging.
	const LARGE_W = 1280
	const LARGE_H = 800
	const SLACK = 96

	let root = $state<HTMLDivElement | null>(null)

	onMount(() => {
		const rootEl = root
		const floorEl = rootEl?.querySelector<HTMLElement>('.par-floor')
		const partsEl = rootEl?.querySelector<HTMLElement>('.par-parts')
		if (!rootEl || !floorEl || !partsEl) return

		let panX = 0
		let panY = 0
		let zoom = startZoom
		let drag: { x: number; y: number; panX: number; panY: number; moved: boolean } | null = null
		let press: { x: number; y: number; node: Element } | null = null
		const capture = (pointerId: number) => {
			try {
				rootEl.setPointerCapture(pointerId)
			} catch {
				/* A synthetic pointer has nothing to capture. */
			}
		}
		let carry: {
			node: SVGGElement
			x: number
			y: number
			e: number
			f: number
			moved: boolean
		} | null = null
		const MIN_ZOOM = 1
		const MAX_ZOOM = 3

		const sceneSize = (viewW: number, viewH: number) => {
			const boxW = Math.max(viewW, LARGE_W)
			const boxH = Math.max(viewH, LARGE_H)
			const width = Math.min(boxW, (boxH * VIEW_W) / VIEW_H)
			return { width, height: width * (VIEW_H / VIEW_W) }
		}

		const layout = () => {
			const rect = rootEl.getBoundingClientRect()
			const base = sceneSize(rect.width, rect.height)
			const width = base.width * zoom
			const height = base.height * zoom
			const limit = (view: number, size: number, pan: number) => {
				const min = Math.min(0, view - size) - SLACK
				const max = Math.max(0, view - size) + SLACK
				const basePan = (view - size) / 2
				return Math.min(max, Math.max(min, basePan + pan)) - basePan
			}
			panX = limit(rect.width, width, panX)
			panY = limit(rect.height, height, panY)
			const x = (rect.width - width) / 2 + panX
			const y = (rect.height - height) / 2 + panY
			for (const el of [floorEl, partsEl]) {
				el.style.width = `${width}px`
				el.style.height = `${height}px`
				el.style.transform = `translate3d(${x}px, ${y}px, 0)`
			}
		}

		const setZoom = (next: number, origin?: { x: number; y: number }) => {
			const rect = rootEl.getBoundingClientRect()
			const base = sceneSize(rect.width, rect.height)
			const px = origin?.x ?? rect.width / 2
			const py = origin?.y ?? rect.height / 2
			const oldW = base.width * zoom
			const oldH = base.height * zoom
			const oldX = (rect.width - oldW) / 2 + panX
			const oldY = (rect.height - oldH) / 2 + panY
			const localX = oldW ? (px - oldX) / oldW : 0.5
			const localY = oldH ? (py - oldY) / oldH : 0.5
			zoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, next))
			const newW = base.width * zoom
			const newH = base.height * zoom
			panX = px - localX * newW - (rect.width - newW) / 2
			panY = py - localY * newH - (rect.height - newH) / 2
			layout()
		}

		zoomIn = () => setZoom(zoom * 1.25)
		zoomOut = () => setZoom(zoom / 1.25)

		const onPointerDown = (event: PointerEvent) => {
			if (event.button !== 0) return
			if ((event.target as Element | null)?.closest?.('button')) return
			const walker = (event.target as Element | null)?.closest?.('.walker')
			if (walker instanceof SVGGElement) {
				const svg = walker.ownerSVGElement
				const screen = walker.getScreenCTM()
				const svgScreen = svg?.getScreenCTM()
				walker.querySelectorAll('animate, animateMotion').forEach((el) => el.remove())
				if (svg && screen && svgScreen) {
					const local = svgScreen.inverse().multiply(screen)
					walker.style.transform = ''
					walker.setAttribute(
						'transform',
						`matrix(${local.a} ${local.b} ${local.c} ${local.d} ${local.e} ${local.f})`
					)
					carry = {
						node: walker,
						x: event.clientX,
						y: event.clientY,
						e: local.e,
						f: local.f,
						moved: false
					}
				}
				capture(event.pointerId)
				panning = true
				return
			}
			const building = (event.target as Element | null)?.closest?.('.part')
			if (building) {
				press = { x: event.clientX, y: event.clientY, node: building }
				return
			}
			drag = { x: event.clientX, y: event.clientY, panX, panY, moved: false }
			capture(event.pointerId)
			panning = true
		}

		const onPointerMove = (event: PointerEvent) => {
			if (carry) {
				const dx = event.clientX - carry.x
				const dy = event.clientY - carry.y
				if (!carry.moved && dx * dx + dy * dy < 4) return
				carry.moved = true
				tip = null
				const svg = carry.node.ownerSVGElement
				const ctm = svg?.getScreenCTM()
				if (!svg || !ctm) return
				const start = svg.createSVGPoint()
				start.x = carry.x
				start.y = carry.y
				const now = svg.createSVGPoint()
				now.x = event.clientX
				now.y = event.clientY
				const from = start.matrixTransform(ctm.inverse())
				const to = now.matrixTransform(ctm.inverse())
				const matrix = carry.node.transform.baseVal.consolidate()?.matrix
				if (!matrix) return
				carry.node.setAttribute(
					'transform',
					`matrix(${matrix.a} ${matrix.b} ${matrix.c} ${matrix.d} ${carry.e + to.x - from.x} ${carry.f + to.y - from.y})`
				)
				return
			}
			if (press) {
				const dx = event.clientX - press.x
				const dy = event.clientY - press.y
				if (dx * dx + dy * dy < 16) return
				drag = { x: press.x, y: press.y, panX, panY, moved: true }
				press = null
				tip = null
				panning = true
				capture(event.pointerId)
				panX = drag.panX + dx
				panY = drag.panY + dy
				layout()
				return
			}
			if (!drag) return
			const dx = event.clientX - drag.x
			const dy = event.clientY - drag.y
			if (!drag.moved && dx * dx + dy * dy < 16) return
			drag.moved = true
			tip = null
			panX = drag.panX + dx
			panY = drag.panY + dy
			layout()
		}

		const endDrag = (event: PointerEvent) => {
			if (press) {
				const dx = event.clientX - press.x
				const dy = event.clientY - press.y
				const node = press.node
				press = null
				if (dx * dx + dy * dy < 16) {
					openNode(node)
					suppressClick = true
				}
				return
			}
			if (carry) {
				if (carry.moved) suppressClick = true
				carry = null
				panning = false
				if (rootEl.hasPointerCapture(event.pointerId)) rootEl.releasePointerCapture(event.pointerId)
				return
			}
			if (!drag) return
			if (drag.moved) suppressClick = true
			drag = null
			panning = false
			if (rootEl.hasPointerCapture(event.pointerId)) rootEl.releasePointerCapture(event.pointerId)
		}

		const showTip = (event: PointerEvent) => {
			if (drag?.moved) return
			const node = (event.target as Element | null)?.closest?.('[data-summary]')
			if (!node) return
			const host = rootEl.getBoundingClientRect()
			const rect = node.getBoundingClientRect()
			const below = rect.top - host.top < 78
			const y = below ? rect.bottom - host.top : rect.top - host.top
			const x = Math.min(Math.max(rect.left + rect.width / 2 - host.left, 130), host.width - 130)
			tip = {
				id: node.getAttribute('data-stop') ?? '',
				name: node.getAttribute('data-tip') ?? '',
				summary: node.getAttribute('data-summary') ?? '',
				x,
				y,
				below
			}
			onhover?.(tip)
		}

		const hideTip = (event: PointerEvent) => {
			const from = (event.target as Element | null)?.closest?.('[data-summary]')
			const to = (event.relatedTarget as Node | null)
			const next = to instanceof Element ? to.closest('[data-summary]') : null
			if (to instanceof Element && to.closest('[data-atlas-card]')) return
			if (from && from === next) return
			if (!next) {
				tip = null
				onhover?.(null)
			}
		}

		const onWheel = (event: WheelEvent) => {
			event.preventDefault()
			if (event.ctrlKey || event.metaKey) {
				const rect = rootEl.getBoundingClientRect()
				setZoom(zoom * Math.exp(-event.deltaY * 0.0016), {
					x: event.clientX - rect.left,
					y: event.clientY - rect.top
				})
				return
			}
			panX -= event.deltaX
			panY -= event.deltaY
			layout()
		}

		layout()
		const observer = new ResizeObserver(layout)
		observer.observe(rootEl)
		rootEl.addEventListener('pointerdown', onPointerDown)
		rootEl.addEventListener('pointermove', onPointerMove)
		rootEl.addEventListener('pointerup', endDrag)
		rootEl.addEventListener('pointercancel', endDrag)
		rootEl.addEventListener('wheel', onWheel, { passive: false })
		rootEl.addEventListener('pointerover', showTip)
		rootEl.addEventListener('pointerout', hideTip)
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			rootEl.setAttribute('data-idle', '')
		}
		return () => {
			observer.disconnect()
			rootEl.removeEventListener('pointerdown', onPointerDown)
			rootEl.removeEventListener('pointermove', onPointerMove)
			rootEl.removeEventListener('pointerup', endDrag)
			rootEl.removeEventListener('pointercancel', endDrag)
			rootEl.removeEventListener('wheel', onWheel)
			rootEl.removeEventListener('pointerover', showTip)
			rootEl.removeEventListener('pointerout', hideTip)
		}
	})
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div class="atlas-fig" class:is-panning={panning} bind:this={root} onclick={pick}>
	<div class="layer par-floor">
		<svg class="atlas-giant" viewBox={VIEWBOX}>{@html SVG_GIANT}</svg>
		<svg class="atlas-base" viewBox={VIEWBOX}>{@html SVG_BASE}</svg>
		<svg class="atlas-fx" viewBox={VIEWBOX}>{@html SVG_FX}</svg>
	</div>
	<div class="layer par-parts">
		<svg viewBox={VIEWBOX}>{@html SVG_PARTS}</svg>
	</div>
	<div class="atlas-zoom">
		<button type="button" aria-label="Perbesar" onclick={() => zoomIn()}>+</button>
		<button type="button" aria-label="Perkecil" onclick={() => zoomOut()}>−</button>
	</div>
	{#if tips && tip}
		<div class="atlas-tip" class:below={tip.below} style:left="{tip.x}px" style:top="{tip.y}px">
			<strong>{tip.name}</strong>
			<p>{tip.summary}</p>
		</div>
	{/if}
</div>

<style>
	.atlas-fig {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: #16556c;
		cursor: grab;
		touch-action: none;
		user-select: none;
		/* Same brand green the login figure tints its lit parts with. */
		--primary: #16a34a;
	}

	.atlas-fig.is-panning,
	.atlas-fig.is-panning :global(.part),
	.atlas-fig.is-panning :global(.walker) {
		cursor: grabbing;
	}

	.layer {
		position: absolute;
		top: 0;
		left: 0;
		pointer-events: none;
		will-change: transform;
		animation: none;
	}

	.layer :global(svg) {
		pointer-events: none;
	}

	.layer :global(svg) {
		display: block;
		width: 100%;
		height: 100%;
	}

	.atlas-fig :global(.part) {
		pointer-events: auto;
		cursor: pointer;
	}

	.atlas-fig :global(.town),
	.atlas-fig :global(.walker) {
		pointer-events: auto;
	}

	.atlas-fig :global(.walker) {
		cursor: grab;
	}

	.atlas-zoom {
		position: absolute;
		left: 1rem;
		bottom: 1.25rem;
		z-index: 6;
		display: flex;
		flex-direction: column;
		gap: 0.35rem;
	}

	.atlas-zoom button {
		width: 2.15rem;
		height: 2.15rem;
		border: 0;
		border-radius: 999px;
		background: rgb(255 255 255 / 0.92);
		color: #1c3330;
		font: 800 1.15rem/1 Nunito, Quicksand, sans-serif;
		cursor: pointer;
		box-shadow: 0 4px 14px rgb(0 0 0 / 0.18);
	}

	.atlas-tip {
		position: absolute;
		z-index: 5;
		width: min(240px, 70vw);
		padding: 0.55rem 0.7rem 0.65rem;
		border: 1px solid #e4d3b8;
		border-radius: 0.85rem;
		background: rgb(255 250 243 / 0.96);
		box-shadow: 0 10px 28px rgb(60 40 20 / 0.16);
		color: #3f2a1a;
		pointer-events: none;
		transform: translate(-50%, calc(-100% - 10px));
	}

	.atlas-tip.below {
		transform: translate(-50%, 10px);
	}

	.atlas-tip strong {
		display: block;
		font-family: Nunito, Quicksand, sans-serif;
		font-size: 0.92rem;
	}

	.atlas-tip p {
		margin: 0.2rem 0 0;
		font-size: 0.8rem;
		line-height: 1.35;
		color: #5c4636;
	}

	.atlas-giant,
	.atlas-fx {
		position: absolute;
		inset: 0;
	}

	.atlas-giant {
		z-index: -1;
	}
</style>
