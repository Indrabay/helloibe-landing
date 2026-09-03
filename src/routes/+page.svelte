<svelte:head>
  <title>helloibe — Beranda</title>
  <meta
    name="description"
    content="helloibe — memperkenalkan produk-produk yang sedang dibangun, mulai dari Homa, home assistant untuk keluarga."
  />
</svelte:head>

<section class="hero">
  <div class="container">
    <h1>Halo, ini helloibe.</h1>
    <p>
      Tempat aku memperkenalkan produk-produk yang sedang dibangun — dari eksperimen kecil sampai
      yang siap dipakai sehari-hari.
    </p>
    <a class="button" href="#produk">Lihat Produk</a>
  </div>
</section>

<section id="produk">
  <div class="container">
    <h2>Produk</h2>
    <p class="section-lead">Produk yang sedang atau sudah dibangun. Daftar ini akan terus bertambah.</p>
    <div class="card-grid">
      <div class="card">
        <span class="badge">Aktif Dikembangkan</span>
        <h3>Homa</h3>
        <p>
          Home assistant untuk keluarga — kelola keuangan, dan ke depan shopping list, to-do,
          serta reminder, semua dalam satu tempat.
        </p>
        <a class="card-link" href="/products/homa">Lihat detail &rarr;</a>
      </div>
      <div class="card">
        <span class="badge">Aktif Dikembangkan</span>
        <h3>Undangan Digital</h3>
        <p>
          Template undangan pernikahan digital yang bisa dipilih dan dijadikan undangan hari
          bahagiamu sendiri.
        </p>
        <a class="card-link" href="/products/undangan-digital">Lihat detail &rarr;</a>
      </div>
      <div class="card">
        <span class="badge">Aktif Dikembangkan</span>
        <h3>Sedia</h3>
        <p>
          Atur inventori, produk, dan harga warung kecil — catat transaksi dan lihat statistik
          untung rugi penjualan dengan jelas.
        </p>
        <a class="card-link" href="/products/sedia">Lihat detail &rarr;</a>
      </div>
    </div>
  </div>
</section>
