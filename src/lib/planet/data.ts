/**
 * The profile diorama is the self-contained mesh at
 * static/models/helloibe-planet.glb. Interactive groups:
 * Landmark_Cabin, Landmark_Homa, Landmark_Sedia, Landmark_Undangan,
 * Landmark_Blog, Landmark_Upcoming. Birds and kites live under Sky_Orbit_Group.
 * `sprite` is only the drawer's thumbnail.
 */

export type StopId = 'studio' | 'homa' | 'sedia' | 'undangan' | 'blog' | 'plot'

export type PlanetLink = {
	label: string
	href: string
	external?: boolean
}

export type Stop = {
	id: StopId
	name: string
	status: string
	lat: number
	lon: number
	sprite: string
	/** Sprite world scale. Images are square, so this is both width and height. */
	height: number
	summary: string
	details: string[]
	stack: string[]
	links: PlanetLink[]
}

export const FRONT_LAT = 15
export const PLANET_RADIUS = 2.2

const profileLinks: PlanetLink[] = [
	{ label: 'Email', href: 'mailto:helloibe.me@gmail.com' },
	{ label: 'YouTube', href: 'https://www.youtube.com/@helloibe', external: true },
	{ label: 'Instagram', href: 'https://www.instagram.com/helloibe.me/', external: true }
]

export const stops: Stop[] = [
	{
		id: 'studio',
		name: 'helloibe Studio',
		status: 'Maker Profile',
		lat: 15,
		lon: 0,
		sprite: '/sprites/globe/globe-cabin.webp',
		height: 1.05,
		summary: 'helloibe membangun dari nol, dan paling betah di ruang hijau di tepi sungai.',
		details: [
			'Ngoding side project dari nol sampai ada yang bisa dipakai',
			'Traveling ke tempat-tempat baru',
			'Suasana hijau, pepohonan rindang, udara sejuk',
			'Duduk santai di pinggir sungai'
		],
		stack: ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Svelte 5', 'Tailwind CSS', 'Python', 'FastAPI'],
		links: profileLinks
	},
	{
		id: 'homa',
		name: 'Homa',
		status: 'Aktif',
		lat: 10,
		lon: -65,
		sprite: '/sprites/globe/globe-homa.webp',
		height: 0.95,
		summary:
			'Home assistant untuk keluarga — kelola keuangan bareng keluarga, plus bot Telegram sebagai pintu kedua.',
		details: [
			'Login dan daftar sebagai pemilik keluarga',
			'Catat transaksi dan lihat laporan keuangan',
			'Kategori keuangan per keluarga',
			'Bot Telegram untuk pencatatan cepat',
			'Dark mode dan light mode'
		],
		stack: ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Tailwind CSS'],
		links: [
			{ label: 'Kunjungi Homa', href: 'https://homa.helloibe.com', external: true },
			{ label: 'Selengkapnya', href: '/products/homa' }
		]
	},
	{
		id: 'sedia',
		name: 'Sedia',
		status: 'Aktif',
		lat: -35,
		lon: -40,
		sprite: '/sprites/globe/globe-warung.webp',
		height: 0.95,
		summary: 'Kasir dan manajemen warung — stok, pembelian dari supplier, dan statistik untung rugi.',
		details: [
			'Login berbasis role: admin, store manager, store staff',
			'Produk, harga jual, dan stok, termasuk import CSV/Excel',
			'Pembelian dari supplier untuk menambah stok',
			'Kasir: cari produk dan checkout tunai',
			'Riwayat transaksi dengan profit per item',
			'Statistik toko untuk melihat untung rugi'
		],
		stack: ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Tailwind CSS'],
		links: [
			{ label: 'Kunjungi Sedia', href: 'https://sedia.helloibe.com', external: true },
			{ label: 'Coba demo', href: 'https://sedia.helloibe.com/demo', external: true },
			{ label: 'Selengkapnya', href: '/products/sedia' }
		]
	},
	{
		id: 'undangan',
		name: 'Undangan Digital',
		status: 'Katalog',
		lat: -35,
		lon: 45,
		sprite: '/sprites/globe/globe-invitation.webp',
		height: 0.95,
		summary: 'Katalog template undangan pernikahan digital yang bisa dipilih dan dikustomisasi.',
		details: [
			'Beberapa template undangan yang bisa dipilih',
			'RSVP online dan rekap tamu',
			'Galeri foto dan video',
			'Lokasi acara terhubung ke Google Maps',
			'Hitung mundur menuju hari-H',
			'Amplop digital untuk e-gift'
		],
		stack: ['SvelteKit', 'Tailwind CSS'],
		links: [
			{ label: 'Kunjungi katalog', href: 'https://catalogue.helloibe.com', external: true },
			{ label: 'Selengkapnya', href: '/products/undangan-digital' }
		]
	},
	{
		id: 'blog',
		name: 'Pondok Blog',
		status: 'Notes & Blog',
		lat: 5,
		lon: 75,
		sprite: '/sprites/globe/globe-book.webp',
		height: 0.95,
		summary: 'Pavilion catatan di tepi sungai — tulisan dan seri cerita, lewat jembatan kayu.',
		details: [],
		stack: [],
		links: [{ label: 'Buka blog', href: '/blog' }]
	},
	{
		id: 'plot',
		name: 'Kavling Berikutnya',
		status: 'Coming Soon',
		lat: 38,
		lon: 45,
		sprite: '/sprites/globe/globe-empty.webp',
		height: 0.85,
		summary: 'Petak berpagar ini masih kosong. Jalan setapaknya sudah ada, bangunannya menyusul.',
		details: ['Papan namanya belum diisi', 'Bunga liar dibiarkan tumbuh dulu'],
		stack: [],
		links: []
	}
]

export function stopById(id: string) {
	return stops.find((stop) => stop.id === id) ?? null
}

export const compass: Record<StopId, Record<'up' | 'down' | 'left' | 'right', StopId>> = {
	studio: { left: 'homa', right: 'blog', up: 'plot', down: 'undangan' },
	homa: { left: 'sedia', right: 'studio', up: 'studio', down: 'sedia' },
	sedia: { left: 'homa', right: 'undangan', up: 'studio', down: 'undangan' },
	undangan: { left: 'sedia', right: 'blog', up: 'plot', down: 'sedia' },
	blog: { left: 'studio', right: 'undangan', up: 'plot', down: 'undangan' },
	plot: { left: 'homa', right: 'blog', up: 'studio', down: 'blog' }
}
