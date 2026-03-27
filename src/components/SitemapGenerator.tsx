import { useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

export const SitemapGenerator = () => {
  const { data: restaurants } = useQuery({
    queryKey: ['restaurants-sitemap'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurants')
        .select('slug, updated_at')
        .order('updated_at', { ascending: false });
      
      if (error) throw error;
      return data;
    }
  });

  useEffect(() => {
    if (restaurants) {
      generateSitemap(restaurants);
    }
  }, [restaurants]);

  return null;
};

const generateSitemap = (restaurants: any[]) => {
  const baseUrl = window.location.origin;
  const currentDate = new Date().toISOString().split('T')[0];
  
  const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <!-- Main pages -->
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/restaurants</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>daily</changefreq>
    <priority>0.8</priority>
  </url>
  
  <!-- Legal pages -->
  <url>
    <loc>${baseUrl}/terms</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${baseUrl}/refund</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  <url>
    <loc>${baseUrl}/shipping</loc>
    <lastmod>${currentDate}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.3</priority>
  </url>
  
  <!-- Restaurant pages -->
  ${restaurants.map(restaurant => `
  <url>
    <loc>${baseUrl}/${restaurant.slug}</loc>
    <lastmod>${restaurant.updated_at?.split('T')[0] || currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.9</priority>
  </url>
  <url>
    <loc>${baseUrl}/${restaurant.slug}/menu</loc>
    <lastmod>${restaurant.updated_at?.split('T')[0] || currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>${baseUrl}/${restaurant.slug}/order</loc>
    <lastmod>${restaurant.updated_at?.split('T')[0] || currentDate}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`).join('')}
</urlset>`;

  // Create a downloadable sitemap file
  const blob = new Blob([sitemap], { type: 'application/xml' });
  const url = URL.createObjectURL(blob);
  
  // Store sitemap content in localStorage for server-side generation
  localStorage.setItem('sitemap-xml', sitemap);
  
  console.log('Sitemap generated successfully');
};