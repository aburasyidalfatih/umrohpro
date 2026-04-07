import type { APIRoute } from 'astro';
import { prisma } from '@/lib/db';

export const GET: APIRoute = async ({ site }) => {
  const baseUrl = (site?.toString() || 'https://umrohpro.com').replace(/\/$/, '');

  const staticPages = [
    { url: '/', priority: '1.0', changefreq: 'weekly' },
    { url: '/artikel', priority: '0.8', changefreq: 'daily' },
  ];

  const articles = await prisma.article.findMany({
    where: { published: true },
    orderBy: { updatedAt: 'desc' },
    select: { slug: true, updatedAt: true },
  });

  const articlePages = articles.map(a => ({
    url: `/artikel/${a.slug}`,
    priority: '0.7',
    changefreq: 'monthly',
    lastmod: a.updatedAt.toISOString(),
  }));

  const allPages: { url: string; priority: string; changefreq: string; lastmod?: string }[] = [...staticPages, ...articlePages];

  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allPages.map(p => `  <url>
    <loc>${baseUrl}${p.url}</loc>
    <lastmod>${p.lastmod || new Date().toISOString()}</lastmod>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`).join('\n')}
</urlset>`;

  return new Response(sitemap, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    },
  });
};
