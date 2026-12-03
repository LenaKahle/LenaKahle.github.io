<script>
    import { marked, Renderer } from 'marked';

    export let params = {};
    export let slug = '';
    export let src = '';

    let html = '';
    let status = 'loading';
    let requestId = 0;

    $: pageSlug = slug || params.slug || 'home';
    $: pageSource = src || `/pages/${encodeURIComponent(pageSlug)}.md`;
    $: loadPage(pageSource, pageSlug);

    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (character) => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;'
        })[character]);
    }

    async function loadPage(pageSource, pageSlug) {
        const currentRequest = ++requestId;
        status = 'loading';

        try {
            const response = await fetch(pageSource);
            if (!response.ok) {
                throw new Error(`Could not load page "${pageSource}" (${response.status})`);
            }

            const renderer = new Renderer();
            renderer.image = ({ href, title, text }) => {
                const caption = title || text || 'Lorem ipsum';
                return `<span class="gallery-item" tabindex="0"><img src="${escapeHtml(href || '')}" alt="${escapeHtml(text || 'Lorem ipsum')}" loading="lazy"><span class="gallery-caption">${escapeHtml(caption)}</span></span>`;
            };

            let pageHtml = await marked.parse(await response.text(), { renderer });

            if (pageSlug === 'blog') {
                const indexResponse = await fetch('/blog-posts/index.json');
                if (!indexResponse.ok) {
                    throw new Error(`Could not load blog index (${indexResponse.status})`);
                }

                const slugs = await indexResponse.json();
                const cards = await Promise.all(slugs.map(async (slug) => {
                    const postResponse = await fetch(`/blog-posts/${encodeURIComponent(slug)}/blogpost.md`);
                    if (!postResponse.ok) {
                        throw new Error(`Could not load blog post "${slug}" (${postResponse.status})`);
                    }
                    return createBlogCard(slug, await postResponse.text(), renderer);
                }));
                pageHtml += `<table class="blog-table"><tbody>${cards.join('')}</tbody></table>`;
            }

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

    async function createBlogCard(slug, markdown, renderer) {
        const lines = markdown.trimStart().split(/\r?\n/);
        const title = lines[0].replace(/^#\s+/, '').trim();
        const dateIndex = lines.findIndex((line, index) => index > 0 && line.trim());
        if (!lines[0].startsWith('# ') || dateIndex < 0) {
            throw new Error(`Blog post "${slug}" needs a heading and date`);
        }
        const date = lines[dateIndex].trim().replace(/^\*+|\*+$/g, '');
        const body = lines.slice(dateIndex + 1).join('\n');
        const image = body.match(/!\[([^\]]*)\]\(([^)]+)\)/);
        const excerpt = body.split(/\n\s*\n/).map((block) => block.trim()).find((block) => (
            block && !block.startsWith('#') && !block.startsWith('![')
        ));
        const excerptHtml = excerpt
            ? (await marked.parse(excerpt, { renderer }))
                .replace('<p>', '<p class="blog-excerpt">')
                .replace(/<\/p>\s*$/, '...</p>')
            : '';
        const postUrl = `/#/blog/${encodeURIComponent(slug)}`;
        const imageCell = image
            ? `<td><a href="${postUrl}"><img src="${escapeHtml(image[2])}" alt="${escapeHtml(image[1])}"></a></td>`
            : '';
        const span = image ? '' : ' colspan="2"';

        return `<tr>${imageCell}<td${span}><h2><a href="${postUrl}">${escapeHtml(title)}</a></h2><p class="blog-date">${escapeHtml(date)}</p>${excerptHtml}</td></tr>`;
    }
</script>

{#if status === 'loading'}
    <div class="page-loading" aria-label="Loading page"></div>
{:else if status === 'error'}
    <p class="page-error">Lorem ipsum dolor sit amet.</p>
{:else}
    <article
        class:home-page={pageSlug === 'home'}
        class:blog-post={pageSlug === 'blog-post'}
        class:cv-page={pageSlug === 'cv'}
        class="portfolio-content"
    >
        {@html html}
    </article>
{/if}
