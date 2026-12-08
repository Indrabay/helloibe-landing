<script lang="ts">
	import { posts } from '$lib/site'
	import type { Stop } from './data'
	import Previews from './Previews.svelte'

	let { place, onClose }: { place: Stop; onClose: () => void } = $props()

	let closeBtn = $state<HTMLButtonElement | null>(null)
	let bodyEl = $state<HTMLDivElement | null>(null)
	let tool = $state<string | null>(null)

	const stackNote: Record<string, string> = {
		Go: 'Layanan inti. Cepat, dan cukup kecil untuk dirawat sendiri.',
		Gin: 'Router HTTP untuk API.',
		PostgreSQL: 'Data yang disimpan dengan tenang.',
		SvelteKit: 'Antarmuka, routing, dan halaman.',
		'Svelte 5': 'Runes untuk state di UI.',
		'Tailwind CSS': 'Gaya yang tetap ringan.',
		Python: 'Layanan pendamping di samping Go.',
		FastAPI: 'API kecil untuk pekerjaan yang lebih enak ditulis di Python.'
	}

	const kicker: Record<Stop['id'], string> = {
		studio: 'text-[#a56b32]',
		homa: 'text-[#c46a42]',
		sedia: 'text-[#1f7a4d]',
		undangan: 'text-[#c45c78]',
		blog: 'text-[#3d6d8c]',
		plot: 'text-[#a56b32]'
	}

	const recent = $derived(posts.slice(0, 4))
	const activeNote = $derived(tool ? stackNote[tool] : null)

	$effect(() => {
		place.id
		tool = place.id === 'studio' ? place.stack[0] : null
		queueMicrotask(() => {
			if (bodyEl) bodyEl.scrollTop = 0
			closeBtn?.focus()
		})
	})

	function trap(event: KeyboardEvent) {
		if (event.key !== 'Tab') return
		const root = (event.currentTarget as HTMLElement).closest('[data-planet-drawer]')
		if (!root) return
		const nodes = [...root.querySelectorAll<HTMLElement>('a, button')].filter(
			(node) => !node.hasAttribute('disabled')
		)
		if (nodes.length === 0) return
		const first = nodes[0]
		const last = nodes[nodes.length - 1]
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault()
			last.focus()
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault()
			first.focus()
		}
	}
</script>

<button class="fixed inset-0 z-30 cursor-default bg-sky-950/20" aria-label="Tutup detail" onclick={onClose}
></button>

<div
	class="sheet-in fixed z-40 flex flex-col border border-white/70 bg-[rgb(255_252_246/0.95)] text-[#1c3330] shadow-[0_18px_50px_rgb(20_50_30/0.18)] backdrop-blur-xl max-md:inset-x-0 max-md:bottom-0 max-md:max-h-[74dvh] max-md:rounded-t-[1.7rem] md:inset-y-3 md:right-3 md:w-[min(100%-1.5rem,420px)] md:rounded-[1.7rem]"
	role="dialog"
	aria-modal="true"
	aria-labelledby="planet-drawer-title"
	data-planet-drawer
	tabindex="-1"
	onkeydown={trap}
