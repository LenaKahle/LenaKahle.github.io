<script>
    import Router from 'svelte-spa-router';
    import routes from './routes.js';
    import TailwindCss from './TailwindCss.svelte';
    import Header from './components/Header.svelte';
    import Sidebar from './components/Sidebar.svelte';
    import './app.css';

    let sidebarOpen = true;
</script>

<div class="site-shell">
    <Header bind:sidebarOpen />

    <div class:sidebar-collapsed={!sidebarOpen} class="site-body">
        <Sidebar />
        <main class="page-area">
            <Router {routes} />
        </main>
    </div>
</div>

<TailwindCss />
