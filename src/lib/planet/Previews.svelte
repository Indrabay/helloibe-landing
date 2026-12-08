<script lang="ts">
	let { kind }: { kind: 'homa' | 'sedia' | 'undangan' } = $props()

	const rupiah = (amount: number) =>
		new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(
			amount
		)

	let homaTab = $state<'uang' | 'telegram'>('uang')
	let ledger = $state([
		{ name: 'Belanja dapur', amount: -186000 },
		{ name: 'Gaji mingguan', amount: 2500000 },
		{ name: 'Listrik', amount: -240000 }
	])
	let chat = $state([
		{ from: 'bot', text: 'Catat dengan format: makan 25000' },
		{ from: 'me', text: 'makan 25000' },
		{ from: 'bot', text: 'Tercatat. Makan · Rp25.000' }
	])
	const balance = $derived(1240000 + ledger.reduce((sum, row) => sum + row.amount, 0))

	function addMarket() {
		ledger = [{ name: 'Pasar minggu', amount: -85000 }, ...ledger]
	}

	function sendNote(text: string) {
		chat = [
			...chat,
			{ from: 'me', text },
			{ from: 'bot', text: `Tercatat. ${text}` }
		]
	}

	const goods = [
		{ id: 'indomie', name: 'Indomie', price: 3500 },
		{ id: 'teh', name: 'Teh botol', price: 5000 },
		{ id: 'telur', name: 'Telur', price: 28000 },
		{ id: 'beras', name: 'Beras 1kg', price: 16000 }
	]
	let qty = $state<Record<string, number>>({ indomie: 1, teh: 0, telur: 0, beras: 0 })
	let sediaTab = $state<'kasir' | 'stok' | 'laba'>('kasir')
	let gula = $state(12)
	const cartTotal = $derived(goods.reduce((sum, item) => sum + item.price * (qty[item.id] ?? 0), 0))
	const penjualan = $derived(cartTotal > 0 ? cartTotal : 486000)
	const modal = $derived(Math.round(penjualan * 0.62))

	const templates = [
		{ id: 'taman', name: 'Taman', wash: '#e7f6d8', ink: '#1f7a4d' },
		{ id: 'senja', name: 'Senja', wash: '#ffe8d2', ink: '#c46a42' },
		{ id: 'minimal', name: 'Minimal', wash: '#f7f3ea', ink: '#3d4a55' }
	]
	let templateId = $state('taman')
	let rsvp = $state<'hadir' | 'absen' | null>(null)
	const template = $derived(templates.find((item) => item.id === templateId) ?? templates[0])
	const days = Math.max(
		0,
		Math.ceil((new Date('2027-06-20T09:00:00+07:00').getTime() - Date.now()) / 86400000)
	)
</script>