>
	<div class="flex items-start gap-3 px-4 pt-4">
		<img
			class="h-16 w-16 shrink-0 object-contain drop-shadow-[0_8px_8px_rgb(20_40_20/0.16)]"
			src={place.sprite}
			alt=""
			draggable="false"
		/>
		<div class="min-w-0 flex-1">
			<p class="display m-0 text-[0.72rem] font-bold tracking-wide uppercase {kicker[place.id]}">{place.status}</p>
			<h2 id="planet-drawer-title" class="display m-0 mt-0.5 text-[1.45rem] leading-tight font-bold">
				{place.name}
			</h2>
		</div>
		<button
			bind:this={closeBtn}
			class="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-xl leading-none text-[#335066] shadow-sm"
			type="button"
			onclick={onClose}
			aria-label="Tutup detail"
		>
			×
		</button>
	</div>

	<div bind:this={bodyEl} class="mt-3 flex flex-col gap-4 overflow-y-auto px-4 pt-1 pb-5">
		<p class="m-0 text-[0.98rem] leading-relaxed">{place.summary}</p>

		{#if place.id === 'studio'}
			<div>
				<h3 class="display m-0 mb-2 text-sm font-bold">Di luar layar</h3>
				<ul class="m-0 grid list-none gap-1.5 p-0 text-[0.92rem]">
					{#each place.details as line (line)}
						<li class="rounded-xl bg-white/70 px-3 py-2">{line}</li>
					{/each}
				</ul>
			</div>
			<div>
				<h3 class="display m-0 mb-2 text-sm font-bold">Stack & arsitektur</h3>
				<div class="flex flex-wrap gap-1.5">
					{#each place.stack as name (name)}
						<button
							type="button"
							class="display rounded-full px-3 py-1 text-sm font-bold {tool === name
								? 'bg-[#1f7a4d] text-white'
								: 'bg-white text-[#1f7a4d]'}"
							aria-pressed={tool === name}
							onclick={() => (tool = name)}
						>
							{name}
						</button>
					{/each}
				</div>
				{#if activeNote}
					<p class="m-0 mt-2 rounded-2xl bg-[#e7f6ea] px-3 py-2 text-sm">{activeNote}</p>
				{/if}
			</div>
		{:else if place.id === 'homa' || place.id === 'sedia' || place.id === 'undangan'}
			<Previews kind={place.id} />
		{:else if place.id === 'blog'}
			<div>
				<h3 class="display m-0 mb-2 text-sm font-bold">Catatan terbaru</h3>
				{#if recent.length === 0}
					<div class="rounded-2xl bg-white/80 px-3 py-3">
						<p class="m-0 text-sm">Belum ada tulisan. Pavilion-nya sudah berdiri di seberang jembatan.</p>
					</div>
				{:else}
					<ul class="m-0 grid list-none gap-2 p-0">
						{#each recent as post (post.slug)}
							<li class="rounded-2xl bg-white/80 px-3 py-2">
								<a class="display font-bold text-[#3d6d8c] no-underline" href="/blog#{post.slug}">{post.title}</a>
								<p class="m-0 mt-1 text-sm text-[#4d645c]">{post.excerpt}</p>
							</li>
						{/each}
					</ul>
				{/if}
			</div>
		{:else}
			<div class="rounded-2xl border border-dashed border-[#c4a574] bg-[#f8f1e2] px-3 py-3">
				<p class="display m-0 text-sm font-bold tracking-wide text-[#a56b32] uppercase">Coming Soon</p>
				<p class="m-0 mt-1 text-sm">Pagarnya sudah berdiri. Bangunannya menyusul kalau jalurnya sudah jelas.</p>
			</div>
		{/if}

		{#if place.id !== 'studio' && place.id !== 'plot' && place.details.length > 0}
			<div>
				<h3 class="display m-0 mb-2 text-sm font-bold">Yang bisa dilakukan</h3>
				<ul class="m-0 grid list-none gap-1.5 p-0 text-[0.92rem]">
					{#each place.details as line (line)}
						<li class="rounded-xl bg-white/70 px-3 py-2">{line}</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if place.id !== 'studio' && place.stack.length > 0}
			<div>
				<h3 class="display m-0 mb-2 text-sm font-bold">Teknologi</h3>
				<ul class="m-0 flex list-none flex-wrap gap-1.5 p-0">
					{#each place.stack as name (name)}
						<li class="display rounded-full bg-white px-3 py-1 text-sm font-bold text-[#1f7a4d]">{name}</li>
					{/each}
				</ul>
			</div>
		{/if}

		{#if place.links.length > 0}
			<div class="flex flex-wrap gap-2">
				{#each place.links as link, index (link.label)}
					<a
						class="display rounded-full px-3.5 py-2 text-sm font-bold no-underline {index === 0
							? 'bg-[#1f7a4d] text-white'
							: 'bg-white text-[#1f7a4d]'}"
						href={link.href}
						target={link.external ? '_blank' : undefined}
						rel={link.external ? 'noopener noreferrer' : undefined}
					>
						{link.label}
					</a>
				{/each}
			</div>
		{/if}
	</div>
</div>
