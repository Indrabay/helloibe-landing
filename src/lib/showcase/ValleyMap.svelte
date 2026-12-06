<script lang="ts">
	import { landmarks, valleyWorld } from '$lib/data/landmarks'

	let { hoveredId = null, selectedId = null }: { hoveredId?: string | null; selectedId?: string | null } =
		$props()

	const homa = landmarks.find((item) => item.id === 'homa')!
	const sedia = landmarks.find((item) => item.id === 'sedia')!
	const undangan = landmarks.find((item) => item.id === 'undangan')!
	const blog = landmarks.find((item) => item.id === 'blog')!
	const studio = landmarks.find((item) => item.id === 'studio')!

	const river =
		'M-80 1660 C 260 1520 560 1820 980 1680 C 1380 1550 1560 1520 1900 1680 C 2300 1860 2620 1600 3040 1720 C 3320 1800 3500 1680 3720 1740 L 3720 1980 C 3320 1880 2920 2080 2480 1960 C 2060 1840 1760 2060 1320 1940 C 900 1820 520 2040 180 1900 C 20 1840 -80 1920 -80 1880 Z'

	const farTrees = [
		{ x: 70, y: 1200, s: 0.9 },
		{ x: 190, y: 1100, s: 1.15 },
		{ x: 340, y: 1240, s: 0.85 },
		{ x: 500, y: 1080, s: 1.25 },
		{ x: 660, y: 1160, s: 0.8 },
		{ x: 1180, y: 1060, s: 0.9 },
		{ x: 1460, y: 1020, s: 1.05 },
		{ x: 1640, y: 1100, s: 0.72 },
		{ x: 2140, y: 1040, s: 1.1 },
		{ x: 2340, y: 1120, s: 0.82 },
		{ x: 2520, y: 1000, s: 0.95 },
		{ x: 3080, y: 1100, s: 1.15 },
		{ x: 3280, y: 1020, s: 0.9 },
		{ x: 3480, y: 1160, s: 1.05 },
		{ x: 400, y: 1360, s: 0.7 }
	]

	const nearTrees = [
		{ x: 140, y: 2140, s: 1.4 },
		{ x: 360, y: 2280, s: 1.15 },
		{ x: 760, y: 2260, s: 1 },
		{ x: 2080, y: 2240, s: 1.2 },
		{ x: 2480, y: 2140, s: 1.05 },
		{ x: 3180, y: 2200, s: 1.35 },
		{ x: 3460, y: 2060, s: 1.15 }
	]

	const riverTrees = [
		{ x: 160, y: 1588, s: 1.2, d: 6.4 },
		{ x: 430, y: 2010, s: 1.45, d: 7.6 },
		{ x: 690, y: 1570, s: 1.05, d: 5.8 },
		{ x: 1620, y: 2088, s: 1.25, d: 8.2 },
		{ x: 2140, y: 1564, s: 1.12, d: 6.9 },
		{ x: 2520, y: 2070, s: 1.35, d: 7.2 },
		{ x: 3080, y: 1596, s: 1.18, d: 5.6 },
		{ x: 3460, y: 1888, s: 1.22, d: 8.4 }
	]

	const bushes = [
		{ x: 700, y: 1500, s: 0.85 },
		{ x: 1540, y: 1520, s: 0.7 },
		{ x: 2240, y: 1470, s: 0.9 },
		{ x: 3040, y: 1500, s: 0.75 },
		{ x: 1760, y: 2100, s: 0.85 }
	]

	const flowerColors = ['#f4a7b9', '#fff7fb', '#f0b429', '#f7c1d0', '#ffffff', '#d7f5e8']
	const flowers = [
		[-156, 96],
		[-118, 118],
		[-78, 88],
		[-40, 124],
		[8, 98],
		[48, 128],
		[92, 90],
		[132, 120],
		[168, 96]
	]

	const reeds = [180, 320, 470, 1760, 1960, 2280, 2580, 3040, 3320, 3500]

	const petals = [
		{ x: 240, y: 820, d: 18, delay: -2, rot: -32, c: '#f4a7b9' },
		{ x: 520, y: 980, d: 22, delay: -8, rot: 18, c: '#fff6ea' },
		{ x: 860, y: 760, d: 16, delay: -4, rot: -12, c: '#c8efd4' },
		{ x: 1240, y: 900, d: 24, delay: -11, rot: 24, c: '#f7c1d0' },
		{ x: 1680, y: 780, d: 19, delay: -1, rot: -20, c: '#fff6ea' },
		{ x: 2060, y: 960, d: 21, delay: -7, rot: 8, c: '#f4a7b9' },
		{ x: 2480, y: 840, d: 17, delay: -13, rot: -26, c: '#d7f5e8' },
		{ x: 2920, y: 920, d: 23, delay: -5, rot: 14, c: '#fff6ea' },
		{ x: 3320, y: 800, d: 20, delay: -9, rot: -8, c: '#f4a7b9' }
	]

	const fireflies = [
		{ x: 480, y: 1720, d: 5.4, delay: 0 },
		{ x: 760, y: 1880, d: 6.8, delay: -1.4 },
		{ x: 1120, y: 1660, d: 4.8, delay: -2.2 },
		{ x: 1540, y: 1900, d: 7.2, delay: -0.6 },
		{ x: 1980, y: 1740, d: 5.8, delay: -3 },
		{ x: 2360, y: 1960, d: 6.4, delay: -1.8 },
		{ x: 2780, y: 1680, d: 5.1, delay: -2.8 },
		{ x: 3180, y: 1860, d: 7.6, delay: -0.8 },
		{ x: 680, y: 1460, d: 6.2, delay: -3.4 },
		{ x: 2500, y: 1420, d: 5.6, delay: -1.1 }
	]

	const ripples = [
		{ x: 420, y: 1740, d: 4.2, delay: 0 },
		{ x: 860, y: 1788, d: 5.1, delay: -1 },
		{ x: 1280, y: 1704, d: 4.6, delay: -2 },
		{ x: 1760, y: 1760, d: 5.4, delay: -0.5 },
		{ x: 2140, y: 1848, d: 4.8, delay: -1.6 },
		{ x: 2680, y: 1780, d: 5.6, delay: -2.4 },
		{ x: 3220, y: 1768, d: 4.4, delay: -0.8 }
	]

	const pads = [
		{ x: 980, y: 1720, s: 1 },
		{ x: 1680, y: 1740, s: 0.85 },
		{ x: 2100, y: 1820, s: 0.75 },
		{ x: 2480, y: 1860, s: 0.9 }
	]

	function hot(id: string) {
		return hoveredId === id || selectedId === id
	}