<div class="rounded-2xl bg-white/75 p-3">
	<p class="display m-0 text-[0.68rem] font-bold tracking-wide text-[#5d746c] uppercase">Pratinjau</p>

	{#if kind === 'homa'}
		<div class="mt-2 flex gap-1 rounded-full bg-[#e7f3ea] p-1">
			{#each [{ id: 'uang', label: 'Keuangan' }, { id: 'telegram', label: 'Telegram' }] as tab (tab.id)}
				<button
					type="button"
					class="display flex-1 rounded-full px-2 py-1 text-sm font-bold {homaTab === tab.id
						? 'bg-white text-[#1f7a4d]'
						: 'text-[#3d6b56]'}"
					aria-pressed={homaTab === tab.id}
					onclick={() => (homaTab = tab.id as 'uang' | 'telegram')}
				>
					{tab.label}
				</button>
			{/each}
		</div>
		{#if homaTab === 'uang'}
			<p class="display m-0 mt-3 text-2xl font-bold">{rupiah(balance)}</p>
			<p class="m-0 text-xs text-[#5d746c]">Sisa bulan ini · keluarga</p>
			<ul class="m-0 mt-2 grid list-none gap-1 p-0">
				{#each ledger as row, index (`${row.name}-${index}`)}
					<li class="flex items-center justify-between text-sm">
						<span>{row.name}</span>
						<span class={row.amount < 0 ? 'text-[#a34b32]' : 'text-[#1f7a4d]'}>{rupiah(row.amount)}</span>
					</li>
				{/each}
			</ul>
			<button
				type="button"
				class="display mt-3 rounded-full bg-[#1f7a4d] px-3 py-1.5 text-sm font-bold text-white"
				onclick={addMarket}
			>
				Catat pasar minggu
			</button>
		{:else}
			<ul class="m-0 mt-3 grid list-none gap-1.5 p-0">
				{#each chat as message, index (`${message.text}-${index}`)}
					<li
						class="max-w-[90%] rounded-2xl px-3 py-1.5 text-sm {message.from === 'me'
							? 'ml-auto bg-[#d7f0e2]'
							: 'bg-[#eef3f6]'}"
					>
						{message.text}
					</li>
				{/each}
			</ul>
			<div class="mt-2 flex flex-wrap gap-1.5">
				{#each ['kopi 18000', 'bensin 50000'] as chip (chip)}
					<button
						type="button"
						class="rounded-full bg-[#e7f3ea] px-2.5 py-1 text-xs font-bold text-[#1f7a4d]"
						onclick={() => sendNote(chip)}
					>
						{chip}
					</button>
				{/each}
			</div>
		{/if}
	{:else if kind === 'sedia'}
		<div class="mt-2 flex gap-1 rounded-full bg-[#e7f3ea] p-1">
			{#each ['kasir', 'stok', 'laba'] as tab (tab)}
				<button
					type="button"
					class="display flex-1 rounded-full px-2 py-1 text-sm font-bold capitalize {sediaTab === tab
						? 'bg-white text-[#1f7a4d]'
						: 'text-[#3d6b56]'}"
					aria-pressed={sediaTab === tab}
					onclick={() => (sediaTab = tab as 'kasir' | 'stok' | 'laba')}
				>
					{tab}
				</button>
			{/each}
		</div>
		{#if sediaTab === 'kasir'}
			<ul class="m-0 mt-3 grid list-none gap-1.5 p-0">
				{#each goods as item (item.id)}
					<li class="flex items-center justify-between gap-2 text-sm">
						<span>{item.name}</span>
						<span class="flex items-center gap-2">
							<span class="text-[#5d746c]">{rupiah(item.price)}</span>
							<button
								type="button"
								class="grid h-7 w-7 place-items-center rounded-full bg-[#1f7a4d] font-bold text-white"
								aria-label="Tambah {item.name}"
								onclick={() => (qty[item.id] = (qty[item.id] ?? 0) + 1)}
							>
								+
							</button>
							<span class="w-4 text-center">{qty[item.id] ?? 0}</span>
						</span>
					</li>
				{/each}
			</ul>
			<p class="display m-0 mt-3 text-right text-lg font-bold">Total {rupiah(cartTotal)}</p>
		{:else if sediaTab === 'stok'}
			<ul class="m-0 mt-3 grid list-none gap-2 p-0 text-sm">
				{#each [{ name: 'Indomie', level: 70 }, { name: 'Beras', level: 40 }, { name: 'Gula', level: Math.min(100, gula * 4) }] as row (row.name)}
					<li>
						<div class="mb-1 flex justify-between">
							<span>{row.name}</span>
							<span>{row.name === 'Gula' ? `${gula} kg` : ''}</span>
						</div>
						<div class="h-2 overflow-hidden rounded-full bg-[#e4efe4]">
							<div class="h-full rounded-full bg-[#5faf45]" style:width="{row.level}%"></div>
						</div>
					</li>
				{/each}
			</ul>
			<button
				type="button"
				class="display mt-3 rounded-full bg-[#1f7a4d] px-3 py-1.5 text-sm font-bold text-white"
				onclick={() => (gula += 5)}
			>
				Terima gula 5 kg
			</button>
		{:else}
			<dl class="m-0 mt-3 grid grid-cols-3 gap-2 text-center">
				<div class="rounded-xl bg-[#f4faf4] px-2 py-2">
					<dt class="text-xs text-[#5d746c]">Jual</dt>
					<dd class="display m-0 text-sm font-bold">{rupiah(penjualan)}</dd>
				</div>
				<div class="rounded-xl bg-[#f4faf4] px-2 py-2">
					<dt class="text-xs text-[#5d746c]">Modal</dt>
					<dd class="display m-0 text-sm font-bold">{rupiah(modal)}</dd>
				</div>
				<div class="rounded-xl bg-[#e7f6ea] px-2 py-2">
					<dt class="text-xs text-[#5d746c]">Laba</dt>
					<dd class="display m-0 text-sm font-bold text-[#1f7a4d]">{rupiah(penjualan - modal)}</dd>
				</div>
			</dl>
			<p class="m-0 mt-2 text-xs text-[#5d746c]">
				{cartTotal > 0 ? 'Dihitung dari keranjang pratinjau.' : 'Angka contoh hari ini. Tambah barang di kasir untuk menggantinya.'}
			</p>
		{/if}
	{:else}
		<div class="mt-2 flex gap-1.5">
			{#each templates as item (item.id)}
				<button
					type="button"
					class="display rounded-full px-3 py-1 text-sm font-bold {templateId === item.id
						? 'text-white'
						: 'bg-white'}"
					style:background={templateId === item.id ? item.ink : undefined}
					style:color={templateId === item.id ? 'white' : item.ink}
					aria-pressed={templateId === item.id}
					onclick={() => {
						templateId = item.id
						rsvp = null
					}}
				>
					{item.name}
				</button>
			{/each}
		</div>
		<div class="mt-3 rounded-2xl px-3 py-3 text-center" style:background={template.wash} style:color={template.ink}>
			<p class="display m-0 text-[0.68rem] font-bold tracking-wide uppercase">Undangan</p>
			<p class="display m-0 mt-1 text-xl font-bold">Alya & Bima</p>
			<p class="m-0 text-sm">20 Juni 2027 · {days} hari lagi</p>
			<div class="mt-3 flex justify-center gap-2">
				<button
					type="button"
					class="rounded-full px-3 py-1 text-sm font-bold {rsvp === 'hadir' ? 'text-white' : 'bg-white/80'}"
					style:background={rsvp === 'hadir' ? template.ink : undefined}
					aria-pressed={rsvp === 'hadir'}
					onclick={() => (rsvp = 'hadir')}
				>
					Hadir
				</button>
				<button
					type="button"
					class="rounded-full bg-white/80 px-3 py-1 text-sm font-bold"
					aria-pressed={rsvp === 'absen'}
					onclick={() => (rsvp = 'absen')}
				>
					Tidak hadir
				</button>
			</div>
			{#if rsvp}
				<p class="m-0 mt-2 text-sm">{rsvp === 'hadir' ? 'RSVP tercatat: hadir.' : 'RSVP tercatat: tidak hadir.'}</p>
			{/if}
		</div>
	{/if}
</div>
