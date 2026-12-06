import { valleyWorld } from '$lib/data/landmarks'

function clamp(value: number, min: number, max: number) {
	return Math.min(max, Math.max(min, value))
}

export class ValleyViewport {
	x = $state(0)
	y = $state(0)
	scale = $state(0.6)
	width = $state(0)
	height = $state(0)
	ready = $state(false)
	dragging = $state(false)

	onInteract: (() => void) | null = null

	private el: HTMLElement | null = null
	private targetX = 0
	private targetY = 0
	private targetScale = 0.6
	private vx = 0
	private vy = 0
	private frame = 0
	private looping = false
	private reduced = false
	private pointers = new Map<number, { x: number; y: number }>()
	private moved = 0
	private lastX = 0
	private lastY = 0
	private lastT = 0
	private pinching = false
	private pinchStartDist = 1
	private pinchStartScale = 1
	private suppressClick = false
	private interacted = false

	setReduced(value: boolean) {
		this.reduced = value
		if (value) {
			this.vx = 0
			this.vy = 0
		}
	}

	bind(el: HTMLElement) {
		this.el = el
		const measure = () => {
			const rect = el.getBoundingClientRect()
			if (rect.width < 2 || rect.height < 2) return
			if (!this.ready) {
				this.width = rect.width
				this.height = rect.height
				this.reset(false)
				this.ready = true
				return
			}
			this.resize(rect.width, rect.height)
		}
		const observer = new ResizeObserver(measure)
		observer.observe(el)
		el.addEventListener('wheel', this.onWheel, { passive: false })
		measure()
		return () => {
			observer.disconnect()
			el.removeEventListener('wheel', this.onWheel)
			cancelAnimationFrame(this.frame)
			this.looping = false
			if (this.el === el) this.el = null
		}
	}

	consumeClick() {
		const skip = this.suppressClick
		this.suppressClick = false
		return skip
	}

	zoomBy = (factor: number) => {
		if (this.width < 2) return
		this.poke()
		this.zoomAt(this.width / 2, this.height / 2, factor)
	}

	reset = (animated = true) => {
		if (this.width < 2) return
		const scale = clamp(this.width / 2500, valleyWorld.minScale, 1.05)
		this.targetScale = scale
		this.targetX = this.width / 2 - valleyWorld.home.x * scale
		this.targetY = this.height / 2 - valleyWorld.home.y * scale
		this.vx = 0
		this.vy = 0
		this.clampTarget()
		if (!animated || this.reduced) {
			this.x = this.targetX
			this.y = this.targetY
			this.scale = this.targetScale
		}
		this.kick()
	}

	focus = (worldX: number, worldY: number, biasX = 0, biasY = 0) => {
		const scale = clamp(Math.max(this.targetScale, 1.05), valleyWorld.minScale, valleyWorld.maxScale)
		this.targetScale = scale
		this.targetX = this.width / 2 + biasX - worldX * scale
		this.targetY = this.height / 2 + biasY - worldY * scale
		this.vx = 0
		this.vy = 0
		this.clampTarget()
		this.kick()
	}

	nudge = (dx: number, dy: number) => {
		this.targetX += dx
		this.targetY += dy
		this.vx = 0
		this.vy = 0
		this.clampTarget()
		this.kick()
	}

	prepareClick = () => {
		this.suppressClick = false
	}

	pointerDown = (event: PointerEvent) => {
		if (event.button !== 0) return
		const target = event.target
		if (target instanceof Element && target.closest('.vv-hotspot, a, button, input, textarea')) return
		this.suppressClick = false
		this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
		try {
			this.el?.setPointerCapture(event.pointerId)
		} catch {
			// Pointer can already be gone. Move events still update the drag.
		}
		this.vx = 0
		this.vy = 0
		this.poke()
		if (this.pointers.size === 1) {
			this.dragging = true
			this.pinching = false
			this.moved = 0
			this.lastX = event.clientX
			this.lastY = event.clientY
			this.lastT = performance.now()
		} else {
			this.beginPinch()
		}
		this.kick()
	}

