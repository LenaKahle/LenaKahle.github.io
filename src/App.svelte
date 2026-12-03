<script>
    import { onMount } from 'svelte';
    import Router, { location } from 'svelte-spa-router';
    import routes from './routes.js';
    import Header from './components/Header.svelte';
    import Sidebar from './components/Sidebar.svelte';
    import './app.css';

    let sidebarOpen = true;

    onMount(() => {
        const mobile = window.matchMedia('(max-width: 720px)');
        let previousLocation;

        sidebarOpen = !mobile.matches;
        const unsubscribe = location.subscribe((currentLocation) => {
            if (previousLocation !== undefined && currentLocation !== previousLocation && mobile.matches) {
                sidebarOpen = false;
            }
            previousLocation = currentLocation;
        });

        const updateSidebar = ({ matches }) => {
            sidebarOpen = !matches;
        };
        mobile.addEventListener('change', updateSidebar);

        return () => {
            unsubscribe();
            mobile.removeEventListener('change', updateSidebar);
        };
    });
</script>

<div class="site-shell">
    <Header bind:sidebarOpen />

    <div class:sidebar-collapsed={!sidebarOpen} class:sidebar-open={sidebarOpen} class="site-body">
        <Sidebar />
        <main class="page-area">
            <Router {routes} />
        </main>
    </div>
</div>
