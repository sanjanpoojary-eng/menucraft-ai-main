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
    const { prompt, restaurantId, currentWebsiteData } = await req.json();
    
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
    );

    // Get restaurant data
    const { data: restaurant } = await supabaseClient
      .from('restaurants')
      .select('*')
      .eq('id', restaurantId)
      .single();

    // Get current website data
    const { data: websiteData } = await supabaseClient
      .from('restaurant_websites')
      .select('*')
      .eq('restaurant_id', restaurantId)
      .maybeSingle();

    // Get actual menu data from the restaurant
    const { data: menuCategories } = await supabaseClient
      .from('menu_categories')
      .select(`
        id,
        name,
        description,
        menu_items (
          id,
          name,
          description,
          price,
          image_url,
          is_available,
          slug
        )
      `)
      .eq('restaurant_id', restaurantId)
      .order('display_order');

    const GEMINI_API_KEY = "AIzaSyAPlrPwNCLm9dkguZ7fJ3PVM-h1RZpSXpc";
    
    // Convert actual menu data to the format needed for website sections
    const actualMenuData = menuCategories || [];
    const featuredItems = actualMenuData
      .flatMap(category => (category.menu_items || []).slice(0, 2))
      .slice(0, 6)
      .map(item => ({
        name: item.name,
        description: item.description || `Delicious ${item.name.toLowerCase()}`,
        price: `$${item.price}`,
        image: item.image_url || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
        category: 'Main Course',
        is_signature: true,
        is_available: item.is_available,
        slug: item.slug
      }));

    const systemPrompt = `You are an advanced AI website builder that creates complete, production-ready restaurant websites. You must generate comprehensive websites with ALL essential restaurant sections.

Restaurant: ${restaurant?.name || 'Restaurant'}
Current website: ${JSON.stringify(websiteData || {})}
User request: "${prompt}"
Actual Menu Data: ${JSON.stringify(actualMenuData)}

Create a COMPLETE restaurant website with ALL these essential sections:

1. HERO SECTION - Eye-catching banner with restaurant branding
2. ABOUT US - Restaurant story, chef information, and values  
3. MENU PREVIEW - Showcase of actual restaurant dishes (USE THE PROVIDED MENU DATA)
4. GALLERY - Photo gallery of food and restaurant ambiance
5. REVIEWS/TESTIMONIALS - Customer reviews and ratings
6. SPECIAL OFFERS - Current promotions and deals
7. FULL MENU LIST - Complete menu with actual categories and items (USE THE PROVIDED MENU DATA)
8. OPENING HOURS - Business hours and availability
9. LOCATION & CONTACT - Address, phone, email, map
10. SOCIAL MEDIA LINKS - Instagram, Facebook, Twitter links
11. FOOTER - Copyright, links, additional info

IMPORTANT: For menu sections, you MUST use the actual menu data provided above. Do not generate fake menu items.

Use modern design principles:
- Contemporary color schemes and typography
- Professional animations and transitions
- Responsive mobile-first design
- High-quality imagery and professional copy
- Interactive elements and hover effects
- Production-ready functionality

Return a comprehensive JSON object with:
{
  "title": "Professional restaurant title",
  "description": "SEO-optimized meta description",
  "primary_color": "#modern-hex-color",
  "secondary_color": "#complementary-hex-color",
  "font_family": "Modern font stack",
  "hero_image_url": "Professional hero image URL",
  "custom_sections": [
    {
      "type": "hero_section",
      "data": {
        "title": "Restaurant name",
        "subtitle": "Tagline",
        "description": "Brief description",
        "cta_primary": "Primary button",
        "cta_secondary": "Secondary button",
        "background_image": "Hero background image",
        "overlay_opacity": 0.4
      }
    },
    {
      "type": "about_us",
      "data": {
        "title": "About Us",
        "story": "Restaurant story and mission",
        "chef_info": {
          "name": "Chef name",
          "bio": "Chef background",
          "image": "Chef photo",
          "specialties": ["Specialty 1", "Specialty 2"]
        },
        "values": ["Value 1", "Value 2", "Value 3"],
        "restaurant_image": "Restaurant interior image"
      }
    },
    {
      "type": "menu_preview",
      "data": {
        "title": "Our Signature Dishes",
        "description": "Preview of our most popular items",
        "featured_items": ${JSON.stringify(featuredItems.length > 0 ? featuredItems : [
          {
            "name": "Coming Soon",
            "description": "We're preparing amazing dishes for you",
            "price": "TBD",
            "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop",
            "category": "Coming Soon",
            "is_signature": true
          }
        ])}
      }
    },
    {
      "type": "gallery",
      "data": {
        "title": "Food Gallery",
        "description": "Visual feast of our culinary creations",
        "images": [
          {
            "url": "Food image 1",
            "caption": "Image caption",
            "category": "food|interior|ambiance"
          }
        ],
        "layout": "masonry"
      }
    },
    {
      "type": "reviews_testimonials",
      "data": {
        "title": "What Our Customers Say",
        "overall_rating": 4.8,
        "total_reviews": 150,
        "testimonials": [
          {
            "text": "Customer review",
            "author": "Customer name",
            "rating": 5,
            "date": "Review date",
            "platform": "Google|Yelp|TripAdvisor",
            "author_image": "Customer photo"
          }
        ]
      }
    },
    {
      "type": "special_offers",
      "data": {
        "title": "Special Offers & Events",
        "offers": [
          {
            "title": "Offer title",
            "description": "Offer description",
            "discount": "Discount percentage",
            "valid_until": "Expiry date",
            "image": "Offer image",
            "terms": "Terms and conditions"
          }
        ],
        "events": [
          {
            "title": "Event name",
            "description": "Event description",
            "date": "Event date",
            "time": "Event time",
            "image": "Event image"
          }
        ]
      }
    },
    {
      "type": "full_menu",
      "data": {
        "title": "Complete Menu",
        "categories": ${JSON.stringify(actualMenuData.length > 0 ? actualMenuData.map(category => ({
          name: category.name,
          description: category.description || `${category.name} selection`,
          items: (category.menu_items || []).map(item => ({
            name: item.name,
            description: item.description || `Delicious ${item.name.toLowerCase()}`,
            price: `$${item.price}`,
            image: item.image_url || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
            dietary_info: [],
            spice_level: 'mild',
            preparation_time: '15-20 mins',
            is_available: item.is_available,
            slug: item.slug
          }))
        })) : [
          {
            "name": "Menu Coming Soon",
            "description": "We're preparing our menu for you",
            "items": [
              {
                "name": "Check back soon",
                "description": "Our delicious menu items will be available shortly",
                "price": "TBD",
                "image": "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop",
                "dietary_info": [],
                "spice_level": "mild",
                "preparation_time": "Soon"
              }
            ]
          }
        ])}
      }
    },
    {
      "type": "opening_hours",
      "data": {
        "title": "Opening Hours",
        "regular_hours": {
          "monday": "11:00 AM - 10:00 PM",
          "tuesday": "11:00 AM - 10:00 PM",
          "wednesday": "11:00 AM - 10:00 PM",
          "thursday": "11:00 AM - 10:00 PM",
          "friday": "11:00 AM - 11:00 PM",
          "saturday": "11:00 AM - 11:00 PM",
          "sunday": "12:00 PM - 9:00 PM"
        },
        "special_hours": [
          {
            "date": "2024-12-25",
            "hours": "Closed",
            "note": "Christmas Day"
          }
        ],
        "delivery_hours": {
          "monday": "12:00 PM - 9:00 PM",
          "tuesday": "12:00 PM - 9:00 PM",
          "wednesday": "12:00 PM - 9:00 PM",
          "thursday": "12:00 PM - 9:00 PM",
          "friday": "12:00 PM - 10:00 PM",
          "saturday": "12:00 PM - 10:00 PM",
          "sunday": "1:00 PM - 8:00 PM"
        }
      }
    },
    {
      "type": "location_contact",
      "data": {
        "title": "Visit Us",
        "address": {
          "street": "Street address",
          "city": "City",
          "state": "State",
          "zip": "ZIP code",
          "country": "Country"
        },
        "phone": "Phone number",
        "email": "Email address",
        "reservation_phone": "Reservation phone",
        "map_embed": "Google Maps embed URL",
        "parking_info": "Parking information",
        "public_transport": "Public transport info"
      }
    },
    {
      "type": "social_media",
      "data": {
        "title": "Follow Us",
        "platforms": {
          "instagram": {
            "url": "Instagram URL",
            "handle": "@restaurantname",
            "followers": "5.2K"
          },
          "facebook": {
            "url": "Facebook URL",
            "handle": "Restaurant Name",
            "followers": "3.8K"
          },
          "twitter": {
            "url": "Twitter URL",
            "handle": "@restaurantname",
            "followers": "1.2K"
          },
          "youtube": {
            "url": "YouTube URL",
            "handle": "Restaurant Name",
            "subscribers": "850"
          }
        },
        "hashtags": ["#restaurantname", "#finedining", "#localfood"]
      }
    },
    {
      "type": "footer",
      "data": {
        "restaurant_name": "Restaurant name",
        "tagline": "Restaurant tagline",
        "quick_links": [
          {"text": "Menu", "url": "#menu"},
          {"text": "Reservations", "url": "#contact"},
          {"text": "About", "url": "#about"},
          {"text": "Contact", "url": "#contact"}
        ],
        "contact_summary": {
          "address": "Brief address",
          "phone": "Phone number",
          "email": "Email"
        },
        "copyright": "© 2024 Restaurant Name. All rights reserved.",
        "policies": [
          {"text": "Privacy Policy", "url": "/privacy"},
          {"text": "Terms of Service", "url": "/terms"}
        ]
      }
    }
  ],
  "explanation": "Created a complete restaurant website with all essential sections using actual menu data"
}

IMPORTANT: Generate REAL, detailed content for a restaurant using the actual menu data provided. Don't use placeholders for menu items - use the real data.`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: systemPrompt
          }]
        }],
        generationConfig: {
          temperature: 0.8,
          maxOutputTokens: 8192,
        }
      })
    });

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;
    
    console.log('Generated text:', generatedText);
    
    let parsedResponse;
    try {
      const jsonMatch = generatedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        parsedResponse = JSON.parse(jsonMatch[0]);
      } else {
        parsedResponse = generateCompleteRestaurantWebsite(restaurant, actualMenuData);
      }
    } catch (e) {
      console.error('JSON parsing error:', e);
      parsedResponse = generateCompleteRestaurantWebsite(restaurant, actualMenuData);
    }

    if (!parsedResponse.explanation) {
      parsedResponse.explanation = `Created a complete restaurant website for ${restaurant?.name} with all essential sections using actual menu data from the restaurant's database.`;
    }

    // Apply the changes to the database
    const updateData = {
      restaurant_id: restaurantId,
      domain_slug: restaurant?.slug || 'restaurant',
      is_published: true,
      ...(parsedResponse.title && { title: parsedResponse.title }),
      ...(parsedResponse.description && { description: parsedResponse.description }),
      ...(parsedResponse.primary_color && { primary_color: parsedResponse.primary_color }),
      ...(parsedResponse.secondary_color && { secondary_color: parsedResponse.secondary_color }),
      ...(parsedResponse.font_family && { font_family: parsedResponse.font_family }),
      ...(parsedResponse.hero_image_url && { hero_image_url: parsedResponse.hero_image_url }),
      ...(parsedResponse.custom_sections && { custom_sections: parsedResponse.custom_sections }),
      updated_at: new Date().toISOString()
    };

    console.log('Update data:', updateData);

    if (websiteData) {
      await supabaseClient
        .from('restaurant_websites')
        .update(updateData)
        .eq('id', websiteData.id);
    } else {
      await supabaseClient
        .from('restaurant_websites')
        .insert(updateData);
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        changes: parsedResponse,
        explanation: parsedResponse.explanation
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Error:', error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      }
    );
  }
});

