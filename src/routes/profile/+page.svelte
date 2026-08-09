<script lang="ts">
  import Logo from "$lib/components/Logo.svelte";
</script>

<svelte:head>
  <title>helloibe — Profile</title>
  <meta name="description" content="Tentang helloibe." />
</svelte:head>

<div class="container">
  <div class="profile-header">
    <div class="avatar">
      <Logo size={46} flat />
    </div>
    <div>
      <h1>helloibe</h1>
      <p>Bio singkat — isi di sini.</p>
    </div>
  </div>
</div>

<section>
  <div class="container">
    <h2>Tentang</h2>
    <p class="section-lead">
      Placeholder — ganti dengan cerita singkat tentang kamu, minat, atau apa yang lagi dikerjakan.
    </p>
  </div>
</section>
