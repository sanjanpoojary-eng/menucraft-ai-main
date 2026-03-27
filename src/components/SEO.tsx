import { useEffect } from 'react';

interface SEOProps {
  title: string;
  description: string;
  canonical?: string;
  ogImage?: string;
  ogType?: string;
  keywords?: string;
  author?: string;
  robots?: string;
  structuredData?: object;
}

export const SEO = ({
  title,
  description,
  canonical,
  ogImage = '/menucraft_lighttheam_logo.png',
  ogType = 'website',
  keywords,
  author,
  robots = 'index, follow',
  structuredData
}: SEOProps) => {
  useEffect(() => {
    // Set title
    document.title = title;

    // Helper function to update or create meta tags
    const updateMetaTag = (name: string, content: string, property = false) => {
      const attribute = property ? 'property' : 'name';
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      
      if (element) {
        element.setAttribute('content', content);
      } else {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        element.setAttribute('content', content);
        document.head.appendChild(element);
      }
    };

    // Update meta tags
    updateMetaTag('description', description);
    updateMetaTag('robots', robots);
    
    if (keywords) {
      updateMetaTag('keywords', keywords);
    }
    
    if (author) {
      updateMetaTag('author', author);
    }

    // Open Graph tags
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', ogType, true);
    updateMetaTag('og:image', ogImage, true);
    
    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', ogImage);

    // Canonical URL
    if (canonical) {
      let linkElement = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
      if (linkElement) {
        linkElement.href = canonical;
      } else {
        linkElement = document.createElement('link');
        linkElement.rel = 'canonical';
        linkElement.href = canonical;
        document.head.appendChild(linkElement);
      }
    }

    // Structured Data
    if (structuredData) {
      let scriptElement = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
      if (scriptElement) {
        scriptElement.textContent = JSON.stringify(structuredData);
      } else {
        scriptElement = document.createElement('script');
        scriptElement.type = 'application/ld+json';
        scriptElement.textContent = JSON.stringify(structuredData);
        document.head.appendChild(scriptElement);
      }
    }

    // Set viewport for mobile optimization
    let viewportElement = document.querySelector('meta[name="viewport"]');
    if (!viewportElement) {
      viewportElement = document.createElement('meta');
      viewportElement.setAttribute('name', 'viewport');
      viewportElement.setAttribute('content', 'width=device-width, initial-scale=1.0');
      document.head.appendChild(viewportElement);
    }

  }, [title, description, canonical, ogImage, ogType, keywords, author, robots, structuredData]);

  return null;
};

// Helper function to generate restaurant structured data
export const generateRestaurantStructuredData = (restaurant: any, website?: any) => {
  const baseUrl = window.location.origin;
  
  return {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    "name": restaurant.name,
    "description": website?.description || restaurant.description || `Delicious food at ${restaurant.name}`,
    "url": `${baseUrl}/${restaurant.slug}`,
          "logo": website?.logo_url || `${baseUrl}/menucraft_lighttheam_logo.png`,
      "image": website?.hero_image_url || `${baseUrl}/menucraft_lighttheam_logo.png`,
    "priceRange": "$$",
    "servesCuisine": "Multiple Cuisines",
    "hasMenu": `${baseUrl}/${restaurant.slug}/menu`,
    "acceptsReservations": true,
    "potentialAction": {
      "@type": "OrderAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${baseUrl}/${restaurant.slug}/order`,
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
  };
};

// Helper function to generate menu item structured data
export const generateMenuItemStructuredData = (menuItem: any, restaurant: any) => {
  const baseUrl = window.location.origin;
  
  return {
    "@context": "https://schema.org",
    "@type": "MenuItem",
    "name": menuItem.name,
    "description": menuItem.description,
    "image": menuItem.image_url || `${baseUrl}/placeholder.svg`,
    "offers": {
      "@type": "Offer",
      "price": menuItem.price,
      "priceCurrency": "INR",
      "availability": menuItem.is_available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
    },
    "suitableForDiet": [],
    "nutrition": {},
    "menuAddOn": [],
    "hasMenuSection": {
      "@type": "MenuSection",
      "name": "Menu",
      "hasMenuItem": {
        "@type": "MenuItem",
        "name": menuItem.name
      }
    }
  };
};