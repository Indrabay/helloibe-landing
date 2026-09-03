<svelte:head>
  <title>Sedia — helloibe</title>
  <meta
    name="description"
    content="Sedia, website untuk mengatur inventori, produk, dan harga warung kecil — pencatatan transaksi dan statistik untuk melihat jelas untung rugi penjualan."
  />
</svelte:head>

<div class="container">
  <a class="back-link" href="/#produk">&larr; Kembali ke Beranda</a>

  <div class="product-hero">
    <span class="badge">Aktif Dikembangkan</span>
    <h1>Sedia</h1>
    <p class="lead">
      Website untuk mengatur inventori, produk, dan harga di warung kecil. Catat transaksi
      penjualan dan lihat statistiknya, supaya untung dan rugi dari penjualan terlihat jelas.
    </p>
    <div class="button-group">
      <a class="button" href="https://sedia.helloibe.com" target="_blank" rel="noopener"
        >Kunjungi Sedia &rarr;</a
      >
      <a class="button secondary" href="https://sedia.helloibe.com/demo" target="_blank" rel="noopener"
        >Coba Demo &rarr;</a
      >
    </div>
  </div>
</div>

<section>
  <div class="container">
    <h2>Fitur</h2>
    <ul class="feature-list">
      <li>Login berbasis role — admin, store manager, store staff</li>
      <li>Manajemen produk, harga jual, dan stok (+ import CSV/Excel)</li>
      <li>Pencatatan pembelian dari supplier untuk menambah stok</li>
      <li>Kasir — cari produk & checkout tunai</li>
      <li>Riwayat transaksi dengan profit per item</li>
      <li>Statistik toko & sistem untuk melihat untung rugi</li>
    </ul>
  </div>
</section>

<section>
  <div class="container">
    <h2>Teknologi</h2>
    <p class="section-lead">Dibangun sebagai website tersendiri, mengikuti pola arsitektur Homa.</p>
    <div class="tech-tags">
      <span>Go</span>
      <span>Gin</span>
      <span>PostgreSQL</span>
      <span>SvelteKit</span>
      <span>Tailwind CSS</span>
    </div>
  </div>
</section>
