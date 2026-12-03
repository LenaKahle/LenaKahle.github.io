<script>
    export let sidebarOpen = true;
</script>

<header class="site-header">
    <button
        class="sidebar-toggle"
        aria-label={sidebarOpen ? 'Collapse navigation' : 'Expand navigation'}
        aria-expanded={sidebarOpen}
        on:click={() => sidebarOpen = !sidebarOpen}
    >
        <span></span>
        <span></span>
        <span></span>
    </button>

    <a class="site-brand" href="/#/">
        <img src="/logo/logo_dark.png" alt="" />
        <span>Lena Kahle</span>
    </a>
</header>
