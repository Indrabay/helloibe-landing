<script lang="ts">
	import type { Landmark } from '$lib/data/landmarks'

	let { landmark, left, top }: { landmark: Landmark; left: number; top: number } = $props()
</script>

<div class="vv-tip" style:left="{left}px" style:top="{top}px" role="tooltip">
	<p class="vv-eyebrow">{landmark.place}</p>
	<p class="font-display mt-1 text-lg font-bold leading-tight">{landmark.name}</p>
	<p class="vv-badge mt-2">{landmark.badge}</p>
	<p class="vv-copy mt-2 text-sm">{landmark.blurb}</p>
</div>