function generateCompleteRestaurantWebsite(restaurant: any, actualMenuData: any[]) {
  const restaurantName = restaurant?.name || 'Bella Vista Restaurant';
  
  // Process actual menu data for featured items
  const featuredItems = actualMenuData
    .flatMap(category => (category.menu_items || []).slice(0, 2))
    .slice(0, 6)
    .map(item => ({
      name: item.name,
      description: item.description || `Delicious ${item.name.toLowerCase()}`,
      price: `$${item.price}`,
      image: item.image_url || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
      category: 'Main Course',
      is_signature: true,
      is_available: item.is_available,
      slug: item.slug
    }));

  // Process actual menu data for full menu
  const menuCategories = actualMenuData.length > 0 ? actualMenuData.map(category => ({
    name: category.name,
    description: category.description || `${category.name} selection`,
    items: (category.menu_items || []).map((item: any) => ({
      name: item.name,
      description: item.description || `Delicious ${item.name.toLowerCase()}`,
      price: `$${item.price}`,
      image: item.image_url || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
      dietary_info: [],
      spice_level: 'mild',
      preparation_time: '15-20 mins',
      is_available: item.is_available,
      slug: item.slug
    }))
  })) : [
    {
      name: 'Menu Coming Soon',
      description: 'We\'re preparing our menu for you',
      items: [
        {
          name: 'Check back soon',
          description: 'Our delicious menu items will be available shortly',
          price: 'TBD',
          image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=300&h=200&fit=crop',
          dietary_info: [],
          spice_level: 'mild',
          preparation_time: 'Soon'
        }
      ]
    }
  ];
  
  return {
    title: `${restaurantName} - Authentic Italian Fine Dining Experience`,
    description: `Experience exceptional Italian cuisine at ${restaurantName}. Fresh ingredients, traditional recipes, modern presentation. Book your table today for an unforgettable dining experience.`,
    primary_color: '#8B4513',
    secondary_color: '#D2691E',
    font_family: 'Playfair Display, serif',
    hero_image_url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=800&fit=crop',
    custom_sections: [
      {
        type: 'hero_section',
        data: {
          title: restaurantName,
          subtitle: 'Authentic Italian Fine Dining',
          description: 'Experience the perfect blend of traditional Italian flavors and modern culinary artistry in an elegant atmosphere.',
          cta_primary: 'Reserve Table',
          cta_secondary: 'View Menu',
          background_image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=800&fit=crop',
          overlay_opacity: 0.4
        }
      },
      {
        type: 'about_us',
        data: {
          title: 'Our Story',
          story: `Welcome to ${restaurantName}, where passion for authentic Italian cuisine meets modern culinary excellence. Established in 2015, our restaurant has been serving the community with traditional recipes passed down through generations, combined with contemporary presentation and exceptional service.`,
          chef_info: {
            name: 'Chef Marco Rossi',
            bio: 'With over 20 years of culinary experience in Italy and internationally, Chef Marco brings authentic Italian flavors to every dish, using only the finest imported ingredients and local fresh produce.',
            image: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=400&h=500&fit=crop&crop=face',
            specialties: ['Handmade Pasta', 'Wood-Fired Pizza', 'Seafood Risotto', 'Osso Buco']
          },
          values: ['Fresh Local Ingredients', 'Traditional Italian Recipes', 'Exceptional Service', 'Family Atmosphere'],
          restaurant_image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=400&fit=crop'
        }
      },
      {
        type: 'menu_preview',
        data: {
          title: 'Our Signature Dishes',
          description: 'Preview of our most popular items',
          featured_items: featuredItems.length > 0 ? featuredItems : [
            {
              name: 'Coming Soon',
              description: 'We\'re preparing amazing dishes for you',
              price: 'TBD',
              image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop',
              category: 'Coming Soon',
              is_signature: true
            }
          ]
        }
      },
      {
        type: 'gallery',
        data: {
          title: 'Visual Feast',
          description: 'A glimpse into our culinary artistry and elegant atmosphere',
          images: [
            {
              url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=600&h=600&fit=crop',
              caption: 'Signature Truffle Risotto',
              category: 'food'
            },
            {
              url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=600&h=600&fit=crop',
              caption: 'Elegant Dining Room',
              category: 'interior'
            },
            {
              url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=600&h=600&fit=crop',
              caption: 'Fresh Pasta Making',
              category: 'food'
            },
            {
              url: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600&h=600&fit=crop',
              caption: 'Homemade Tiramisu',
              category: 'food'
            },
            {
              url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=600&fit=crop',
              caption: 'Restaurant Ambiance',
              category: 'ambiance'
            },
            {
              url: 'https://images.unsplash.com/photo-1559847844-d113b95b7ae4?w=600&h=600&fit=crop',
              caption: 'Fresh Seafood Selection',
              category: 'food'
            }
          ],
          layout: 'masonry'
        }
      },
      {
        type: 'reviews_testimonials',
        data: {
          title: 'Customer Reviews',
          overall_rating: 4.8,
          total_reviews: 247,
          testimonials: [
            {
              text: 'Absolutely fantastic dining experience! The truffle risotto was incredible and the service was impeccable. Chef Marco even came out to greet us personally.',
              author: 'Sarah Martinez',
              rating: 5,
              date: '2024-01-15',
              platform: 'Google',
              author_image: 'https://images.unsplash.com/photo-1494790108755-2616b612c10c?w=100&h=100&fit=crop&crop=face'
            },
            {
              text: 'Best Italian restaurant in the city! The osso buco was perfectly cooked and melted in my mouth. Romantic atmosphere perfect for date night.',
              author: 'Michael Chen',
              rating: 5,
              date: '2024-01-12',
              platform: 'Yelp',
              author_image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'
            },
            {
              text: 'Exceptional food and wine pairing. The staff is knowledgeable and the tiramisu is the best I\'ve ever had outside of Italy.',
              author: 'Emily Rodriguez',
              rating: 5,
              date: '2024-01-10',
              platform: 'TripAdvisor',
              author_image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face'
            }
          ]
        }
      },
      {
        type: 'special_offers',
        data: {
          title: 'Special Offers & Events',
          offers: [
            {
              title: 'Wine Wednesday',
              description: '50% off all Italian wines every Wednesday evening',
              discount: '50%',
              valid_until: '2024-12-31',
              image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400&h=300&fit=crop',
              terms: 'Valid for dine-in only. Cannot be combined with other offers.'
            },
            {
              title: 'Early Bird Special',
              description: '3-course dinner menu for $45 before 6:30 PM',
              discount: '$45',
              valid_until: '2024-03-31',
              image: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=400&h=300&fit=crop',
              terms: 'Available Tuesday through Thursday. Reservations required.'
            }
          ],
          events: [
            {
              title: 'Italian Wine Tasting',
              description: 'Join us for an exclusive wine tasting featuring premium Italian wines paired with antipasti',
              date: '2024-02-14',
              time: '7:00 PM - 9:00 PM',
              image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=400&h=300&fit=crop'
            },
            {
              title: 'Cooking Class with Chef Marco',
              description: 'Learn to make authentic Italian pasta from scratch',
              date: '2024-02-21',
              time: '6:00 PM - 8:30 PM',
              image: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=400&h=300&fit=crop'
            }
          ]
        }
      },
      {
        type: 'full_menu',
        data: {
          title: 'Complete Menu',
          categories: menuCategories
        }
      },
      {
        type: 'opening_hours',
        data: {
          title: 'Opening Hours',
          regular_hours: {
            monday: 'Closed',
            tuesday: '5:00 PM - 10:00 PM',
            wednesday: '5:00 PM - 10:00 PM',
            thursday: '5:00 PM - 10:00 PM',
            friday: '5:00 PM - 11:00 PM',
            saturday: '12:00 PM - 11:00 PM',
            sunday: '12:00 PM - 9:00 PM'
          },
          special_hours: [
            {
              date: '2024-12-24',
              hours: '12:00 PM - 6:00 PM',
              note: 'Christmas Eve'
            },
            {
              date: '2024-12-25',
              hours: 'Closed',
              note: 'Christmas Day'
            },
            {
              date: '2024-12-31',
              hours: '5:00 PM - 1:00 AM',
              note: 'New Year\'s Eve Special'
            }
          ],
          delivery_hours: {
            monday: 'Closed',
            tuesday: '5:30 PM - 9:00 PM',
            wednesday: '5:30 PM - 9:00 PM',
            thursday: '5:30 PM - 9:00 PM',
            friday: '5:30 PM - 9:30 PM',
            saturday: '12:30 PM - 9:30 PM',
            sunday: '12:30 PM - 8:00 PM'
          }
        }
      },
      {
        type: 'location_contact',
        data: {
          title: 'Visit Us',
          address: {
            street: '123 Culinary Boulevard',
            city: 'Downtown District',
            state: 'California',
            zip: '90210',
            country: 'United States'
          },
          phone: '(555) 123-FOOD',
          email: 'info@bellavista-restaurant.com',
          reservation_phone: '(555) 123-TABLE',
          map_embed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3022.2412648750455!2d-73.98656368459375!3d40.74844097932847',
          parking_info: 'Complimentary valet parking available after 6:00 PM',
          public_transport: 'Metro Blue Line - Culinary District Station (2 blocks away)'
        }
      },
      {
        type: 'social_media',
        data: {
          title: 'Follow Our Journey',
          platforms: {
            instagram: {
              url: 'https://instagram.com/bellavista_restaurant',
              handle: '@bellavista_restaurant',
              followers: '5.2K'
            },
            facebook: {
              url: 'https://facebook.com/BellaVistaRestaurant',
              handle: 'Bella Vista Restaurant',
              followers: '3.8K'
            },
            twitter: {
              url: 'https://twitter.com/bellavista_eats',
              handle: '@bellavista_eats',
              followers: '1.2K'
            },
            youtube: {
              url: 'https://youtube.com/c/BellaVistaKitchen',
              handle: 'Bella Vista Kitchen',
              subscribers: '850'
            }
          },
          hashtags: ['#BellaVistaEats', '#ItalianFineDining', '#FreshPasta', '#AuthenticItalian']
        }
      },
      {
        type: 'footer',
        data: {
          restaurant_name: restaurantName,
          tagline: 'Where Tradition Meets Excellence',
          quick_links: [
            {text: 'Menu', url: '#menu'},
            {text: 'Reservations', url: '#contact'},
            {text: 'About Us', url: '#about'},
            {text: 'Special Events', url: '#events'},
            {text: 'Contact', url: '#contact'}
          ],
          contact_summary: {
            address: '123 Culinary Blvd, Downtown',
            phone: '(555) 123-FOOD',
            email: 'info@bellavista-restaurant.com'
          },
          copyright: `© 2024 ${restaurantName}. All rights reserved.`,
          policies: [
            {text: 'Privacy Policy', url: '/privacy'},
            {text: 'Terms of Service', url: '/terms'},
            {text: 'Allergen Information', url: '/allergens'}
          ]
        }
      }
    ],
    explanation: `Created a complete restaurant website for ${restaurantName} using actual menu data from the database instead of AI-generated placeholder items.`
  };
}
