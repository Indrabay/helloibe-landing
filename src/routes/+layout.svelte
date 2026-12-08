<script lang="ts">
  import favicon from "$lib/assets/favicon.svg";
  import "$lib/styles/app.css";
  import Logo from "$lib/components/Logo.svelte";
  import { page } from "$app/state";

  let { children } = $props();

  let navOpen = $state(false);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/blog", label: "Blog" },
    { href: "/profile", label: "Profile" }
  ];

  function isActive(href: string) {
    return href === "/" ? page.url.pathname === "/" : page.url.pathname.startsWith(href);
  }

  const immersive = $derived(
    page.url.pathname === "/profile" ||
      page.url.pathname === "/profile/" ||
      page.url.pathname === "/cobacoba" ||
      page.url.pathname === "/cobacoba/" ||
      page.url.pathname === "/tiru" ||
      page.url.pathname === "/tiru/"
  );
</script>

<svelte:head>
  <link rel="icon" href={favicon} />
</svelte:head>

{#if !immersive}
<header class="site-header">
  <div class="container">
    <a class="brand" href="/">
      <Logo size={34} />
      helloibe
    </a>
    <button
      class="nav-toggle"
      aria-label="Buka menu"
      aria-expanded={navOpen}
      onclick={() => (navOpen = !navOpen)}
    >
      &#9776;
    </button>
    <ul class="nav-links" class:open={navOpen}>
      {#each navItems as item (item.href)}
        <li>
          <a href={item.href} aria-current={isActive(item.href) ? "page" : undefined}>{item.label}</a>
        </li>
      {/each}
    </ul>
  </div>
</header>
{/if}

<main class:immersive>
  {@render children()}
</main>

{#if !immersive}
<footer class="site-footer">
  <div class="container">
    <p>&copy; 2026 helloibe. All rights reserved.</p>
    <ul class="footer-links">
      {#each navItems as item (item.href)}
        <li><a href={item.href}>{item.label}</a></li>
      {/each}
    </ul>
  </div>
</footer>
{/if}
