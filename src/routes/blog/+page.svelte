<script lang="ts">
  import { posts } from '$lib/site'
</script>

<svelte:head>
  <title>helloibe — Blog</title>
  <meta name="description" content="Tulisan dan catatan dari helloibe. Segera hadir." />
</svelte:head>

<div class="container">
  {#if posts.length === 0}
    <div class="empty-state">
      <h2>Belum ada tulisan</h2>
      <p>Blog masih dalam persiapan. Balik lagi nanti.</p>
    </div>
  {:else}
    <h1>Blog</h1>
    <ul class="post-list">
      {#each posts as post (post.slug)}
        <li id={post.slug}>
          <h2>{post.title}</h2>
          <p>{post.excerpt}</p>
        </li>
      {/each}
    </ul>
  {/if}
</div>

<style>
  h1 {
    margin: 2.5rem 0 1.25rem;
  }

  .post-list {
    list-style: none;
    margin: 0 0 3rem;
    padding: 0;
    display: grid;
    gap: 1.25rem;
  }

  .post-list h2 {
    margin: 0 0 0.35rem;
    font-size: 1.35rem;
  }

  .post-list p {
    margin: 0;
    color: var(--color-text-muted);
  }
</style>