</script>

{#snippet canopy(scale: number)}
	<g transform="scale({scale})">
		<rect x="-7" y="-46" width="14" height="50" rx="5" fill="var(--trunk)" />
		<rect x="-3" y="-42" width="4" height="40" rx="2" fill="#e6c7a4" opacity="0.35" />
		<ellipse cx="2" cy="-58" rx="54" ry="20" fill="#0c3b28" opacity="0.28" />
		<ellipse cx="0" cy="-70" rx="50" ry="34" fill="var(--tree-dark)" />
		<ellipse cx="-20" cy="-88" rx="32" ry="24" fill="var(--tree-mid)" />
		<ellipse cx="18" cy="-96" rx="26" ry="20" fill="var(--tree-light)" />
		<ellipse cx="-8" cy="-108" rx="14" ry="8" fill="#e9fff3" opacity="0.42" />
		<ellipse cx="22" cy="-78" rx="12" ry="7" fill="#083322" opacity="0.2" />
	</g>
{/snippet}

{#snippet bloom(color: string)}
	<g>
		<path d="M0 4 C2 -14 1 -24 0 -34" stroke="var(--reed)" stroke-width="1.8" fill="none" stroke-linecap="round" />
		<circle cx="-5" cy="-32" r="5.2" fill={color} />
		<circle cx="5.5" cy="-33" r="4.4" fill={color} opacity="0.88" />
		<circle cx="0" cy="-38" r="4.2" fill="#fff" opacity="0.92" />
		<circle cx="0" cy="-34" r="2.1" fill="#f0b429" />
	</g>
{/snippet}

{#snippet reed()}
	<g>
		<path d="M0 0 C2 -18 8 -32 2 -48" stroke="var(--reed)" stroke-width="2.3" fill="none" stroke-linecap="round" />
		<path d="M1 -4 C-8 -20 -3 -34 -9 -46" stroke="var(--tree-mid)" stroke-width="1.7" fill="none" stroke-linecap="round" />
		<path d="M-1 -2 C7 -16 11 -28 8 -42" stroke="var(--tree-light)" stroke-width="1.5" fill="none" stroke-linecap="round" />
	</g>
{/snippet}

{#snippet beacon(y: number, rx = 108)}
	<g class="beacon" transform="translate(0 {y})">
		<ellipse rx={rx} ry={rx * 0.16} fill="rgb(16 185 129 / 0.14)" />
		<ellipse rx={rx} ry={rx * 0.16} fill="none" stroke="#10b981" stroke-width="2.6" opacity="0.55" />
		<ellipse class="pulse" rx={rx} ry={rx * 0.16} fill="none" stroke="#10b981" stroke-width="2.8" />
		<ellipse class="pulse late" rx={rx} ry={rx * 0.16} fill="none" stroke="#6ee7b7" stroke-width="2" />
	</g>
{/snippet}

<svg
	viewBox="0 0 {valleyWorld.width} {valleyWorld.height}"
	width="100%"
	height="100%"
	role="img"
	aria-label="Ilustrasi helloibe Valley: rumah keluarga, warung, taman perayaan, dan gubuk di tepi sungai"
>
	<defs>
		<linearGradient id="vv-sky" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="var(--sky-top)" />
			<stop offset="100%" stop-color="var(--sky-bot)" />
		</linearGradient>
		<linearGradient id="vv-water" x1="0" y1="0" x2="0" y2="1">
			<stop offset="0%" stop-color="var(--river)" />
			<stop offset="48%" stop-color="var(--river-deep)" />
			<stop offset="100%" stop-color="var(--river)" />
		</linearGradient>
		<linearGradient id="vv-sheen" x1="0" y1="0" x2="1" y2="0">
			<stop offset="0%" stop-color="#ffffff" stop-opacity="0" />
			<stop offset="45%" stop-color="#ffffff" stop-opacity="0.85" />
			<stop offset="100%" stop-color="#ffffff" stop-opacity="0" />
		</linearGradient>
		<pattern class="ripples" id="vv-ripples" width="120" height="36" patternUnits="userSpaceOnUse">
			<path d="M0 18 Q30 8 60 18 T120 18" fill="none" stroke="#f4fcff" stroke-width="2.4" opacity="0.55" />
			<path d="M0 28 Q30 20 60 28 T120 28" fill="none" stroke="#ffffff" stroke-width="1.4" opacity="0.35" />
		</pattern>
		<filter id="vv-glow" x="-90%" y="-90%" width="280%" height="280%">
			<feGaussianBlur stdDeviation="7" result="blur" />
			<feMerge>
				<feMergeNode in="blur" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
		<filter id="vv-firefly" x="-150%" y="-150%" width="400%" height="400%">
			<feGaussianBlur stdDeviation="3.5" result="blur" />
			<feMerge>
				<feMergeNode in="blur" />
				<feMergeNode in="SourceGraphic" />
			</feMerge>
		</filter>
		<clipPath id="vv-river-clip">
			<path d={river} />
		</clipPath>
		<clipPath id="vv-awning">
			<path d="M-150 -28 L150 -28 L128 42 Q112 58 96 42 L80 42 Q64 58 48 42 L32 42 Q16 58 0 42 L-16 42 Q-32 58 -48 42 L-64 42 Q-80 58 -96 42 L-112 42 Q-128 58 -128 42 Z" />
		</clipPath>
	</defs>

	<rect width="3600" height="2400" fill="url(#vv-sky)" />

	<g class="sun">
		<circle cx="3040" cy="760" r="120" fill="var(--sun-halo)" />
		<circle cx="3040" cy="760" r="64" fill="var(--sun)" />
	</g>
	<g class="moon">
		<circle cx="3040" cy="760" r="52" fill="#f4f0dc" />
		<circle cx="3062" cy="744" r="42" fill="var(--sky-top)" />
	</g>
	<g class="stars">
		<circle cx="420" cy="640" r="2.2" fill="#f4f0dc" />
		<circle cx="880" cy="560" r="1.6" fill="#f4f0dc" />
		<circle cx="1500" cy="620" r="2" fill="#f4f0dc" />
		<circle cx="2100" cy="540" r="1.5" fill="#f4f0dc" />
		<circle cx="2600" cy="640" r="2.1" fill="#f4f0dc" />
		<circle cx="3400" cy="600" r="1.7" fill="#f4f0dc" />
	</g>

	<g fill="var(--cloud)">
		<g class="cloud c1">
			<ellipse cx="0" cy="0" rx="78" ry="28" />
			<ellipse cx="54" cy="-10" rx="52" ry="24" />
			<ellipse cx="-48" cy="-6" rx="40" ry="20" />
		</g>
		<g class="cloud c2">
			<ellipse cx="0" cy="0" rx="90" ry="30" />
			<ellipse cx="60" cy="-12" rx="48" ry="22" />
			<ellipse cx="-36" cy="-8" rx="36" ry="18" />
		</g>
	</g>

	<g class="bird b1" transform="translate(520 700)">
		<path d="M0 8 C6 -6 12 -6 18 8 C12 4 6 4 0 8 Z" fill="var(--bird)" />
	</g>
	<g class="bird b2" transform="translate(1680 660)">
		<path d="M0 8 C5 -5 10 -5 15 8 C10 4 5 4 0 8 Z" fill="var(--bird)" />
	</g>

	<g fill="var(--hill-far)">
		<ellipse cx="280" cy="1280" rx="640" ry="360" />
		<ellipse cx="1280" cy="1220" rx="820" ry="400" />
		<ellipse cx="2500" cy="1260" rx="900" ry="390" />
		<ellipse cx="3380" cy="1300" rx="520" ry="340" />
	</g>
	<g fill="var(--hill-mid)">
		<ellipse cx="760" cy="1400" rx="760" ry="340" />
		<ellipse cx="1960" cy="1380" rx="880" ry="360" />
		<ellipse cx="3000" cy="1420" rx="720" ry="320" />
	</g>

	{#each farTrees as tree, index (`far-${tree.x}`)}
		<g transform="translate({tree.x} {tree.y})" opacity="0.78">
			<g class="sway" style="--dur: {6.2 + (index % 5) * 0.9}s; --delay: {-index * 0.45}s">
				{@render canopy(tree.s)}
			</g>
		</g>
	{/each}

	<ellipse cx="1800" cy="1560" rx="1960" ry="460" fill="var(--meadow)" />
	<ellipse cx="900" cy="1480" rx="280" ry="46" fill="var(--meadow-deep)" opacity="0.35" />
	<ellipse cx="2300" cy="1520" rx="340" ry="40" fill="#fff" opacity="0.08" />
	<ellipse cx="1800" cy="2280" rx="2000" ry="460" fill="var(--bank)" />

	<path
		d="M80 1460 C 620 1360 1100 1540 1680 1440 C 2300 1330 2800 1500 3520 1400"
		fill="none"
		stroke="var(--path-edge)"
		stroke-width="46"
		stroke-linecap="round"
	/>
	<path
		d="M80 1460 C 620 1360 1100 1540 1680 1440 C 2300 1330 2800 1500 3520 1400"
		fill="none"
		stroke="var(--path)"
		stroke-width="30"
		stroke-linecap="round"
	/>
	<path
		d="M1340 1460 C 1260 1600 1460 1680 1340 1760"
		fill="none"
		stroke="var(--path)"
		stroke-width="26"
		stroke-linecap="round"
	/>

	{#each bushes as bush, index (`bush-${bush.x}`)}
		<g transform="translate({bush.x} {bush.y})">
			<g class="sway soft" style="--dur: {5.5 + index}s; --delay: {-index * 0.7}s">
				<g transform="scale({bush.s})">
					<ellipse cx="0" cy="0" rx="34" ry="16" fill="var(--tree-dark)" />
					<ellipse cx="-14" cy="-8" rx="18" ry="12" fill="var(--tree-mid)" />
					<ellipse cx="12" cy="-10" rx="16" ry="11" fill="var(--tree-light)" />
				</g>
			</g>
		</g>
	{/each}

	<path d={river} fill="url(#vv-water)" />
	<g clip-path="url(#vv-river-clip)">
		<rect class="current" x="-160" y="1500" width="4000" height="620" fill="url(#vv-ripples)" opacity="0.8" />
	</g>
	<path
		d="M40 1760 C 380 1660 720 1920 1140 1780 C 1560 1640 1880 1660 2260 1820 C 2660 1980 3020 1740 3680 1860 L 3680 1960 C 3200 1880 2800 2060 2360 1960 C 1960 1860 1680 2000 1280 1900 C 860 1800 480 1980 160 1880 Z"
		fill="var(--river-deep)"
		opacity="0.28"
	/>
	<path
		class="flow sheen"
		d="M-20 1748 C 340 1630 700 1888 1120 1748 C 1560 1610 1900 1630 2280 1790 C 2680 1950 3040 1690 3640 1810"
		fill="none"
		stroke="url(#vv-sheen)"
		stroke-width="18"
		stroke-linecap="round"
		stroke-dasharray="36 150"
	/>
	<path
		class="flow"
		d="M-20 1760 C 340 1640 700 1900 1120 1760 C 1560 1620 1900 1640 2280 1800 C 2680 1960 3040 1700 3640 1820"
		fill="none"
		stroke="var(--river-foam)"
		stroke-width="5"
		stroke-linecap="round"
		stroke-dasharray="12 22"
	/>
	<path
		class="flow slow"
		d="M40 1840 C 420 1740 780 1960 1240 1840 C 1680 1720 2100 1760 2520 1900 C 3000 2040 3300 1840 3680 1900"
		fill="none"
		stroke="var(--river-foam)"
		stroke-width="3"
		stroke-linecap="round"
		stroke-dasharray="8 26"
		opacity="0.75"
	/>
	{#each ripples as ripple, index (`ripple-${index}`)}
		<g transform="translate({ripple.x} {ripple.y})">
			<ellipse
				class="ripple"
				rx="22"
				ry="7"
				fill="none"
				stroke="var(--river-foam)"
				stroke-width="2"
				style="--dur: {ripple.d}s; --delay: {ripple.delay}s"
			/>
		</g>
	{/each}
	{#each pads as pad, index (`pad-${pad.x}`)}
		<g transform="translate({pad.x} {pad.y})">
			<g class="pad" style="--delay: {-index * 0.6}s">
				<g transform="scale({pad.s})">
					<ellipse cx="0" cy="0" rx="22" ry="9" fill="#1f7a4d" />
					<ellipse cx="-4" cy="-2" rx="12" ry="5" fill="#3fa56c" />
					<path d="M0 0 L2 -16" stroke="#145c3e" stroke-width="1.4" />
				</g>
			</g>
		</g>
	{/each}
	<ellipse cx="760" cy="1800" rx="26" ry="12" fill="#8d7b70" />
	<ellipse cx="2480" cy="1860" rx="20" ry="10" fill="#9a887c" />

	<g transform="translate(1340 1760)">
		<path d="M-110 24 Q0 -16 110 24" fill="none" stroke="var(--wood-dark)" stroke-width="18" stroke-linecap="round" />
		<path d="M-110 16 Q0 -22 110 16" fill="none" stroke="var(--wood)" stroke-width="10" stroke-linecap="round" />
		<path d="M-92 8 Q0 -26 92 8" fill="none" stroke="#f3e2c4" stroke-width="2" stroke-linecap="round" opacity="0.7" />
		<rect x="-104" y="18" width="8" height="28" rx="2" fill="var(--trunk)" />
		<rect x="96" y="18" width="8" height="28" rx="2" fill="var(--trunk)" />
	</g>

	<g transform="translate({homa.x} {homa.y})">
		{@render beacon(140, 118)}
		<g class="mark" class:is-hot={hot('homa')}>
			<ellipse cx="6" cy="132" rx="146" ry="16" fill="#042018" opacity="0.16" />
			<g stroke="#c4a574" stroke-width="3.2" stroke-linecap="round" fill="none">
				<path d="M-168 96 v36 M-140 96 v36 M-168 110 h28" />
				<path d="M150 100 v32 M178 100 v32 M150 114 h28" />
			</g>
			<rect x="72" y="-150" width="22" height="54" rx="3" fill="#b56552" />
			<rect x="72" y="-150" width="8" height="54" fill="#8d4638" />
			<rect x="64" y="-160" width="38" height="14" rx="3" fill="#6e382e" />
			<rect x="64" y="-160" width="38" height="5" rx="2" fill="#e7b2a4" />
			<circle class="smoke" cx="84" cy="-174" r="9" fill="var(--cloud)" />
			<circle class="smoke late" cx="100" cy="-186" r="6.5" fill="var(--cloud)" />
			<path d="M-150 4 L6 -132 L162 4 Z" fill="#e07a62" />
			<path d="M-150 4 L6 -132 L6 -112 L-136 8 Z" fill="#c45c48" />
			<path d="M6 -132 L162 4 L146 4 L6 -114 Z" fill="#f3b2a4" opacity="0.8" />
			<path d="M-118 -16 L6 -112 L128 -16" fill="none" stroke="#a84b3c" stroke-width="2.4" opacity="0.55" />
			<path d="M-18 -108 L6 -132 L24 -110 L6 -100 Z" fill="#fff" opacity="0.55" />
			<path d="M-112 0 h224 v120 a18 18 0 0 1 -18 18 h-188 a18 18 0 0 1 -18 -18 z" fill="var(--wall)" />
			<path d="M36 0 h76 v138 h-58 a18 18 0 0 1 -18 -18 z" fill="var(--wall-shade)" />
			<path d="M-112 0 h26 v138 h-8 a18 18 0 0 1 -18 -18 z" fill="#fff" opacity="0.28" />
			<path d="M-24 48 h44 v88 h-44 z" fill="#6b3f2a" />
			<path d="M-24 48 q22 -26 44 0 v88 h-44 z" fill="#8a5340" />
			<path d="M-16 62 q14 -14 28 0" fill="none" stroke="#f0b429" stroke-width="3" opacity="0.7" />
			<circle cx="12" cy="100" r="3.4" fill="#f0b429" />
			<rect x="-36" y="128" width="68" height="8" rx="3" fill="#eadcc4" />
			<rect x="-46" y="136" width="88" height="8" rx="3" fill="#d9c6a6" />
			<g filter="url(#vv-glow)">
				<ellipse cx="-64" cy="40" rx="30" ry="24" fill="#f6c56b" opacity="0.45" />
				<ellipse cx="72" cy="40" rx="30" ry="24" fill="#f8d48a" opacity="0.4" />
				<rect class="win" x="-86" y="20" width="46" height="40" rx="6" fill="#f6c56b" />
				<rect class="win" x="50" y="20" width="46" height="40" rx="6" fill="#f8d48a" />
			</g>
			<path d="M-63 20 v40 M-86 40 h46 M73 20 v40 M50 40 h46" stroke="#a86b32" stroke-width="2.3" />
			<rect x="-80" y="24" width="12" height="8" rx="2" fill="#fff" opacity="0.55" />
			<rect x="56" y="24" width="12" height="8" rx="2" fill="#fff" opacity="0.5" />
			<rect x="-92" y="66" width="58" height="12" rx="4" fill="var(--wood-dark)" />
			<circle cx="-76" cy="62" r="5.5" fill="#f4a7b9" />
			<circle cx="-62" cy="58" r="5" fill="#fff" />
			<circle cx="-50" cy="62" r="4.6" fill="#f0b429" />
			<rect x="132" y="78" width="8" height="52" rx="2" fill="var(--trunk)" />
			<rect x="120" y="64" width="34" height="20" rx="5" fill="#e07a6a" />
			<rect x="126" y="69" width="16" height="8" rx="2" fill="#fff" opacity="0.4" />
			<g class="plane">
				<path d="M156 -128 L210 -106 L164 -98 L176 -74 Z" fill="#f7fffb" stroke="var(--valley-emerald)" stroke-width="2" />
			</g>
		</g>
	</g>

	<g transform="translate({sedia.x} {sedia.y})">
		{@render beacon(136, 124)}
		<g class="mark" class:is-hot={hot('sedia')}>
			<ellipse cx="0" cy="130" rx="150" ry="16" fill="#042018" opacity="0.14" />
			<rect x="-118" y="8" width="236" height="92" rx="10" fill="#f4ead8" />
			<rect x="28" y="8" width="90" height="92" fill="#e4d3b8" />
			<rect x="-118" y="78" width="236" height="28" rx="6" fill="var(--wood)" />
			<rect x="-118" y="78" width="236" height="10" fill="#e7bf86" />
			<g clip-path="url(#vv-awning)">
				<rect x="-160" y="-28" width="320" height="90" fill="#0f9f72" />
				<g fill="#f4fff9">
					<rect x="-132" y="-28" width="26" height="90" />
					<rect x="-72" y="-28" width="26" height="90" />
					<rect x="-12" y="-28" width="26" height="90" />
					<rect x="48" y="-28" width="26" height="90" />
					<rect x="108" y="-28" width="26" height="90" />
				</g>
				<rect x="-160" y="-28" width="320" height="16" fill="#0c7d5b" />
			</g>
			<path d="M-128 40 Q-112 56 -96 40 Q-80 56 -64 40 Q-48 56 -32 40 Q-16 56 0 40 Q16 56 32 40 Q48 56 64 40 Q80 56 96 40 Q112 56 128 40" fill="none" stroke="#0c7d5b" stroke-width="6" stroke-linecap="round" />
			<rect x="-58" y="-92" width="116" height="48" rx="8" fill="#6b3f2a" />
			<rect x="-58" y="-92" width="116" height="10" rx="4" fill="#8a5340" />
			<text x="0" y="-60" text-anchor="middle" fill="#fff8ee" font-family="Quicksand, sans-serif" font-size="26" font-weight="700">Sedia</text>
			<line x1="0" y1="-44" x2="0" y2="8" stroke="var(--trunk)" stroke-width="3" />
			<circle class="win" cx="0" cy="-6" r="7" fill="#f6c56b" filter="url(#vv-glow)" />
			<rect x="-92" y="22" width="18" height="34" rx="5" fill="#7ec8e3" />
			<rect x="-68" y="28" width="16" height="28" rx="5" fill="#f4a7b9" />
			<rect x="-46" y="18" width="18" height="38" rx="5" fill="#f0b429" />
			<rect x="18" y="16" width="14" height="40" rx="4" fill="#8fd4ee" />
			<g transform="translate(36 24)">
				<rect x="0" y="0" width="78" height="48" rx="7" fill="#1c332b" />
				<rect x="0" y="0" width="10" height="48" rx="4" fill="#142820" />
				<rect class="screen" x="8" y="6" width="62" height="20" rx="3" fill="#d9ffe8" />
				<text x="39" y="21" text-anchor="middle" fill="#145c3e" font-family="Quicksand, sans-serif" font-size="13" font-weight="700">Rp 36rb</text>
				<g fill="#10b981">
					<rect x="8" y="32" width="12" height="10" rx="2" />
					<rect x="24" y="32" width="12" height="10" rx="2" />
					<rect x="40" y="32" width="12" height="10" rx="2" />
				</g>
				<rect x="56" y="32" width="14" height="10" rx="2" fill="#f0b429" />
			</g>
			<g transform="translate(92 96)">
				<rect x="0" y="10" width="46" height="22" rx="3" fill="var(--wood-dark)" />
				<rect x="8" y="0" width="46" height="22" rx="3" fill="var(--wood)" />
				<rect x="8" y="0" width="46" height="6" fill="#e7c48a" />
			</g>
		</g>
	</g>

	<g transform="translate({undangan.x} {undangan.y})">
		{@render beacon(138, 132)}
		<g class="mark" class:is-hot={hot('undangan')}>
			<ellipse cx="0" cy="132" rx="168" ry="18" fill="#042018" opacity="0.12" />
			<path d="M-150 128 C-90 150 90 150 150 128 L120 128 C70 140 -70 140 -120 128 Z" fill="#cbb89a" opacity="0.85" />
			<path d="M-86 124 V36 C-86 -70 86 -70 86 36 V124" fill="none" stroke="#f6f1e4" stroke-width="16" stroke-linecap="round" />
			<path d="M-86 124 V36 C-86 -70 0 -92 0 -8" fill="none" stroke="#e7dcc8" stroke-width="6" stroke-linecap="round" />
			<path d="M-78 90 C-40 20 40 20 78 90" fill="none" stroke="var(--tree-mid)" stroke-width="3" />
			<g>
				<g transform="translate(-70 28)">{@render bloom('#f4a7b9')}</g>
				<g transform="translate(-36 -8)">{@render bloom('#fff')}</g>
				<g transform="translate(0 -46)">{@render bloom('#f7c1d0')}</g>
				<g transform="translate(38 -6)">{@render bloom('#f0b429')}</g>
				<g transform="translate(72 30)">{@render bloom('#f4a7b9')}</g>
			</g>
			<path d="M-170 18 Q0 -36 170 18" fill="none" stroke="var(--trunk)" stroke-width="2.4" />
			<g fill="#f6c56b" filter="url(#vv-glow)">
				<circle class="win" cx="-120" cy="6" r="5.5" />
				<circle class="win" cx="-60" cy="-8" r="5" />
				<circle class="win" cx="0" cy="-16" r="5.5" />
				<circle class="win" cx="60" cy="-8" r="5" />
				<circle class="win" cx="120" cy="6" r="5.5" />
			</g>
			<rect x="-46" y="8" width="92" height="112" rx="10" fill="#fffaf3" stroke="#e7d3a8" stroke-width="3" />
			<path d="M-46 28 H46 M-46 100 H46" stroke="#f4a7b9" stroke-width="1.4" opacity="0.8" />
			<text x="0" y="62" text-anchor="middle" fill="#d36b52" font-family="Quicksand, sans-serif" font-size="20" font-weight="700">A & R</text>
			<text x="0" y="84" text-anchor="middle" fill="#3d5c4e" font-family="Nunito, sans-serif" font-size="12">12 · 12</text>
			{#each flowers as spot, index (`flower-${spot[0]}`)}
				<g transform="translate({spot[0]} {spot[1]})">
					{@render bloom(flowerColors[index % flowerColors.length])}
				</g>
			{/each}
		</g>
	</g>

	<g transform="translate({blog.x} {blog.y})">
		{@render beacon(118, 112)}
		<g class="mark" class:is-hot={hot('blog')}>
			<ellipse cx="4" cy="112" rx="132" ry="16" fill="#042018" opacity="0.14" />
			<rect x="-118" y="78" width="70" height="12" rx="3" fill="var(--wood-dark)" />
			<rect x="-112" y="66" width="58" height="14" rx="2" fill="#f4e2c4" />
			<rect x="-106" y="54" width="50" height="14" rx="2" fill="#fffaf3" />
			<rect x="-100" y="42" width="44" height="14" rx="2" fill="#e7d3a8" />
			<rect x="-78" y="28" width="8" height="86" rx="2" fill="var(--trunk)" />
			<rect x="70" y="28" width="8" height="86" rx="2" fill="var(--trunk)" />
			<rect x="-96" y="18" width="192" height="78" rx="8" fill="#f7f1e4" />
			<rect x="36" y="18" width="60" height="78" fill="#e7dcc8" />
			<path d="M-112 22 L0 -78 L112 22 Z" fill="#c47b3a" />
			<path d="M-112 22 L0 -78 L0 -62 L-96 24 Z" fill="#a8642e" />
			<path d="M0 -78 L112 22 L98 22 L0 -60 Z" fill="#e0a86a" opacity="0.85" />
			<rect x="-8" y="-86" width="16" height="18" rx="2" fill="var(--wood-dark)" />
			<path d="M8 -80 h28 l-6 10 h-16 z" fill="#f4f7f2" stroke="#143028" stroke-width="1.4" />
			<rect x="-78" y="34" width="92" height="52" rx="4" fill="#fffaf3" stroke="#e7d3a8" stroke-width="2" />
			<path d="M-66 48 h68 M-66 58 h52 M-66 68 h60" stroke="#8a5a3c" stroke-width="2" stroke-linecap="round" opacity="0.55" />
			<rect class="win" x="28" y="36" width="46" height="28" rx="4" fill="#f6c56b" filter="url(#vv-glow)" />
			<path d="M36 46 h30 M36 54 h18" stroke="#a86b32" stroke-width="2" stroke-linecap="round" />
			<rect x="86" y="4" width="6" height="48" rx="2" fill="var(--trunk)" />
			<rect class="win" x="76" y="-12" width="26" height="18" rx="4" fill="#f6c56b" filter="url(#vv-glow)" />
			<circle cx="-96" cy="96" r="10" fill="#10b981" opacity="0.85" />
			<circle cx="-84" cy="102" r="8" fill="#3fa56c" />
		</g>
	</g>

	<g transform="translate(1080 1520)">
		<rect x="-8" y="-8" width="12" height="78" rx="3" fill="var(--trunk)" />
		<rect x="46" y="-8" width="12" height="78" rx="3" fill="var(--trunk)" />
		<rect x="-22" y="-46" width="92" height="42" rx="8" fill="var(--wood-dark)" />
		<text x="24" y="-28" text-anchor="middle" fill="#f6f1e4" font-family="Quicksand, sans-serif" font-size="14" font-weight="700">helloibe</text>
		<text x="24" y="-12" text-anchor="middle" fill="#e7d3a8" font-family="Quicksand, sans-serif" font-size="10">valley</text>
	</g>

	{#each reeds as x, index (x)}
		<g transform="translate({x} 1960)">
			<g class="sway soft" style="--dur: {4.8 + (index % 4) * 0.7}s; --delay: {-index * 0.35}s">
				{@render reed()}
			</g>
		</g>
	{/each}

	<g transform="translate({studio.x} {studio.y})">
		{@render beacon(112, 108)}
		<g class="mark" class:is-hot={hot('studio')}>
			<ellipse cx="8" cy="108" rx="128" ry="14" fill="#042018" opacity="0.18" />
			<rect x="-18" y="-156" width="36" height="156" rx="4" fill="var(--wood)" />
			<path d="M-18 -156 h36 M-18 -118 h36 M-18 -80 h36 M-18 -42 h36" stroke="var(--wood-dark)" stroke-width="3" />
			<rect x="-24" y="-18" width="8" height="52" fill="var(--trunk)" />
			<rect x="16" y="-18" width="8" height="52" fill="var(--trunk)" />
			<rect x="-96" y="-4" width="150" height="86" rx="8" fill="#f0d7b4" />
			<rect x="20" y="-4" width="34" height="86" fill="#e2c49a" />
			<path d="M-112 -6 L-16 -84 L78 -6 Z" fill="var(--wood-dark)" />
			<path d="M-112 -6 L-16 -84 L-26 -72 L-104 0 Z" fill="#6b412c" />
			<path d="M-16 -84 L78 -6 L64 -6 L-16 -70 Z" fill="#a87450" opacity="0.85" />
			<path d="M-30 22 h36 v60 h-36 z" fill="#6b3f2a" />
			<path d="M-30 22 q18 -18 36 0 v60 h-36 z" fill="#8a5340" />
			<circle cx="-2" cy="56" r="2.4" fill="#f0b429" />
			<g filter="url(#vv-glow)">
				<rect x="16" y="8" width="52" height="40" rx="5" fill="#b7f7d8" opacity="0.35" />
				<rect class="screen" x="20" y="12" width="44" height="28" rx="3" fill="#10281f" />
			</g>
			<path d="M26 18 h22 M26 24 h16 M26 30 h26" stroke="#5dffb0" stroke-width="2" stroke-linecap="round" />
			<path d="M18 40 h48 l6 6 h-60 z" fill="#d7c4a4" />
			<rect x="86" y="6" width="6" height="58" rx="2" fill="var(--trunk)" />
			<rect class="win" x="74" y="-10" width="30" height="22" rx="4" fill="#f6c56b" filter="url(#vv-glow)" />
			<g transform="translate(104 78)">
				<ellipse cx="0" cy="10" rx="18" ry="10" fill="#3f2a22" />
				<circle cx="14" cy="-1" r="8" fill="#3f2a22" />
				<path d="M8 -6 L9 -16 L15 -6 Z" fill="#3f2a22" />
				<path d="M16 -6 L21 -16 L22 -5 Z" fill="#3f2a22" />
				<circle cx="12" cy="-2" r="1.2" fill="#f6c56b" />
				<circle cx="17" cy="-2" r="1.2" fill="#f6c56b" />
			</g>
			<g transform="translate(-78 72)">
				<rect x="0" y="0" width="52" height="7" rx="2" fill="var(--wood-dark)" />
				<rect x="0" y="-12" width="52" height="7" rx="2" fill="var(--wood)" />
				<rect x="4" y="6" width="5" height="16" fill="var(--trunk)" />
				<rect x="42" y="6" width="5" height="16" fill="var(--trunk)" />
			</g>
		</g>
	</g>

	{#each riverTrees as tree, index (`river-${tree.x}`)}
		<g transform="translate({tree.x} {tree.y})">
			<g class="sway" style="--dur: {tree.d}s; --delay: {-index * 0.8}s">
				{@render canopy(tree.s)}
			</g>
		</g>
	{/each}

	{#each nearTrees as tree, index (`near-${tree.x}`)}
		<g transform="translate({tree.x} {tree.y})">
			<g class="sway" style="--dur: {7 + (index % 4) * 0.8}s; --delay: {-index * 0.55}s">
				{@render canopy(tree.s)}
			</g>
		</g>
	{/each}

	<g class="drift" aria-hidden="true">
		{#each petals as petal, index (`petal-${index}`)}
			<g transform="translate({petal.x} {petal.y})">
				<g class="petal" style="--dur: {petal.d}s; --delay: {petal.delay}s">
					<ellipse rx="8" ry="3.6" fill={petal.c} transform="rotate({petal.rot})" />
				</g>
			</g>
		{/each}
		<g class="night-life">
			{#each fireflies as bug, index (`fly-${index}`)}
				<g transform="translate({bug.x} {bug.y})">
					<g class="firefly" style="--dur: {bug.d}s; --delay: {bug.delay}s" filter="url(#vv-firefly)">
						<circle r="9" fill="#e7ff9a" opacity="0.35" />
						<circle r="2.6" fill="#f4ffc4" />
					</g>
				</g>
			{/each}
		</g>
	</g>
</svg>

<style>
	svg {
		display: block;
		overflow: visible;
	}

	.mark {
		transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
	}

	.mark.is-hot {
		transform: translateY(-12px);
	}

	.sway {
		transform-box: fill-box;
		transform-origin: center bottom;
		animation: sway var(--dur, 7s) ease-in-out infinite;
		animation-delay: var(--delay, 0s);
	}

	.sway.soft {
		animation-name: sway-soft;
	}

	.win,
	.screen {
		animation: glow 3.4s ease-in-out infinite;
	}

	.smoke {
		animation: smoke 4.2s ease-in-out infinite;
		transform-origin: center;
		transform-box: fill-box;
	}

	.smoke.late {
		animation-delay: 1.5s;
	}

	.flow {
		animation: flow 9s linear infinite;
	}

	.flow.slow {
		animation-duration: 14s;
	}

	.flow.sheen {
		animation-duration: 11s;
	}

	.ripple {
		transform-box: fill-box;
		transform-origin: center;
		animation: ripple var(--dur, 4.6s) ease-out infinite;
		animation-delay: var(--delay, 0s);
	}

	.pad {
		transform-box: fill-box;
		transform-origin: center;
		animation: bob 4.8s ease-in-out infinite;
		animation-delay: var(--delay, 0s);
	}

	.pulse {
		transform-box: fill-box;
		transform-origin: center;
		animation: beacon 2.8s ease-out infinite;
	}

	.pulse.late {
		animation-delay: 1.4s;
	}

	.ripples {
		animation: slide 8s linear infinite;
	}

	.petal {
		animation: fall var(--dur, 18s) linear infinite;
		animation-delay: var(--delay, 0s);
	}

	.firefly {
		animation: blink var(--dur, 6s) ease-in-out infinite;
		animation-delay: var(--delay, 0s);
	}

	.night-life {
		opacity: 0.28;
	}

	.plane {
		animation: floaty 5.5s ease-in-out infinite;
	}

	.c1 {
		transform: translate(520px, 690px);
		animation: drift1 80s ease-in-out infinite alternate both;
	}

	.c2 {
		transform: translate(1680px, 640px);
		animation: drift2 96s ease-in-out infinite alternate both;
	}

	.b1 {
		animation: fly1 34s linear infinite;
	}

	.b2 {
		animation: fly2 46s linear infinite;
	}

	.stars circle {
		animation: twinkle 4.6s ease-in-out infinite;
	}

	.stars circle:nth-child(2n) {
		animation-duration: 6.4s;
	}

	.moon,
	.stars {
		display: none;
	}

	@keyframes sway {
		0%,
		100% {
			transform: rotate(-1.6deg);
		}
		50% {
			transform: rotate(2.1deg);
		}
	}

	@keyframes sway-soft {
		0%,
		100% {
			transform: rotate(-2.4deg);
		}
		50% {
			transform: rotate(2.8deg);
		}
	}

	@keyframes glow {
		50% {
			opacity: 0.55;
		}
	}

	@keyframes smoke {
		0% {
			opacity: 0;
			transform: translateY(0) scale(0.7);
		}
		30% {
			opacity: 0.55;
		}
		100% {
			opacity: 0;
			transform: translateY(-30px) scale(1.35);
		}
	}

	@keyframes flow {
		to {
			stroke-dashoffset: -280;
		}
	}

	@keyframes ripple {
		0% {
			opacity: 0.15;
			transform: scale(0.7);
		}
		40% {
			opacity: 0.7;
		}
		100% {
			opacity: 0;
			transform: scale(1.8);
		}
	}

	@keyframes bob {
		50% {
			transform: translateY(5px) rotate(3deg);
		}
	}

	@keyframes beacon {
		0% {
			opacity: 0.7;
			transform: scale(0.62);
		}
		100% {
			opacity: 0;
			transform: scale(1.45);
		}
	}

	@keyframes slide {
		to {
			transform: translateX(120px);
		}
	}

	@keyframes fall {
		0% {
			opacity: 0;
			transform: translate(0, 0) rotate(-18deg);
		}
		12% {
			opacity: 0.9;
		}
		100% {
			opacity: 0;
			transform: translate(90px, 240px) rotate(36deg);
		}
	}

	@keyframes blink {
		0%,
		100% {
			opacity: 0.15;
			transform: translate(0, 0);
		}
		45% {
			opacity: 1;
			transform: translate(16px, -12px);
		}
		70% {
			opacity: 0.35;
			transform: translate(-10px, 8px);
		}
	}

	@keyframes floaty {
		50% {
			transform: translate(14px, -12px);
		}
	}

	@keyframes drift1 {
		from {
			transform: translate(520px, 690px);
		}
		to {
			transform: translate(640px, 706px);
		}
	}

	@keyframes drift2 {
		from {
			transform: translate(1680px, 640px);
		}
		to {
			transform: translate(1810px, 624px);
		}
	}

	@keyframes fly1 {
		from {
			transform: translate(420px, 700px);
		}
		to {
			transform: translate(2400px, 640px);
		}
	}

	@keyframes fly2 {
		from {
			transform: translate(2000px, 680px);
		}
		to {
			transform: translate(300px, 620px);
		}
	}

	@keyframes twinkle {
		50% {
			opacity: 0.25;
		}
	}

	@media (prefers-color-scheme: dark) {
		.sun {
			display: none;
		}

		.moon,
		.stars {
			display: block;
		}

		.night-life {
			opacity: 1;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.mark,
		.win,
		.screen,
		.smoke,
		.flow,
		.plane,
		.cloud,
		.bird,
		.sway,
		.petal,
		.firefly,
		.pulse,
		.ripple,
		.pad,
		.ripples,
		.stars circle {
			animation: none !important;
			transition: none !important;
		}
	}
</style>
