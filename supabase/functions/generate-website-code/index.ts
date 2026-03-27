
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { changes, restaurantId } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    // Get restaurant and website data
    const { data: restaurant } = await supabaseClient
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single();

    const { data: websiteData } = await supabaseClient
      .from('restaurant_websites')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .maybeSingle();

    // Generate modern, production-ready HTML/CSS code
    const websiteCode = generateModernWebsiteHTML(restaurant, websiteData);

    return new Response(
      JSON.stringify({ 
        success: true, 
        code: websiteCode,
        previewUrl: `/${restaurant?.slug || 'restaurant'}`
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

function generateModernWebsiteHTML(restaurant: any, websiteData: any) {
  const title = websiteData?.title || `Welcome to ${restaurant?.name || 'Our Restaurant'}`;
  const description = websiteData?.description || 'Experience amazing cuisine and hospitality at our restaurant.';
  const primaryColor = websiteData?.primary_color || '#1a1a2e';
  const secondaryColor = websiteData?.secondary_color || '#16213e';
  const fontFamily = websiteData?.font_family || 'Inter, system-ui, sans-serif';
  const customSections = websiteData?.custom_sections || [];
  const siteName = restaurant?.name || 'Our Restaurant';
  const siteUrl = `https://menucraft.lovable.app/${restaurant?.slug}`;
  const logoUrl = websiteData?.logo_url || '/og-image.png';
  const heroImageUrl = websiteData?.hero_image_url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=600&fit=crop';
  
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${title} | Order Online - MenuCraft</title>
    <meta name="description" content="${description}">
    <meta name="keywords" content="${siteName}, restaurant, food delivery, online ordering, menu, ${restaurant?.slug}">
    <meta name="author" content="${siteName}">
    <meta name="robots" content="index, follow">
    <link rel="canonical" href="${siteUrl}">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="${siteUrl}">
    <meta property="og:title" content="${title} | Order Online">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${heroImageUrl}">
    <meta property="og:site_name" content="${siteName}">
    
    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:url" content="${siteUrl}">
    <meta name="twitter:title" content="${title} | Order Online">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${heroImageUrl}">
    
    <!-- Schema.org markup for restaurant -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      "name": "${siteName}",
      "description": "${description}",
      "url": "${siteUrl}",
      "logo": "${logoUrl}",
      "image": "${heroImageUrl}",
      "priceRange": "$$",
      "servesCuisine": "Multiple Cuisines",
      "hasMenu": "${siteUrl}/menu",
      "acceptsReservations": true,
      "potentialAction": {
        "@type": "OrderAction",
        "target": {
          "@type": "EntryPoint",
          "urlTemplate": "${siteUrl}/order",
          "inLanguage": "en-US",
          "actionPlatform": [
            "http://schema.org/DesktopWebPlatform",
            "http://schema.org/IOSPlatform",
            "http://schema.org/AndroidPlatform"
          ]
        },
        "deliveryMethod": [
          "http://purl.org/goodrelations/v1#DeliveryModeOwnFleet",
          "http://purl.org/goodrelations/v1#DeliveryModePickUp"
        ]
      }
    }
    </script>
    
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: ${fontFamily};
            line-height: 1.6;
            color: #333;
            overflow-x: hidden;
        }
        
        /* Modern CSS Variables */
        :root {
            --primary-color: ${primaryColor};
            --secondary-color: ${secondaryColor};
            --accent-color: #f59e0b;
            --text-dark: #1f2937;
            --text-light: #6b7280;
            --bg-light: #f9fafb;
            --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
            --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
            --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
            --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        }
        
        /* Modern Animations */
        @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(30px); }
            to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes slideIn {
            from { opacity: 0; transform: translateX(-30px); }
            to { opacity: 1; transform: translateX(0); }
        }
        
        @keyframes zoomIn {
            from { opacity: 0; transform: scale(0.9); }
            to { opacity: 1; transform: scale(1); }
        }
        
        .animate-fade-up { animation: fadeInUp 0.8s ease-out; }
        .animate-slide-in { animation: slideIn 0.8s ease-out; }
        .animate-zoom-in { animation: zoomIn 0.8s ease-out; }
        
        /* Modern Navigation */
        .navbar {
            position: fixed;
            top: 0;
            width: 100%;
            background: rgba(255, 255, 255, 0.95);
            backdrop-filter: blur(10px);
            border-bottom: 1px solid rgba(0, 0, 0, 0.1);
            z-index: 1000;
            transition: all 0.3s ease;
        }
        
        .nav-container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 1rem 2rem;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        
        .logo {
            font-size: 1.5rem;
            font-weight: 700;
            color: var(--primary-color);
        }
        
        .nav-links {
            display: flex;
            gap: 2rem;
            list-style: none;
        }
        
        .nav-links a {
            text-decoration: none;
            color: var(--text-dark);
            font-weight: 500;
            transition: color 0.3s ease;
        }
        
        .nav-links a:hover {
            color: var(--primary-color);
        }
        
        /* Modern Hero Section */
        .hero-advanced {
            min-height: 100vh;
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            display: flex;
            align-items: center;
            justify-content: center;
            text-align: center;
            color: white;
            position: relative;
            overflow: hidden;
        }
        
        .hero-content {
            max-width: 800px;
            padding: 2rem;
            z-index: 2;
        }
        
        .hero-title {
            font-size: clamp(2.5rem, 5vw, 4rem);
            font-weight: 700;
            margin-bottom: 1rem;
            line-height: 1.2;
        }
        
        .hero-subtitle {
            font-size: clamp(1.2rem, 2.5vw, 1.8rem);
            font-weight: 300;
            margin-bottom: 1rem;
            opacity: 0.9;
        }
        
        .hero-description {
            font-size: 1.1rem;
            margin-bottom: 2rem;
            opacity: 0.8;
            max-width: 600px;
            margin-left: auto;
            margin-right: auto;
        }
        
        .cta-buttons {
            display: flex;
            gap: 1rem;
            justify-content: center;
            flex-wrap: wrap;
        }
        
        .btn {
            padding: 1rem 2rem;
            border: none;
            border-radius: 8px;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            text-decoration: none;
            display: inline-block;
            transition: all 0.3s ease;
            text-align: center;
        }
        
        .btn-primary {
            background: var(--accent-color);
            color: white;
        }
        
        .btn-primary:hover {
            background: #d97706;
            transform: translateY(-2px);
            box-shadow: var(--shadow-lg);
        }
        
        .btn-secondary {
            background: transparent;
            color: white;
            border: 2px solid white;
        }
        
        .btn-secondary:hover {
            background: white;
            color: var(--primary-color);
        }
        
        /* Features Grid */
        .features-grid {
            padding: 6rem 0;
            background: var(--bg-light);
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
            padding: 0 2rem;
        }
        
        .section-title {
            text-align: center;
            font-size: 2.5rem;
            font-weight: 700;
            color: var(--text-dark);
            margin-bottom: 3rem;
        }
        
        .features-container {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
        }
        
        .feature-card {
            background: white;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: var(--shadow-md);
            text-align: center;
            transition: all 0.3s ease;
        }
        
        .feature-card:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-xl);
        }
        
        .feature-icon {
            width: 80px;
            height: 80px;
            background: var(--primary-color);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 1rem;
            font-size: 2rem;
            color: white;
        }
        
        .feature-title {
            font-size: 1.3rem;
            font-weight: 600;
            margin-bottom: 1rem;
            color: var(--text-dark);
        }
        
        .feature-description {
            color: var(--text-light);
            line-height: 1.6;
        }
        
        /* Menu Showcase */
        .menu-showcase {
            padding: 6rem 0;
            background: white;
        }
        
        .menu-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
        }
        
        .menu-item {
            background: var(--bg-light);
            border-radius: 12px;
            overflow: hidden;
            box-shadow: var(--shadow-md);
            transition: all 0.3s ease;
        }
        
        .menu-item:hover {
            transform: translateY(-5px);
            box-shadow: var(--shadow-xl);
        }
        
        .menu-item-image {
            width: 100%;
            height: 250px;
            object-fit: cover;
        }
        
        .menu-item-content {
            padding: 1.5rem;
        }
        
        .menu-item-header {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            margin-bottom: 1rem;
        }
        
        .menu-item-name {
            font-size: 1.2rem;
            font-weight: 600;
            color: var(--text-dark);
        }
        
        .menu-item-price {
            font-size: 1.1rem;
            font-weight: 700;
            color: var(--primary-color);
        }
        
        .menu-item-description {
            color: var(--text-light);
            line-height: 1.6;
            margin-bottom: 1rem;
        }
        
        .menu-item-tags {
            display: flex;
            gap: 0.5rem;
            flex-wrap: wrap;
        }
        
        .tag {
            background: var(--primary-color);
            color: white;
            padding: 0.25rem 0.75rem;
            border-radius: 20px;
            font-size: 0.8rem;
            font-weight: 500;
        }
        
        /* Testimonials */
        .testimonials {
            padding: 6rem 0;
            background: var(--bg-light);
        }
        
        .testimonials-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 2rem;
            margin-top: 3rem;
        }
        
        .testimonial-card {
            background: white;
            padding: 2rem;
            border-radius: 12px;
            box-shadow: var(--shadow-md);
            position: relative;
        }
        
        .testimonial-text {
            font-style: italic;
            margin-bottom: 1.5rem;
            color: var(--text-dark);
            line-height: 1.6;
        }
        
        .testimonial-author {
            display: flex;
            align-items: center;
            gap: 1rem;
        }
        
        .author-image {
            width: 50px;
            height: 50px;
            border-radius: 50%;
            object-fit: cover;
        }
        
        .author-info h4 {
            font-weight: 600;
            color: var(--text-dark);
        }
        
        .author-info p {
            color: var(--text-light);
            font-size: 0.9rem;
        }
        
        .rating {
            color: var(--accent-color);
            margin-top: 0.5rem;
        }
        
        /* Contact Section */
        .contact-section {
            padding: 6rem 0;
            background: white;
        }
        
        .contact-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 4rem;
            margin-top: 3rem;
        }
        
        .contact-info {
            background: var(--bg-light);
            padding: 2rem;
            border-radius: 12px;
        }
        
        .contact-item {
            margin-bottom: 1.5rem;
        }
        
        .contact-label {
            font-weight: 600;
            color: var(--text-dark);
            margin-bottom: 0.5rem;
        }
        
        .contact-value {
            color: var(--text-light);
        }
        
        /* CTA Section */
        .cta-section {
            padding: 6rem 0;
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: white;
            text-align: center;
        }
        
        .cta-title {
            font-size: 2.5rem;
            font-weight: 700;
            margin-bottom: 1rem;
        }
        
        .cta-description {
            font-size: 1.2rem;
            margin-bottom: 2rem;
            opacity: 0.9;
        }
        
        /* Footer */
        .footer {
            background: var(--text-dark);
            color: white;
            padding: 3rem 0 2rem;
            text-align: center;
        }
        
        /* Responsive Design */
        @media (max-width: 768px) {
            .nav-links { display: none; }
            .contact-grid { grid-template-columns: 1fr; }
            .cta-buttons { flex-direction: column; align-items: center; }
            .features-container { grid-template-columns: 1fr; }
            .menu-grid { grid-template-columns: 1fr; }
            .testimonials-grid { grid-template-columns: 1fr; }
        }
    </style>
