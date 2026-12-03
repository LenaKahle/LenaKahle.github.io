<script>
    import MarkdownPage from './MarkdownPage.svelte';

    export let params = {};
</script>

<MarkdownPage slug="blog-post" src={`/blog-posts/${encodeURIComponent(params.post || '')}/blogpost.md`} />
