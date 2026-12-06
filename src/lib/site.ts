export type Project = {
  id: string
  href: string
  name: string
  copy: string
}

export const projects: Project[] = [
  {
    id: 'homa',
    href: '/products/homa',
    name: 'Homa',
    copy: 'Home assistant untuk keluarga, plus bot Telegram.'
  },
  {
    id: 'sedia',
    href: '/products/sedia',
    name: 'Sedia',
    copy: 'Kasir dan stok untuk warung kecil.'
  },
  {
    id: 'undangan',
    href: '/products/undangan-digital',
    name: 'Undangan Digital',
    copy: 'Template undangan pernikahan yang bisa dipakai sendiri.'
  }
]

export type Post = {
  slug: string
  title: string
  excerpt: string
  date: string
}

export const posts: Post[] = []
