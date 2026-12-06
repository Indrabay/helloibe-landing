<script lang="ts">
	import { landmarks, valleyWorld, type Landmark } from '$lib/data/landmarks'

	let {
		x,
		y,
		scale,
		width,
		height,
		currentId = null,
		onPick,
		onJump
	}: {
		x: number
		y: number
		scale: number
		width: number
		height: number
		currentId?: string | null
		onPick: (id: string) => void
		onJump: (worldX: number, worldY: number) => void
	} = $props()

	const frame = $derived.by(() => {
		if (scale <= 0 || width < 2 || height < 2) return null
		const rawLeft = -x / scale
		const rawTop = -y / scale
		const right = Math.min(valleyWorld.width, rawLeft + width / scale)
		const bottom = Math.min(valleyWorld.height, rawTop + height / scale)
		const left = Math.max(0, rawLeft)
		const top = Math.max(0, rawTop)
		return {
			left: (left / valleyWorld.width) * 100,
			top: (top / valleyWorld.height) * 100,
			width: (Math.max(right - left, 40) / valleyWorld.width) * 100,
			height: (Math.max(bottom - top, 40) / valleyWorld.height) * 100
		}
	})

	function jump(event: MouseEvent) {
		const target = event.currentTarget
		if (!(target instanceof HTMLElement)) return
		const rect = target.getBoundingClientRect()
		if (rect.width < 2 || rect.height < 2) return
		const worldX = ((event.clientX - rect.left) / rect.width) * valleyWorld.width
		const worldY = ((event.clientY - rect.top) / rect.height) * valleyWorld.height
		onJump(worldX, worldY)
	}

	function dot(item: Landmark) {
		return {
			left: (item.x / valleyWorld.width) * 100,
			top: (item.y / valleyWorld.height) * 100
		}
	}
</script>

<div class="vv-minimap">
	<button class="vv-radar" type="button" aria-label="Geser kamera lewat minimap" onclick={jump}>
		<svg viewBox="0 0 360 240" aria-hidden="true">
			<rect width="360" height="240" rx="8" fill="var(--meadow)" />
			<ellipse cx="70" cy="70" rx="80" ry="36" fill="var(--hill-mid)" />
			<ellipse cx="200" cy="64" rx="100" ry="40" fill="var(--hill-far)" />
			<ellipse cx="310" cy="78" rx="70" ry="32" fill="var(--hill-mid)" />
			<path
				d="M-8 150 C40 132 80 176 140 156 C190 140 210 138 250 162 C290 184 320 150 372 166 L372 198 C320 186 280 214 230 196 C180 178 150 210 100 192 C50 176 10 198 -8 186 Z"
				fill="var(--river)"
			/>
			<path
				d="M-4 168 C50 156 90 188 150 170 C210 152 250 160 320 176"
				fill="none"
				stroke="var(--river-foam)"
				stroke-width="3"
				stroke-linecap="round"
				opacity="0.8"
			/>
		</svg>
	</button>
	{#if frame}
		<div
			class="vv-radar-frame"
			style:left="{frame.left}%"
			style:top="{frame.top}%"
			style:width="{frame.width}%"
			style:height="{frame.height}%"
		></div>
	{/if}
	{#each landmarks as item (item.id)}
		{@const spot = dot(item)}
		<button
			class="vv-radar-dot"
			class:is-current={currentId === item.id}
			type="button"
			style:left="{spot.left}%"
			style:top="{spot.top}%"
			style:--accent={item.accent}
			aria-label="Lompat ke {item.name}"
			onclick={() => onPick(item.id)}
		></button>
	{/each}
</div>
