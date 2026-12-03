<script>
    import { onMount } from 'svelte';
    import Router, { location } from 'svelte-spa-router';
    import routes from './routes.js';
    import Header from './components/Header.svelte';
    import Sidebar from './components/Sidebar.svelte';
    import './app.css';

    let sidebarOpen = true;
    let imageDialog;
    let lightboxSrc = '';
    let lightboxAlt = '';
    let lightboxCaption = '';
    let lightboxImages = [];
    let currentLightboxIndex = -1;

    function openLightbox(image) {
        lightboxImages = Array.from(document.querySelectorAll('.portfolio-content img'))
            .filter((candidate) => !candidate.closest('a'));
        const index = lightboxImages.indexOf(image);
        if (index < 0) return;
        showLightboxImage(index);
        if (!imageDialog.open) imageDialog.showModal();
    }

    function showLightboxImage(index) {
        if (index < 0 || index >= lightboxImages.length) return;
        currentLightboxIndex = index;
        const image = lightboxImages[index];
        lightboxSrc = image.currentSrc || image.src;
        lightboxAlt = image.alt;
        lightboxCaption = image.closest('.gallery-item')
            ?.querySelector('.gallery-caption')
            ?.textContent
            ?.trim() || image.alt;
    }

    function moveLightbox(direction) {
        showLightboxImage(currentLightboxIndex + direction);
    }

    onMount(() => {
        const mobile = window.matchMedia('(max-width: 720px)');
        let previousLocation;
        let touchStart;

        const handleImageClick = (event) => {
            if (!(event.target instanceof Element)) return;
            const item = event.target.closest('.gallery-item');
            const image = item?.querySelector('img') || event.target.closest('.portfolio-content img');
            if (!(image instanceof HTMLImageElement) || image.closest('a')) return;
            openLightbox(image);
        };
        const handleImageKeydown = (event) => {
            if (imageDialog.open && (event.key === 'ArrowLeft' || event.key === 'ArrowRight')) {
                event.preventDefault();
                moveLightbox(event.key === 'ArrowRight' ? 1 : -1);
                return;
            }
            if (imageDialog.open) return;
            if (event.key !== 'Enter' && event.key !== ' ') return;
            if (!(event.target instanceof Element)) return;
            const item = event.target.closest('.gallery-item');
            const image = item?.querySelector('img');
            if (image && !item.closest('a')) {
                event.preventDefault();
                openLightbox(image);
            }
        };
        const handleTouchStart = (event) => {
            if (!(event.target instanceof HTMLImageElement) || event.changedTouches.length !== 1) return;
            const touch = event.changedTouches[0];
            touchStart = { x: touch.clientX, y: touch.clientY };
        };
        const handleTouchEnd = (event) => {
            if (!touchStart || event.changedTouches.length !== 1) return;
            const touch = event.changedTouches[0];
            const deltaX = touch.clientX - touchStart.x;
            const deltaY = touch.clientY - touchStart.y;
            touchStart = undefined;
            if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
            moveLightbox(deltaX < 0 ? 1 : -1);
        };
        const closeOnBackdrop = (event) => {
            if (event.target === imageDialog) imageDialog.close();
        };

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
        document.addEventListener('click', handleImageClick);
        document.addEventListener('keydown', handleImageKeydown);
        imageDialog.addEventListener('click', closeOnBackdrop);
        imageDialog.addEventListener('touchstart', handleTouchStart, { passive: true });
        imageDialog.addEventListener('touchend', handleTouchEnd, { passive: true });

        return () => {
            unsubscribe();
            mobile.removeEventListener('change', updateSidebar);
            document.removeEventListener('click', handleImageClick);
            document.removeEventListener('keydown', handleImageKeydown);
            imageDialog.removeEventListener('click', closeOnBackdrop);
            imageDialog.removeEventListener('touchstart', handleTouchStart);
            imageDialog.removeEventListener('touchend', handleTouchEnd);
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

<dialog class:has-caption={lightboxCaption} class="image-lightbox" bind:this={imageDialog} aria-label={lightboxAlt || 'Image preview'}>
    <form method="dialog">
        <button class="image-lightbox-close" aria-label="Close image">&times;</button>
    </form>
    {#if lightboxSrc}
        <img src={lightboxSrc} alt={lightboxAlt} />
        {#if lightboxCaption}
            <p class="image-lightbox-caption">{lightboxCaption}</p>
        {/if}
    {/if}
</dialog>
