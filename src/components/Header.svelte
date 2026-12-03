<script>
    export let sidebarOpen = true;
</script>

<header class="site-header">
    <button
        class="sidebar-toggle"
        class:active={sidebarOpen}
        aria-label={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
        aria-expanded={sidebarOpen}
        on:click={() => sidebarOpen = !sidebarOpen}
    >
        <span></span>
        <span></span>
        <span></span>
    </button>

    <a class="site-name" href="/#/">Lena Kahle</a>
    <p class="site-tagline">Welcome to my portfolio!</p>
</header>
