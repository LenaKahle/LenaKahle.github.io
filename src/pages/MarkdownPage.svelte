<script>
    import { marked, Renderer } from 'marked';

    export let params = {};
    export let slug = '';

    let html = '';
    let status = 'loading';
    let requestId = 0;

    $: pageSlug = slug || params.slug || 'home';
    $: loadPage(pageSlug);

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    async function loadPage(pageSlug) {
        const currentRequest = ++requestId;
        status = 'loading';

        try {
            const response = await fetch(`/pages/${encodeURIComponent(pageSlug)}.md`);
            if (!response.ok) {
                throw new Error(`Could not load page "${pageSlug}" (${response.status})`);
            }

            const renderer = new Renderer();
            renderer.image = ({ href, title, text }) => {
                const caption = title || text || 'Lorem ipsum';
                return `<span class="gallery-item" tabindex="0"><img src="${escapeHtml(href || '')}" alt="${escapeHtml(text || 'Lorem ipsum')}" loading="lazy"><span class="gallery-caption">${escapeHtml(caption)}</span></span>`;
            };

            const pageHtml = await marked.parse(await response.text(), { renderer });
            if (currentRequest === requestId) {
                html = pageHtml;
                status = 'ready';
            }
        } catch (error) {
            console.error(error);
            if (currentRequest === requestId) {
                status = 'error';
            }
        }
    }
</script>

{#if status === 'loading'}
    <div class="page-loading" aria-label="Loading page"></div>
{:else if status === 'error'}
    <p class="page-error">Lorem ipsum dolor sit amet.</p>
{:else}
    <article class:home-page={pageSlug === 'home'} class="portfolio-content">
        {@html html}
    </article>
{/if}
