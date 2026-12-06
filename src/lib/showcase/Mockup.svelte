<script lang="ts">
	import type { Landmark } from '$lib/data/landmarks'
	import { posts } from '$lib/site'

	let { kind }: { kind: Landmark['kind'] } = $props()

	let opened = $state(false)

	const days = [
		{ d: 'Sn', h: 46, slow: false },
		{ d: 'Sl', h: 62, slow: false },
		{ d: 'Rb', h: 34, slow: true },
		{ d: 'Km', h: 74, slow: false },
		{ d: 'Jm', h: 58, slow: false },
		{ d: 'Sb', h: 92, slow: false },
		{ d: 'Mg', h: 70, slow: false }
	]
</script>

<div class="vv-mock">
	{#if kind === 'homa'}
		<div class="vv-phone">
			<div class="vv-tg-head">
				<span class="vv-tg-avatar" aria-hidden="true">H</span>
				<div class="min-w-0">
					<p class="font-display text-sm font-bold">Homa</p>
					<p class="vv-tg-status">bot · online</p>
				</div>
			</div>
			<div class="vv-chat">
				<p class="vv-bubble out">catat pasar pagi 120rb</p>
				<p class="vv-bubble in">
					Tercatat. Belanja · −Rp120.000<br />
					Sisa bulan ini <strong>Rp 4,2 jt</strong>
				</p>
				<p class="vv-bubble out">listrik 350rb</p>
				<p class="vv-bubble in">Masuk. Listrik · −Rp350.000. Mau lihat laporan?</p>
				<p class="vv-chat-time">barusan · Telegram</p>
			</div>
		</div>
	{:else if kind === 'sedia'}
		<div class="p-3">
			<div class="mb-3 flex items-center justify-between gap-3">
				<div>
					<p class="font-display text-sm font-bold">Kasir Sedia</p>
					<p class="vv-muted">Hari ini · warung buka</p>
				</div>
				<p class="vv-live">● live</p>
			</div>
			<div class="mb-3 grid grid-cols-3 gap-2">
				<div class="vv-stat">
					<p>Omzet</p>
					<strong>186rb</strong>
				</div>
				<div class="vv-stat gain">
					<p>Untung</p>
					<strong>64rb</strong>
				</div>
				<div class="vv-stat">
					<p>Bon</p>
					<strong>23</strong>
				</div>
			</div>
			<p class="vv-section-label mb-2">Untung 7 hari</p>
			<div class="vv-chart" aria-hidden="true">
				{#each days as day (day.d)}
					<div class="vv-col">
						<div class="vv-bar" class:slow={day.slow} style:height="{day.h}%"></div>
					</div>
				{/each}
			</div>
			<div class="vv-days" aria-hidden="true">
				{#each days as day (day.d)}
					<span>{day.d}</span>
				{/each}
			</div>
			<p class="vv-receipt">Kopi susu ×2 · Teh tarik ×1 · Nasi goreng ×3</p>
		</div>
	{:else if kind === 'blog'}
		<div class="vv-journal">
			<div class="vv-journal-head">
				<p class="font-display text-sm font-bold">Catatan helloibe</p>
				<p class="vv-muted">Pondok di tepi jalan</p>
			</div>
			{#if posts.length === 0}
				<div class="vv-journal-page">
					<p class="vv-journal-kicker">Belum ada tulisan</p>
					<p>Halaman blog masih dalam persiapan. Pondoknya sudah berdiri, catatannya menyusul.</p>
				</div>
			{:else}
				<ul class="vv-journal-list">
					{#each posts as post (post.slug)}
						<li>
							<p class="font-display font-bold">{post.title}</p>
							<p class="vv-muted">{post.excerpt}</p>
						</li>
					{/each}
				</ul>
			{/if}
		</div>
	{:else if kind === 'undangan'}
		<div class="vv-invite-wrap">
			<div class="vv-invite" class:is-open={opened}>
				<p class="vv-invite-kicker">Undangan pernikahan</p>
				<p class="vv-invite-names font-display">Adi & Sari</p>
				<p class="vv-invite-date">Sabtu, 12 Desember 2026</p>
				<p class="vv-invite-place">Taman Perayaan · helloibe valley</p>
				{#if opened}
					<p class="vv-invite-note">Kartu terbuka. Sampai jumpa di bawah gerbang bunga.</p>
				{/if}
				<button
					class="vv-rsvp"
					type="button"
					aria-pressed={opened}
					onclick={() => (opened = !opened)}
				>
					{opened ? 'Tutup kartu' : 'Buka undangan'}
				</button>
			</div>
		</div>
	{:else}
		<div class="p-3">
			<div class="vv-mock-bar" aria-hidden="true"><span></span><span></span><span></span></div>
			<div class="vv-term">
				<p class="vv-muted">~/valley</p>
				<p><span class="text-[var(--valley-emerald)]">helloibe</span> · dari nol, di tepi sungai</p>
				<p class="mt-2">go run ./homa</p>
				<p>sveltekit dev</p>
				<p class="vv-muted mt-2"># lampu laptop masih menyala</p>
			</div>
		</div>
	{/if}
</div>

<style>
	.vv-journal {
		padding: 0.85rem;
	}

	.vv-journal-head p {
		margin: 0;
	}

	.vv-journal-page,
	.vv-journal-list li {
		margin-top: 0.7rem;
		border: 1px solid var(--valley-line);
		border-radius: 14px;
		background: #fffaf3;
		padding: 0.75rem 0.8rem;
		color: #3d5c4e;
		font-size: 0.84rem;
		line-height: 1.45;
	}

	.vv-journal-page p,
	.vv-journal-list p {
		margin: 0;
	}

	.vv-journal-kicker {
		margin-bottom: 0.25rem;
		color: #8a5a3c;
		font-family: var(--font-heading);
		font-size: 0.72rem;
		font-weight: 700;
		letter-spacing: 0.08em;
		text-transform: uppercase;
	}

	.vv-journal-list {
		display: grid;
		gap: 0.45rem;
	}

	.vv-phone {
		overflow: hidden;
	}

	.vv-tg-head {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		padding: 0.7rem 0.85rem;
		background: #1f6f56;
		color: white;
	}

	.vv-tg-avatar {
		display: grid;
		width: 2rem;
		height: 2rem;
		place-items: center;
		border-radius: 999px;
		background: #143028;
		font-family: var(--font-heading);
		font-size: 0.85rem;
		font-weight: 700;
	}

	.vv-tg-status {
		margin: 0;
		color: #b7f5d8;
		font-size: 0.72rem;
	}

	.vv-chat {
		display: flex;
		flex-direction: column;
		gap: 0.45rem;
		padding: 0.85rem;
		background:
			radial-gradient(circle at 20% 10%, rgb(255 255 255 / 0.45), transparent 28%),
			linear-gradient(180deg, #d7f0e4, #c5e6d6);
	}

	.vv-bubble {
		max-width: 88%;
		margin: 0;
		border-radius: 16px;
		padding: 0.45rem 0.7rem;
		font-size: 0.82rem;
		line-height: 1.45;
	}

	.vv-bubble.in {
		align-self: flex-start;
		border-bottom-left-radius: 5px;
		background: white;
		color: #143028;
		box-shadow: 0 6px 16px rgb(20 60 40 / 0.08);
	}

	.vv-bubble.out {
		align-self: flex-end;
		border-bottom-right-radius: 5px;
		background: #2aabee;
		color: white;
	}

	.vv-chat-time {
		margin: 0.15rem 0 0;
		color: #3e6252;
		font-size: 0.68rem;
		text-align: right;
	}

	.vv-live {
		margin: 0;
		color: var(--valley-emerald);
		font-size: 0.72rem;
		font-weight: 700;
	}

	.vv-stat {
		border: 1px solid var(--valley-line);
		border-radius: 12px;
		padding: 0.45rem 0.5rem 0.5rem;
		background: color-mix(in srgb, var(--valley-bg) 70%, white);
	}

	.vv-stat p {
		margin: 0;
		color: var(--valley-muted);
		font-size: 0.68rem;
	}

	.vv-stat strong {
		display: block;
		margin-top: 0.1rem;
		font-family: var(--font-heading);
		font-size: 0.95rem;
	}

	.vv-stat.gain strong {
		color: var(--valley-emerald);
	}

	.vv-chart {
		display: flex;
		align-items: flex-end;
		gap: 0.35rem;
		height: 5.6rem;
		padding: 0 0.15rem;
		border-bottom: 1px solid var(--valley-line);
	}

	.vv-col {
		display: flex;
		flex: 1;
		align-items: flex-end;
		height: 100%;
	}

	.vv-bar {
		width: 100%;
		border-radius: 7px 7px 2px 2px;
		background: linear-gradient(180deg, #6ee7b7, var(--valley-emerald));
		transform-origin: bottom;
		animation: grow 0.7s cubic-bezier(0.16, 1, 0.3, 1) both;
	}

	.vv-bar.slow {
		background: linear-gradient(180deg, #f6d98a, #f0b429);
	}

	.vv-days {
		display: flex;
		gap: 0.35rem;
		margin-top: 0.28rem;
		color: var(--valley-muted);
		font-size: 0.65rem;
	}

	.vv-days span {
		flex: 1;
		text-align: center;
	}

	.vv-receipt {
		margin: 0.7rem 0 0;
		color: var(--valley-muted);
		font-size: 0.75rem;
	}

	.vv-invite-wrap {
		padding: 0.85rem;
		background:
			radial-gradient(circle at 50% 0%, rgb(244 167 185 / 0.35), transparent 46%),
			linear-gradient(180deg, #f7fbf8, #e7f3ec);
	}

	.vv-invite {
		border: 1px solid rgb(212 168 120 / 0.7);
		border-radius: 18px;
		padding: 1.1rem 1rem 0.95rem;
		background: #fffaf3;
		box-shadow: 0 12px 28px rgb(80 40 30 / 0.08);
		text-align: center;
	}

	.vv-invite.is-open {
		background:
			linear-gradient(180deg, rgb(255 250 243 / 0.2), rgb(255 250 243 / 0.2)),
			repeating-linear-gradient(90deg, transparent, transparent 10px, rgb(244 167 185 / 0.16) 10px, rgb(244 167 185 / 0.16) 11px),
			#fffaf3;
	}

	.vv-invite-kicker {
		margin: 0;
		color: #8a5a3c;
		font-size: 0.68rem;
		letter-spacing: 0.16em;
		text-transform: uppercase;
	}

	.vv-invite-names {
		margin: 0.35rem 0 0;
		color: #d36b52;
		font-size: 1.65rem;
		font-weight: 700;
		line-height: 1.1;
	}

	.vv-invite-date,
	.vv-invite-place,
	.vv-invite-note {
		margin: 0.35rem 0 0;
		color: #3d5c4e;
		font-size: 0.82rem;
	}

	.vv-invite-note {
		color: #1f7a4d;
	}

	.vv-rsvp {
		margin-top: 0.85rem;
		border: 0;
		border-radius: 999px;
		padding: 0.5rem 0.95rem;
		background: #10b981;
		color: white;
		font-family: var(--font-heading);
		font-size: 0.82rem;
		font-weight: 700;
		cursor: pointer;
	}

	.vv-rsvp:hover {
		background: #0f9f72;
	}

	.vv-rsvp:focus-visible {
		outline: 2px solid #143028;
		outline-offset: 2px;
	}

	.vv-term {
		margin-top: 0.75rem;
		font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
		font-size: 0.82rem;
		line-height: 1.7;
	}

	.vv-term p {
		margin: 0;
	}

	@keyframes grow {
		from {
			transform: scaleY(0.2);
			opacity: 0.3;
		}
	}

	@media (prefers-color-scheme: dark) {
		.vv-journal-page,
		.vv-journal-list li {
			background: #1a2e26;
			color: #c9e6d8;
		}

		.vv-chat {
			background: linear-gradient(180deg, #16382c, #10261e);
		}

		.vv-chat-time {
			color: #a9cbb8;
		}

		.vv-bubble.in {
			background: #1c3b30;
			color: #e7f6ee;
		}

		.vv-invite-wrap {
			background: linear-gradient(180deg, #163028, #10241c);
		}

		.vv-invite {
			background: #1a2e26;
			border-color: rgb(232 196 150 / 0.28);
		}

		.vv-invite-date,
		.vv-invite-place {
			color: #c9e6d8;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.vv-bar {
			animation: none;
		}
	}
</style>
