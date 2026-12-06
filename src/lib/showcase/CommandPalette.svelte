<script lang="ts">
	import { goto } from '$app/navigation'
	import { landmarks, valleyContacts } from '$lib/data/landmarks'
	import { tick } from 'svelte'

	let {
		onPick,
		onCopyEmail,
		onClose
	}: {
		onPick: (id: string) => void
		onCopyEmail: () => void
		onClose: () => void
	} = $props()

	let query = $state('')
	let active = $state(0)
	let inputEl = $state<HTMLInputElement | null>(null)
	let listEl = $state<HTMLDivElement | null>(null)

	type Command = {
		id: string
		group: string
		label: string
		hint: string
		run: () => void
	}

	function go(href: string) {
		onClose()
		void goto(href)
	}

	const items = $derived.by(() => {
		const commands: Command[] = [
			...landmarks.map((item) => ({
				id: item.id,
				group: 'Di lembah',
				label: item.name,
				hint: `Lompat ke ${item.place}. ${item.blurb}`,
				run: () => onPick(item.id)
			})),
			{
				id: 'home',
				group: 'Menuju',
				label: 'Home',
				hint: 'Kembali ke beranda',
				run: () => go('/')
			},
			{
				id: 'kontak',
				group: 'Menuju',
				label: 'Kontak',
				hint: 'Buka gubuk di tepi sungai',
				run: () => onPick('studio')
			},
			...valleyContacts.map((contact) => {
				const address = contact.href.replace('mailto:', '')
				if (contact.href.startsWith('mailto:')) {
					return {
						id: 'email',
						group: 'Kontak',
						label: 'Salin email',
						hint: address,
						run: () => {
							onCopyEmail()
							onClose()
						}
					}
				}
				return {
					id: contact.label,
					group: 'Kontak',
					label: contact.label,
					hint: address,
					run: () => {
						onClose()
						window.open(contact.href, '_blank', 'noopener,noreferrer')
					}
				}
			})
		]
		const q = query.trim().toLowerCase()
		if (!q) return commands
		return commands.filter((command) => `${command.label} ${command.hint}`.toLowerCase().includes(q))
	})

	const selected = $derived(items[Math.min(active, Math.max(items.length - 1, 0))] ?? null)

	$effect(() => {
		query
		active = 0
	})

	$effect(() => {
		void tick().then(() => inputEl?.focus())
	})

	$effect(() => {
		active
		items.length
		listEl?.querySelector<HTMLElement>('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' })
	})

	function onKeydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault()
			active = Math.min(items.length - 1, active + 1)
		} else if (event.key === 'ArrowUp') {
			event.preventDefault()
			active = Math.max(0, active - 1)
		} else if (event.key === 'Enter' && selected) {
			event.preventDefault()
			selected.run()
		}
	}
</script>

<div class="vv-overlay vv-top">
	<button class="vv-scrim" type="button" tabindex="-1" aria-label="Tutup pencarian" onclick={onClose}></button>
	<div class="vv-palette-wrap">
		<div
			class="vv-palette"
			role="dialog"
			aria-modal="true"
			aria-label="Command palette"
		>
			<input
				bind:this={inputEl}
				bind:value={query}
				class="vv-search"
				placeholder="Cari landmark, halaman, atau kontak"
				aria-label="Cari"
				onkeydown={onKeydown}
			/>
			<div class="max-h-[50vh] overflow-y-auto p-2" bind:this={listEl} role="listbox">
				{#if items.length === 0}
					<p class="vv-muted px-2 py-6 text-center">Tidak ada yang cocok.</p>
				{/if}
				{#each items as item, index (item.id)}
					{#if index === 0 || items[index - 1].group !== item.group}
						<p class="vv-group-label">{item.group}</p>
					{/if}
					<button
						class="vv-option"
						type="button"
						role="option"
						aria-selected={selected?.id === item.id}
						onpointerenter={() => (active = index)}
						onclick={() => item.run()}
					>
						<span class="font-display font-bold">{item.label}</span>
						<small>{item.hint}</small>
					</button>
				{/each}
			</div>
			<p class="vv-muted border-t border-[var(--valley-line)] px-3 py-2">
				↑↓ pilih · Enter buka · Esc tutup
			</p>
		</div>
	</div>
</div>