	pointerMove = (event: PointerEvent) => {
		if (!this.pointers.has(event.pointerId)) return
		this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY })
		if (this.pointers.size >= 2) {
			this.updatePinch()
			return
		}
		if (!this.dragging) return
		const dx = event.clientX - this.lastX
		const dy = event.clientY - this.lastY
		const now = performance.now()
		const dt = Math.max(16, now - this.lastT)
		this.moved += Math.abs(dx) + Math.abs(dy)
		this.vx = clamp((dx / dt) * 16, -42, 42)
		this.vy = clamp((dy / dt) * 16, -42, 42)
		this.lastX = event.clientX
		this.lastY = event.clientY
		this.lastT = now
		this.targetX += dx
		this.targetY += dy
		this.clampTarget()
		this.x = this.targetX
		this.y = this.targetY
	}

	pointerUp = (event: PointerEvent) => {
		if (!this.pointers.has(event.pointerId)) return
		this.pointers.delete(event.pointerId)
		const wasPinch = this.pinching
		if (this.pointers.size < 2) this.pinching = false
		if (this.pointers.size === 0) {
			this.dragging = false
			if (performance.now() - this.lastT > 50 || this.reduced) {
				this.vx = 0
				this.vy = 0
			}
			this.suppressClick = this.moved > 8 || wasPinch
			this.kick()
			return
		}
		const [remaining] = this.pointers.values()
		this.dragging = true
		this.lastX = remaining.x
		this.lastY = remaining.y
		this.lastT = performance.now()
		this.vx = 0
		this.vy = 0
	}

	private onWheel = (event: WheelEvent) => {
		event.preventDefault()
		const point = this.local(event.clientX, event.clientY)
		const delta = event.deltaMode === 1 ? event.deltaY * 16 : event.deltaY
		const gain = event.ctrlKey ? 0.01 : 0.00115
		this.poke()
		this.zoomAt(point.x, point.y, Math.exp(-delta * gain))
	}

	private zoomAt(localX: number, localY: number, factor: number) {
		const prev = this.targetScale
		const next = clamp(prev * factor, valleyWorld.minScale, valleyWorld.maxScale)
		if (Math.abs(next - prev) < 0.0001) return
		const applied = next / prev
		this.targetX = localX - (localX - this.targetX) * applied
		this.targetY = localY - (localY - this.targetY) * applied
		this.targetScale = next
		this.vx = 0
		this.vy = 0
		this.clampTarget()
		this.kick()
	}

	private beginPinch() {
		const pts = [...this.pointers.values()]
		if (pts.length < 2) return
		this.pinching = true
		this.dragging = false
		this.pinchStartDist = Math.max(24, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y))
		this.pinchStartScale = this.targetScale
		this.vx = 0
		this.vy = 0
		this.moved = 40
	}

	private updatePinch() {
		if (!this.pinching) this.beginPinch()
		const pts = [...this.pointers.values()]
		if (pts.length < 2) return
		const dist = Math.max(24, Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y))
		const mid = this.local((pts[0].x + pts[1].x) / 2, (pts[0].y + pts[1].y) / 2)
		const next = clamp(
			this.pinchStartScale * (dist / this.pinchStartDist),
			valleyWorld.minScale,
			valleyWorld.maxScale
		)
		const prev = this.targetScale || 1
		const applied = next / prev
		this.targetX = mid.x - (mid.x - this.targetX) * applied
		this.targetY = mid.y - (mid.y - this.targetY) * applied
		this.targetScale = next
		this.clampTarget()
		this.moved = 40
		this.kick()
	}

	private resize(width: number, height: number) {
		const worldX = (this.width / 2 - this.targetX) / this.targetScale
		const worldY = (this.height / 2 - this.targetY) / this.targetScale
		this.width = width
		this.height = height
		this.targetX = width / 2 - worldX * this.targetScale
		this.targetY = height / 2 - worldY * this.targetScale
		this.clampTarget()
		if (this.reduced) {
			this.x = this.targetX
			this.y = this.targetY
		}
		this.kick()
	}

	private clampTarget() {
		const scaledW = valleyWorld.width * this.targetScale
		const scaledH = valleyWorld.height * this.targetScale
		const padX = Math.min(120, this.width * 0.2)
		const padY = Math.min(100, this.height * 0.18)
		if (scaledW + padX * 2 <= this.width) {
			this.targetX = (this.width - scaledW) / 2
		} else {
			this.targetX = clamp(this.targetX, this.width - scaledW - padX, padX)
		}
		if (scaledH + padY * 2 <= this.height) {
			this.targetY = (this.height - scaledH) / 2
		} else {
			this.targetY = clamp(this.targetY, this.height - scaledH - padY, padY)
		}
	}

	private local(clientX: number, clientY: number) {
		const rect = this.el?.getBoundingClientRect()
		if (!rect) return { x: clientX, y: clientY }
		return { x: clientX - rect.left, y: clientY - rect.top }
	}

	private poke() {
		if (this.interacted) return
		this.interacted = true
		this.onInteract?.()
	}

	private kick() {
		if (this.looping) return
		this.looping = true
		this.frame = requestAnimationFrame(this.tick)
	}

	private tick = () => {
		const ease = this.reduced ? 1 : 0.16
		if (!this.dragging && !this.pinching) {
			this.targetX += this.vx
			this.targetY += this.vy
			this.vx *= 0.86
			this.vy *= 0.86
			if (Math.hypot(this.vx, this.vy) < 0.15) {
				this.vx = 0
				this.vy = 0
			}
			this.clampTarget()
			this.x += (this.targetX - this.x) * ease
			this.y += (this.targetY - this.y) * ease
		}
		this.scale += (this.targetScale - this.scale) * ease

		const idle =
			!this.dragging &&
			!this.pinching &&
			this.vx === 0 &&
			this.vy === 0 &&
			Math.abs(this.targetX - this.x) < 0.08 &&
			Math.abs(this.targetY - this.y) < 0.08 &&
			Math.abs(this.targetScale - this.scale) < 0.0008

		if (idle) {
			this.x = this.targetX
			this.y = this.targetY
			this.scale = this.targetScale
			this.looping = false
			return
		}
		this.frame = requestAnimationFrame(this.tick)
	}
}