</head>
<body>
    <!-- Navigation -->
    <nav class="navbar">
        <div class="nav-container">
            <div class="logo">${restaurant?.name || 'Restaurant'}</div>
            <ul class="nav-links">
                <li><a href="#home">Home</a></li>
                <li><a href="#menu">Menu</a></li>
                <li><a href="#about">About</a></li>
                <li><a href="#contact">Contact</a></li>
            </ul>
        </div>
    </nav>

    ${customSections.length > 0 ? customSections.map((section, index) => {
      if (section.type === 'hero_advanced' && section.data) {
        return `
          <section class="hero-advanced animate-fade-up" id="home">
              <div class="hero-content">
                  <h1 class="hero-title">${section.data.title || 'Welcome'}</h1>
                  <h2 class="hero-subtitle">${section.data.subtitle || ''}</h2>
                  <p class="hero-description">${section.data.description || ''}</p>
                  <div class="cta-buttons">
                      <a href="#menu" class="btn btn-primary">${section.data.cta_primary || 'View Menu'}</a>
                      <a href="#contact" class="btn btn-secondary">${section.data.cta_secondary || 'Contact Us'}</a>
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'features_grid' && section.data) {
        const features = section.data.features || [];
        return `
          <section class="features-grid animate-slide-in">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Features'}</h2>
                  <div class="features-container">
                      ${features.map(feature => `
                          <div class="feature-card">
                              <div class="feature-icon">🍽️</div>
                              <h3 class="feature-title">${feature.title || ''}</h3>
                              <p class="feature-description">${feature.description || ''}</p>
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'menu_showcase' && section.data) {
        const categories = section.data.categories || [];
        const allItems = categories.flatMap(cat => cat.items || []);
        return `
          <section class="menu-showcase animate-zoom-in" id="menu">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Our Menu'}</h2>
                  <p style="text-align: center; color: var(--text-light); margin-bottom: 2rem;">${section.data.description || ''}</p>
                  <div class="menu-grid">
                      ${allItems.map(item => `
                          <div class="menu-item">
                              <img src="${item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'}" alt="${item.name}" class="menu-item-image">
                              <div class="menu-item-content">
                                  <div class="menu-item-header">
                                      <h3 class="menu-item-name">${item.name || ''}</h3>
                                      <span class="menu-item-price">$${item.price || ''}</span>
                                  </div>
                                  <p class="menu-item-description">${item.description || ''}</p>
                                  <div class="menu-item-tags">
                                      ${(item.tags || []).map(tag => `<span class="tag">${tag}</span>`).join('')}
                                  </div>
                              </div>
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'testimonials_advanced' && section.data) {
        const testimonials = section.data.testimonials || [];
        return `
          <section class="testimonials">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Testimonials'}</h2>
                  <div class="testimonials-grid">
                      ${testimonials.map(testimonial => `
                          <div class="testimonial-card">
                              <p class="testimonial-text">"${testimonial.text || ''}"</p>
                              <div class="testimonial-author">
                                  <img src="${testimonial.image || 'https://images.unsplash.com/photo-1494790108755-2616b612c10c?w=100&h=100&fit=crop&crop=face'}" alt="${testimonial.author}" class="author-image">
                                  <div class="author-info">
                                      <h4>${testimonial.author || ''}</h4>
                                      <p>${testimonial.role || ''}</p>
                                      <div class="rating">${'★'.repeat(testimonial.rating || 5)}</div>
                                  </div>
                              </div>
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'about_story' && section.data) {
        return `
          <section class="features-grid" id="about">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'About Us'}</h2>
                  <div style="max-width: 800px; margin: 0 auto; text-align: center;">
                      <p style="font-size: 1.1rem; color: var(--text-light); line-height: 1.8; margin-bottom: 2rem;">${section.data.story || ''}</p>
                      ${section.data.chef_info ? `
                          <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-md); margin-top: 2rem;">
                              <h3 style="color: var(--text-dark); margin-bottom: 1rem;">${section.data.chef_info.name || ''}</h3>
                              <p style="color: var(--text-light);">${section.data.chef_info.bio || ''}</p>
                          </div>
                      ` : ''}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'location_contact' && section.data) {
        return `
          <section class="contact-section" id="contact">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Contact Us'}</h2>
                  <div class="contact-grid">
                      <div class="contact-info">
                          <div class="contact-item">
                              <div class="contact-label">Address</div>
                              <div class="contact-value">${section.data.address || ''}</div>
                          </div>
                          <div class="contact-item">
                              <div class="contact-label">Phone</div>
                              <div class="contact-value">${section.data.phone || ''}</div>
                          </div>
                          <div class="contact-item">
                              <div class="contact-label">Email</div>
                              <div class="contact-value">${section.data.email || ''}</div>
                          </div>
                          <div class="contact-item">
                              <div class="contact-label">Hours</div>
                              <div class="contact-value">
                                  ${Object.entries(section.data.hours || {}).map(([day, hours]) => 
                                    `<div>${day.charAt(0).toUpperCase() + day.slice(1)}: ${hours}</div>`
                                  ).join('')}
                              </div>
                          </div>
                      </div>
                      <div style="background: var(--bg-light); border-radius: 12px; overflow: hidden;">
                          <iframe src="${section.data.map_embed || ''}" width="100%" height="300" style="border:0;" allowfullscreen="" loading="lazy"></iframe>
                      </div>
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'cta_section' && section.data) {
        return `
          <section class="cta-section">
              <div class="container">
                  <h2 class="cta-title">${section.data.title || ''}</h2>
                  <p class="cta-description">${section.data.description || ''}</p>
                  <div class="cta-buttons">
                      <a href="#contact" class="btn btn-primary">${section.data.primary_cta || 'Contact Us'}</a>
                      <a href="#menu" class="btn btn-secondary">${section.data.secondary_cta || 'View Menu'}</a>
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'hero_section' && section.data) {
        return `
          <section class="hero-advanced" style="background-image: url('${section.data.background_image || ''}'); background-size: cover; background-position: center;">
              <div style="background: rgba(0,0,0,${section.data.overlay_opacity || 0.4}); position: absolute; top: 0; left: 0; right: 0; bottom: 0;"></div>
              <div class="hero-content">
                  <h1 class="hero-title">${section.data.title || 'Welcome'}</h1>
                  <h2 class="hero-subtitle">${section.data.subtitle || ''}</h2>
                  <p class="hero-description">${section.data.description || ''}</p>
                  <div class="cta-buttons">
                      <a href="#menu" class="btn btn-primary">${section.data.cta_primary || 'View Menu'}</a>
                      <a href="#contact" class="btn btn-secondary">${section.data.cta_secondary || 'Contact Us'}</a>
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'about_us' && section.data) {
        return `
          <section class="features-grid" id="about">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'About Us'}</h2>
                  <div style="max-width: 900px; margin: 0 auto;">
                      <p style="font-size: 1.1rem; color: var(--text-light); line-height: 1.8; margin-bottom: 2rem; text-align: center;">${section.data.story || ''}</p>
                      ${section.data.chef_info ? `
                          <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-md); margin-top: 2rem; display: flex; gap: 2rem; align-items: center;">
                              ${section.data.chef_info.image ? `<img src="${section.data.chef_info.image}" alt="${section.data.chef_info.name}" style="width: 150px; height: 150px; border-radius: 50%; object-fit: cover;">` : ''}
                              <div>
                                  <h3 style="color: var(--text-dark); margin-bottom: 1rem;">${section.data.chef_info.name || ''}</h3>
                                  <p style="color: var(--text-light); margin-bottom: 1rem;">${section.data.chef_info.bio || ''}</p>
                                  ${section.data.chef_info.specialties ? `<div style="display: flex; gap: 0.5rem; flex-wrap: wrap;">${section.data.chef_info.specialties.map(s => `<span class="tag">${s}</span>`).join('')}</div>` : ''}
                              </div>
                          </div>
                      ` : ''}
                      ${section.data.values ? `
                          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 2rem;">
                              ${section.data.values.map(value => `<div style="background: var(--bg-light); padding: 1.5rem; border-radius: 8px; text-align: center; font-weight: 600; color: var(--text-dark);">✓ ${value}</div>`).join('')}
                          </div>
                      ` : ''}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'menu_preview' && section.data) {
        const items = section.data.featured_items || [];
        return `
          <section class="menu-showcase animate-zoom-in" id="menu-preview">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Our Signature Dishes'}</h2>
                  <p style="text-align: center; color: var(--text-light); margin-bottom: 3rem; font-size: 1.1rem;">${section.data.description || ''}</p>
                  <div class="menu-grid">
                      ${items.map(item => `
                          <div class="menu-item">
                              <img src="${item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'}" alt="${item.name}" class="menu-item-image">
                              <div class="menu-item-content">
                                  <div class="menu-item-header">
                                      <h3 class="menu-item-name">${item.name || ''}</h3>
                                      <span class="menu-item-price">${item.price || ''}</span>
                                  </div>
                                  <p class="menu-item-description">${item.description || ''}</p>
                                  ${item.category ? `<div class="menu-item-tags"><span class="tag">${item.category}</span>${item.is_signature ? '<span class="tag">★ Signature</span>' : ''}</div>` : ''}
                              </div>
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'full_menu' && section.data) {
        const categories = section.data.categories || [];
        return `
          <section class="menu-showcase" id="menu" style="background: var(--bg-light);">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Complete Menu'}</h2>
                  ${categories.map(category => `
                      <div style="margin-bottom: 4rem;">
                          <h3 style="font-size: 2rem; color: var(--primary-color); margin-bottom: 0.5rem; text-align: center;">${category.name || ''}</h3>
                          <p style="text-align: center; color: var(--text-light); margin-bottom: 2rem;">${category.description || ''}</p>
                          <div class="menu-grid">
                              ${(category.items || []).map(item => `
                                  <div class="menu-item">
                                      <img src="${item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'}" alt="${item.name}" class="menu-item-image">
                                      <div class="menu-item-content">
                                          <div class="menu-item-header">
                                              <h3 class="menu-item-name">${item.name || ''}</h3>
                                              <span class="menu-item-price">${item.price || ''}</span>
                                          </div>
                                          <p class="menu-item-description">${item.description || ''}</p>
                                          ${item.dietary_info || item.preparation_time || item.spice_level ? `
                                              <div class="menu-item-tags">
                                                  ${item.preparation_time ? `<span class="tag">🕒 ${item.preparation_time}</span>` : ''}
                                                  ${item.spice_level ? `<span class="tag">🌶️ ${item.spice_level}</span>` : ''}
                                                  ${(item.dietary_info || []).map(diet => `<span class="tag">${diet}</span>`).join('')}
                                                  ${item.is_available === false ? '<span class="tag" style="background: #dc2626;">Unavailable</span>' : ''}
                                              </div>
                                          ` : ''}
                                      </div>
                                  </div>
                              `).join('')}
                          </div>
                      </div>
                  `).join('')}
              </div>
          </section>`;
      } else if (section.type === 'gallery' && section.data) {
        const images = section.data.images || [];
        return `
          <section class="gallery-section" style="padding: 4rem 0;">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Gallery'}</h2>
                  <p style="text-align: center; color: var(--text-light); margin-bottom: 3rem; font-size: 1.1rem;">${section.data.description || ''}</p>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem;">
                      ${images.map(img => `
                          <div style="position: relative; overflow: hidden; border-radius: 12px; aspect-ratio: 1; cursor: pointer; transition: transform 0.3s ease;">
                              <img src="${img.url || ''}" alt="${img.caption || ''}" style="width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s ease;" onmouseover="this.style.transform='scale(1.1)'" onmouseout="this.style.transform='scale(1)'">
                              ${img.caption ? `<div style="position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.7)); padding: 1rem; color: white; font-size: 0.9rem;">${img.caption}</div>` : ''}
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'reviews_testimonials' && section.data) {
        const testimonials = section.data.testimonials || [];
        return `
          <section class="testimonials">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Customer Reviews'}</h2>
                  ${section.data.overall_rating ? `
                      <div style="text-align: center; margin-bottom: 3rem;">
                          <div style="font-size: 3rem; font-weight: 700; color: var(--accent-color);">${section.data.overall_rating}</div>
                          <div style="color: var(--text-light); font-size: 1.1rem;">Based on ${section.data.total_reviews || 0} reviews</div>
                      </div>
                  ` : ''}
                  <div class="testimonials-grid">
                      ${testimonials.map(testimonial => `
                          <div class="testimonial-card">
                              <div style="color: var(--accent-color); font-size: 1.5rem; margin-bottom: 1rem;">${'★'.repeat(testimonial.rating || 5)}</div>
                              <p class="testimonial-text">"${testimonial.text || ''}"</p>
                              <div class="testimonial-author">
                                  ${testimonial.author_image ? `<img src="${testimonial.author_image}" alt="${testimonial.author}" class="author-image">` : ''}
                                  <div class="author-info">
                                      <h4>${testimonial.author || ''}</h4>
                                      <p>${testimonial.platform || ''} • ${testimonial.date || ''}</p>
                                  </div>
                              </div>
                          </div>
                      `).join('')}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'special_offers' && section.data) {
        const offers = section.data.offers || [];
        const events = section.data.events || [];
        return `
          <section style="padding: 4rem 0; background: linear-gradient(135deg, #ff6b35, #f7931e);">
              <div class="container">
                  <h2 class="section-title" style="color: white;">${section.data.title || 'Special Offers & Events'}</h2>
                  ${offers.length > 0 ? `
                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem; margin-bottom: 3rem;">
                          ${offers.map(offer => `
                              <div style="background: rgba(255,255,255,0.95); padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-lg);">
                                  ${offer.image ? `<img src="${offer.image}" alt="${offer.title}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">` : ''}
                                  <h3 style="color: var(--primary-color); font-size: 1.5rem; margin-bottom: 0.5rem;">${offer.title || ''}</h3>
                                  <p style="color: var(--text-light); margin-bottom: 1rem;">${offer.description || ''}</p>
                                  <div style="display: flex; justify-content: space-between; align-items: center;">
                                      <span style="background: var(--accent-color); color: white; padding: 0.5rem 1rem; border-radius: 8px; font-weight: 700; font-size: 1.2rem;">${offer.discount || ''}</span>
                                      ${offer.valid_until ? `<span style="color: var(--text-light); font-size: 0.9rem;">Until ${offer.valid_until}</span>` : ''}
                                  </div>
                                  ${offer.terms ? `<p style="color: var(--text-light); font-size: 0.8rem; margin-top: 1rem; border-top: 1px solid #e5e7eb; padding-top: 1rem;">${offer.terms}</p>` : ''}
                              </div>
                          `).join('')}
                      </div>
                  ` : ''}
                  ${events.length > 0 ? `
                      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 2rem;">
                          ${events.map(event => `
                              <div style="background: rgba(255,255,255,0.95); padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-lg);">
                                  ${event.image ? `<img src="${event.image}" alt="${event.title}" style="width: 100%; height: 200px; object-fit: cover; border-radius: 8px; margin-bottom: 1rem;">` : ''}
                                  <h3 style="color: var(--primary-color); font-size: 1.3rem; margin-bottom: 0.5rem;">${event.title || ''}</h3>
                                  <p style="color: var(--text-light); margin-bottom: 1rem;">${event.description || ''}</p>
                                  <div style="color: var(--text-dark); font-weight: 600;">
                                      📅 ${event.date || ''} • 🕒 ${event.time || ''}
                                  </div>
                              </div>
                          `).join('')}
                      </div>
                  ` : ''}
              </div>
          </section>`;
      } else if (section.type === 'opening_hours' && section.data) {
        const regularHours = section.data.regular_hours || {};
        const deliveryHours = section.data.delivery_hours || {};
        return `
          <section style="padding: 4rem 0; background: var(--bg-light);">
              <div class="container">
                  <h2 class="section-title">${section.data.title || 'Opening Hours'}</h2>
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 3rem; max-width: 900px; margin: 2rem auto 0;">
                      <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-md);">
                          <h3 style="color: var(--primary-color); margin-bottom: 1.5rem; text-align: center; font-size: 1.3rem;">🏪 Restaurant Hours</h3>
                          <div style="space-y: 0.5rem;">
                              ${Object.entries(regularHours).map(([day, hours]) => `
                                  <div style="display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6;">
                                      <span style="font-weight: 600; text-transform: capitalize; color: var(--text-dark);">${day}</span>
                                      <span style="color: var(--text-light);">${hours}</span>
                                  </div>
                              `).join('')}
                          </div>
                      </div>
                      ${Object.keys(deliveryHours).length > 0 ? `
                          <div style="background: white; padding: 2rem; border-radius: 12px; box-shadow: var(--shadow-md);">
                              <h3 style="color: var(--primary-color); margin-bottom: 1.5rem; text-align: center; font-size: 1.3rem;">🚚 Delivery Hours</h3>
                              <div style="space-y: 0.5rem;">
                                  ${Object.entries(deliveryHours).map(([day, hours]) => `
                                      <div style="display: flex; justify-content: space-between; padding: 0.75rem 0; border-bottom: 1px solid #f3f4f6;">
                                          <span style="font-weight: 600; text-transform: capitalize; color: var(--text-dark);">${day}</span>
                                          <span style="color: var(--text-light);">${hours}</span>
                                      </div>
                                  `).join('')}
                              </div>
                          </div>
                      ` : ''}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'social_media' && section.data) {
        const platforms = section.data.platforms || {};
        return `
          <section style="padding: 4rem 0; background: linear-gradient(135deg, #667eea, #764ba2);">
              <div class="container">
                  <h2 class="section-title" style="color: white;">${section.data.title || 'Follow Our Journey'}</h2>
                  <p style="text-align: center; color: rgba(255,255,255,0.9); margin-bottom: 3rem; font-size: 1.1rem;">${section.data.description || 'Stay connected with us on social media'}</p>
                  <div style="display: flex; gap: 2rem; justify-content: center; flex-wrap: wrap;">
                      ${platforms.instagram ? `
                          <a href="${platforms.instagram.url}" target="_blank" style="background: white; padding: 1.5rem; border-radius: 12px; text-decoration: none; text-align: center; min-width: 150px; box-shadow: var(--shadow-lg); transition: transform 0.3s ease;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                              <div style="font-size: 2rem; margin-bottom: 0.5rem;">📷</div>
                              <div style="font-weight: 600; color: var(--text-dark);">${platforms.instagram.handle}</div>
                              <div style="color: var(--text-light); font-size: 0.9rem;">${platforms.instagram.followers} followers</div>
                          </a>
                      ` : ''}
                      ${platforms.facebook ? `
                          <a href="${platforms.facebook.url}" target="_blank" style="background: white; padding: 1.5rem; border-radius: 12px; text-decoration: none; text-align: center; min-width: 150px; box-shadow: var(--shadow-lg); transition: transform 0.3s ease;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                              <div style="font-size: 2rem; margin-bottom: 0.5rem;">👍</div>
                              <div style="font-weight: 600; color: var(--text-dark);">${platforms.facebook.handle}</div>
                              <div style="color: var(--text-light); font-size: 0.9rem;">${platforms.facebook.followers} followers</div>
                          </a>
                      ` : ''}
                      ${platforms.twitter ? `
                          <a href="${platforms.twitter.url}" target="_blank" style="background: white; padding: 1.5rem; border-radius: 12px; text-decoration: none; text-align: center; min-width: 150px; box-shadow: var(--shadow-lg); transition: transform 0.3s ease;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                              <div style="font-size: 2rem; margin-bottom: 0.5rem;">🐦</div>
                              <div style="font-weight: 600; color: var(--text-dark);">${platforms.twitter.handle}</div>
                              <div style="color: var(--text-light); font-size: 0.9rem;">${platforms.twitter.followers} followers</div>
                          </a>
                      ` : ''}
                      ${platforms.youtube ? `
                          <a href="${platforms.youtube.url}" target="_blank" style="background: white; padding: 1.5rem; border-radius: 12px; text-decoration: none; text-align: center; min-width: 150px; box-shadow: var(--shadow-lg); transition: transform 0.3s ease;" onmouseover="this.style.transform='translateY(-5px)'" onmouseout="this.style.transform='translateY(0)'">
                              <div style="font-size: 2rem; margin-bottom: 0.5rem;">📺</div>
                              <div style="font-weight: 600; color: var(--text-dark);">${platforms.youtube.handle}</div>
                              <div style="color: var(--text-light); font-size: 0.9rem;">${platforms.youtube.subscribers} subscribers</div>
                          </a>
                      ` : ''}
                  </div>
              </div>
          </section>`;
      } else if (section.type === 'footer' && section.data) {
        const quickLinks = section.data.quick_links || [];
        const policies = section.data.policies || [];
        return `
          <footer class="footer" style="background: var(--primary-color); color: white; padding: 3rem 0 1.5rem;">
              <div class="container">
                  <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 3rem; margin-bottom: 2rem;">
                      <div>
                          <h3 style="font-size: 1.5rem; margin-bottom: 0.5rem;">${section.data.restaurant_name || ''}</h3>
                          <p style="opacity: 0.8; margin-bottom: 1rem;">${section.data.tagline || ''}</p>
                      </div>
                      ${quickLinks.length > 0 ? `
                          <div>
                              <h4 style="font-size: 1.1rem; margin-bottom: 1rem;">Quick Links</h4>
                              <div style="display: flex; flex-direction: column; gap: 0.5rem;">
                                  ${quickLinks.map(link => `<a href="${link.url || '#'}" style="color: rgba(255,255,255,0.8); text-decoration: none; transition: color 0.3s;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">${link.text || ''}</a>`).join('')}
                              </div>
                          </div>
                      ` : ''}
                      ${section.data.contact_summary ? `
                          <div>
                              <h4 style="font-size: 1.1rem; margin-bottom: 1rem;">Contact</h4>
                              <div style="display: flex; flex-direction: column; gap: 0.5rem; opacity: 0.8;">
                                  <div>📍 ${section.data.contact_summary.address || ''}</div>
                                  <div>📞 ${section.data.contact_summary.phone || ''}</div>
                                  <div>✉️ ${section.data.contact_summary.email || ''}</div>
                              </div>
                          </div>
                      ` : ''}
                  </div>
                  <div style="border-top: 1px solid rgba(255,255,255,0.2); padding-top: 1.5rem; display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 1rem;">
                      <p style="opacity: 0.8;">${section.data.copyright || ''}</p>
                      ${policies.length > 0 ? `
                          <div style="display: flex; gap: 1.5rem;">
                              ${policies.map(policy => `<a href="${policy.url || '#'}" style="color: rgba(255,255,255,0.8); text-decoration: none; font-size: 0.9rem;" onmouseover="this.style.color='white'" onmouseout="this.style.color='rgba(255,255,255,0.8)'">${policy.text || ''}</a>`).join('')}
                          </div>
                      ` : ''}
                  </div>
              </div>
          </footer>`;
      }
      return '';
    }).join('') : `
      <section class="hero-advanced">
          <div class="hero-content">
              <h1 class="hero-title">Welcome to ${restaurant?.name || 'Our Restaurant'}</h1>
              <h2 class="hero-subtitle">Experience exceptional dining</h2>
              <p class="hero-description">Discover amazing flavors and create unforgettable memories</p>
              <div class="cta-buttons">
                  <a href="#menu" class="btn btn-primary">View Menu</a>
                  <a href="#contact" class="btn btn-secondary">Contact Us</a>
              </div>
          </div>
      </section>
    `}

    <!-- Footer -->
    <footer class="footer">
        <div class="container">
            <p>&copy; 2024 ${restaurant?.name || 'Restaurant'}. All rights reserved.</p>
        </div>
    </footer>

    <script>
        // Smooth scrolling for navigation links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            });
        });

        // Navbar background on scroll
        window.addEventListener('scroll', () => {
            const navbar = document.querySelector('.navbar');
            if (window.scrollY > 100) {
                navbar.style.background = 'rgba(255, 255, 255, 0.98)';
            } else {
                navbar.style.background = 'rgba(255, 255, 255, 0.95)';
            }
        });

        // Intersection Observer for animations
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                }
            });
        }, observerOptions);

        document.querySelectorAll('.animate-fade-up, .animate-slide-in, .animate-zoom-in').forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(30px)';
            el.style.transition = 'all 0.8s ease-out';
            observer.observe(el);
        });
    </script>
</body>
</html>`;
}
