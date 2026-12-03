import Home from './pages/Home.svelte';
import CV from './pages/CV.svelte';
import Blog from './pages/Blog.svelte';
import BlogPost from './pages/BlogPost.svelte';
import MarkdownPage from './pages/MarkdownPage.svelte';

const routes = {
    '/': Home,
    '/cv': CV,
    '/blog': Blog,
    '/blog/:post': BlogPost,
    '/:slug': MarkdownPage,
};
  
export default routes;
  