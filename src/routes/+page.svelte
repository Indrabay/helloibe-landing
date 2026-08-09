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
    </div>
  </div>
</section>
