export type LandmarkAction = {
	label: string
	href: string
	blank?: boolean
	primary?: boolean
}

export type Landmark = {
	id: string
	name: string
	place: string
	blurb: string
	description: string
	badge: string
	kind: 'homa' | 'sedia' | 'undangan' | 'studio' | 'blog'
	accent: string
	/** Center of the landmark in valley coordinates. */
	x: number
	y: number
	hitW: number
	hitH: number
	featureLabel: string
	features: string[]
	stackLabel: string
	stack: string[]
	actions: LandmarkAction[]
}

export const valleyWorld = {
	width: 3600,
	height: 2400,
	minScale: 0.6,
	maxScale: 1.6,
	home: { x: 1880, y: 1500 }
} as const

export const valleyContacts = [
	{ label: 'Email', href: 'mailto:helloibe.me@gmail.com', blank: false },
	{ label: 'YouTube', href: 'https://www.youtube.com/@helloibe', blank: true },
	{ label: 'Instagram', href: 'https://www.instagram.com/helloibe.me/', blank: true }
] as const

export const landmarks: Landmark[] = [
	{
		id: 'homa',
		name: 'Homa',
		place: 'Rumah Keluarga',
		blurb:
			'Home assistant untuk keluarga — kelola keuangan bareng, dengan bot Telegram sebagai pintu kedua.',
		description:
			'Rumah kecil di lembah ini adalah Homa: home assistant untuk keluarga. Modul yang hidup sekarang adalah keuangan bersama — catat transaksi, rapikan kategori, dan baca laporan tanpa harus duduk di depan laptop. Bot Telegram jadi front-end kedua, biar catatan masuk dari saku. Ke depannya: shopping list, to-do, dan reminder.',
		badge: 'Aktif Dikembangkan',
		kind: 'homa',
		accent: '#f0b429',
		x: 920,
		y: 1240,
		hitW: 260,
		hitH: 280,
		featureLabel: 'Yang bisa dilakukan',
		features: [
			'Login dan daftar sebagai pemilik keluarga',
			'Catat transaksi dan lihat laporan keuangan',
			'Kategori keuangan per keluarga',
			'Bot Telegram untuk pencatatan cepat',
			'Dark mode dan light mode'
		],
		stackLabel: 'Teknologi',
		stack: ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Tailwind CSS'],
		actions: [
			{ label: 'Kunjungi Homa', href: 'https://homa.helloibe.com', blank: true, primary: true },
			{ label: 'Selengkapnya', href: '/products/homa' }
		]
	},
	{
		id: 'sedia',
		name: 'Sedia',
		place: 'Warung Modern',
		blurb: 'Sistem kasir dan manajemen warung — stok, pembelian supplier, dan statistik untung rugi.',
		description:
			'Warung di tengah lembah ini menjalankan Sedia. Satu tempat untuk stok, harga, pembelian dari supplier, dan kasir. Setiap transaksi menyimpan profit per item, jadi untung rugi harian kelihatan — bukan cuma ada di kepala.',
		badge: 'Aktif Dikembangkan',
		kind: 'sedia',
		accent: '#10b981',
		x: 1860,
		y: 1270,
		hitW: 280,
		hitH: 270,
		featureLabel: 'Yang bisa dilakukan',
		features: [
			'Login berbasis role: admin, store manager, store staff',
			'Produk, harga jual, dan stok, termasuk import CSV/Excel',
			'Pembelian dari supplier untuk menambah stok',
			'Kasir: cari produk dan checkout tunai',
			'Riwayat transaksi dengan profit per item',
			'Statistik toko untuk melihat untung rugi'
		],
		stackLabel: 'Teknologi',
		stack: ['Go', 'Gin', 'PostgreSQL', 'SvelteKit', 'Tailwind CSS'],
		actions: [
			{ label: 'Kunjungi Sedia', href: 'https://sedia.helloibe.com', blank: true, primary: true },
			{ label: 'Coba demo', href: 'https://sedia.helloibe.com/demo', blank: true },
			{ label: 'Selengkapnya', href: '/products/sedia' }
		]
	},
	{
		id: 'undangan',
		name: 'Undangan Digital',
		place: 'Taman Perayaan',
		blurb: 'Katalog template undangan pernikahan digital yang bisa dipilih dan dikustomisasi.',
		description:
			'Taman di ujung lembah memajang katalog undangan pernikahan digital. Pilih template yang paling dekat dengan hari bahagia, lalu kustomisasi jadi undangan sendiri — lengkap dengan RSVP, galeri, peta, hitung mundur, dan amplop digital.',
		badge: 'Aktif Dikembangkan',
		kind: 'undangan',
		accent: '#f4a7b9',
		x: 2760,
		y: 1200,
		hitW: 300,
		hitH: 290,
		featureLabel: 'Yang bisa dilakukan',
		features: [
			'Beberapa template undangan yang bisa dipilih',
			'RSVP online dan rekap tamu',
			'Galeri foto dan video',
			'Lokasi acara terhubung ke Google Maps',
			'Hitung mundur menuju hari-H',
			'Amplop digital untuk e-gift'
		],
		stackLabel: 'Teknologi',
		stack: ['SvelteKit', 'Tailwind CSS'],
		actions: [
			{
				label: 'Kunjungi katalog',
				href: 'https://catalogue.helloibe.com',
				blank: true,
				primary: true
			},
			{ label: 'Selengkapnya', href: '/products/undangan-digital' }
		]
	},
	{
		id: 'blog',
		name: 'Blog',
		place: 'Pondok Catatan',
		blurb: 'Tulisan dan catatan dari helloibe — proses membangun, perjalanan, dan suasana tepi sungai.',
		description:
			'Pondok kecil di antara jalan setapak dan sungai ini tempat tulisan helloibe. Isinya catatan proses membangun produk, cerita perjalanan, dan hal-hal yang kelihatan sepele kalau sedang duduk di tepi sungai. Halaman blog masih dalam persiapan, jadi pondoknya sudah berdiri lebih dulu.',
		badge: 'Segera hadir',
		kind: 'blog',
		accent: '#e0a14a',
		x: 2480,
		y: 1540,
		hitW: 260,
		hitH: 270,
		featureLabel: 'Yang akan tertulis',
		features: [
			'Proses membangun produk dari nol',
			'Catatan perjalanan',
			'Suasana hijau dan tepi sungai',
			'Tulisan baru masuk ke halaman blog'
		],
		stackLabel: 'Dibuat dengan',
		stack: ['SvelteKit', 'Tailwind CSS'],
		actions: [{ label: 'Buka blog', href: '/blog', primary: true }]
	},
	{
		id: 'studio',
		name: 'Gubuk Studio',
		place: 'Tepi Sungai',
		blurb: 'Suka ngoding dari nol, traveling, dan suasana hijau di tepi sungai.',
		description:
			'Gubuk di tepi sungai ini tempatnya helloibe. Saya suka membuat hal baru dan ngoding sesuai keinginan sendiri — dari nol sampai ada yang bisa dipakai orang lain. Dari situ lahir eksperimen dan produk kecil di lembah ini. Di luar layar, saya suka traveling, pepohonan rindang, udara sejuk, dan duduk santai di pinggir sungai.',
		badge: 'Sedang di sini',
		kind: 'studio',
		accent: '#3aa0c8',
		x: 1340,
		y: 1980,
		hitW: 260,
		hitH: 280,
		featureLabel: 'Di luar layar',
		features: [
			'Ngoding side project dari nol',
			'Traveling ke tempat-tempat baru',
			'Suasana hijau, pepohonan rindang, udara sejuk',
			'Duduk santai di pinggir sungai'
		],
		stackLabel: 'Stack & tools',
		stack: [
			'Go',
			'Gin',
			'PostgreSQL',
			'SvelteKit',
			'Svelte 5',
			'Tailwind CSS',
			'Python',
			'FastAPI'
		],
		actions: [
			{ label: 'Email', href: 'mailto:helloibe.me@gmail.com', primary: true },
			{ label: 'YouTube', href: 'https://www.youtube.com/@helloibe', blank: true },
			{ label: 'Instagram', href: 'https://www.instagram.com/helloibe.me/', blank: true },
			{ label: 'Blog', href: '/blog' }
		]
	}
]
