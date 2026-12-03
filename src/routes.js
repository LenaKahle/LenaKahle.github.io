import BlogPost from './pages/BlogPost.svelte';
import MarkdownPage from './pages/MarkdownPage.svelte';

const routes = {
    '/': MarkdownPage,
    '/blog/:post': BlogPost,
    '/:slug': MarkdownPage,
};
  
export default routes;
  