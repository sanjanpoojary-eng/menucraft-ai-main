
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ExternalLink, Star, MapPin, Clock, Phone, Mail } from "lucide-react";
import { SEO, generateRestaurantStructuredData } from "@/components/SEO";

type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
};

type RestaurantWebsite = {
  id: string;
  restaurant_id: string;
  domain_slug: string;
  title: string | null;
  description: string | null;
  hero_image_url: string | null;
  logo_url: string | null;
  primary_color: string | null;
  secondary_color: string | null;
  font_family: string | null;
  is_published: boolean;
  custom_sections: any[] | null;
};

const RestaurantWebsite = () => {
  const { restaurant } = useParams<{ restaurant: string }>();

  const { data: restaurantData, isLoading: restaurantLoading } = useQuery({
    queryKey: ["restaurant", restaurant],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("restaurants")
        .select("*")
        .eq("slug", restaurant)
        .eq("is_visible", true)
        .single();

      if (error) throw error;
      return data as Restaurant;
    },
  });

  const { data: websiteData, isLoading: websiteLoading } = useQuery({
    queryKey: ["restaurant-website", restaurantData?.id],
    queryFn: async () => {
      if (!restaurantData?.id) return null;

      const { data, error } = await supabase
        .from("restaurant_websites")
        .select("*")
        .eq("restaurant_id", restaurantData.id)
        .maybeSingle();

      if (error) throw error;
      return data as RestaurantWebsite | null;
    },
    enabled: !!restaurantData?.id,
  });

  const isLoading = restaurantLoading || websiteLoading;

  // Helper function to render address objects as strings
  const renderAddressString = (address: any) => {
    if (!address) return 'Address not available';

    if (typeof address === 'string') {
      return address;
    }

    if (typeof address === 'object') {
      const parts = [];
      if (address.street) parts.push(address.street);
      if (address.city) parts.push(address.city);
      if (address.state) parts.push(address.state);
      if (address.zip) parts.push(address.zip);
      if (address.country) parts.push(address.country);

      return parts.length > 0 ? parts.join(', ') : 'Address not available';
    }

    return 'Address not available';
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SEO
          title="Loading Restaurant..."
          description="Loading restaurant information"
        />
        <div className="container mx-auto px-4 py-8">
          <Skeleton className="h-12 w-80 mb-4" />
          <Skeleton className="h-6 w-96 mb-8" />
          <Skeleton className="h-64 w-full" />
        </div>
      </div>
    );
  }

  if (!restaurantData) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <SEO
          title="Restaurant Not Found - MenuCraft"
          description="The restaurant you're looking for doesn't exist."
          robots="noindex, follow"
        />
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Restaurant Not Found</h1>
          <p className="text-gray-600 mb-4">The restaurant you're looking for doesn't exist.</p>
          <Link to="/restaurants">
            <Button>Browse All Restaurants</Button>
          </Link>
        </div>
      </div>
    );
  }

  // Generate SEO data
  const restaurantTitle = websiteData?.title || restaurantData.name;
  const restaurantDescription = websiteData?.description || restaurantData.description || `Visit ${restaurantData.name} for amazing food and exceptional dining experience.`;
  const structuredData = generateRestaurantStructuredData(restaurantData, websiteData);

  // Function to render AI-generated sections with modern styling
  const renderSection = (section: any, index: number) => {
    switch (section.type) {
      case 'hero_advanced':
        return (
          <section key={index} className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 text-white flex items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-black bg-opacity-30" />
            <div className="max-w-4xl mx-auto text-center px-6 py-20 relative z-10">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight animate-fade-in">
                {section.data.title || restaurantData.name}
              </h1>
              <h2 className="text-2xl md:text-3xl font-light mb-6 opacity-90">
                {section.data.subtitle || 'Experience exceptional dining'}
              </h2>
              <p className="text-xl mb-8 opacity-80 max-w-2xl mx-auto leading-relaxed">
                {section.data.description || restaurantData.description || 'Discover amazing flavors and create unforgettable memories.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to={`/${restaurant}/menu`}>
                  <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                    {section.data.cta_primary || 'View Menu'}
                  </Button>
                </Link>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 text-lg font-semibold rounded-lg">
                  {section.data.cta_secondary || 'Contact Us'}
                </Button>
              </div>
            </div>
          </section>
        );

      case 'about_story':
        return (
          <section key={index} className="py-20 bg-white">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="text-4xl font-bold mb-8 text-gray-900">
                {section.data.title || 'Our Story'}
              </h2>
              <p className="text-xl text-gray-700 leading-relaxed mb-12">
                {section.data.story || 'Our restaurant story goes here...'}
              </p>
              {section.data.chef_info && (
                <div className="bg-gray-50 p-8 rounded-xl">
                  <h3 className="text-2xl font-semibold mb-4 text-gray-900">
                    Meet Our Chef: {section.data.chef_info.name}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {section.data.chef_info.bio}
                  </p>
                </div>
              )}
            </div>
          </section>
        );

      case 'menu_showcase':
        const categories = section.data.categories || [];
        const allItems = categories.flatMap((cat: any) => cat.items || []);

        return (
          <section key={index} className="py-20 bg-gray-50" id="menu">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-6 text-gray-900">
                {section.data.title || 'Our Menu'}
              </h2>
              <p className="text-xl text-center text-gray-600 mb-16 max-w-3xl mx-auto">
                {section.data.description || 'Explore our delicious offerings'}
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {allItems.slice(0, 6).map((item: any, itemIndex: number) => (
                  <div key={itemIndex} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="h-48 bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center overflow-hidden">
                      <img
                        src={item.image || 'https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop'}
                        alt={item.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          const parent = target.parentElement;
                          if (parent) {
                            parent.innerHTML = '<div class="text-4xl">🍽️</div>';
                          }
                        }}
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-xl font-semibold text-gray-900">
                          {item.name || 'Menu Item'}
                        </h3>
                        <span className="text-xl font-bold text-green-600">
                          ${item.price || '0.00'}
                        </span>
                      </div>
                      <p className="text-gray-600 mb-4 leading-relaxed">
                        {item.description || 'Delicious menu item description'}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(item.tags || []).map((tag: string, tagIndex: number) => (
                          <span key={tagIndex} className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-full font-medium">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="text-center mt-12">
                <Link to={`/${restaurant}/menu`}>
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4">
                    View Full Menu
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        );

      case 'gallery':
        return (
          <section key={index} className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'Gallery'}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(section.data.images || []).map((image: any, imgIndex: number) => (
                  <div key={imgIndex} className="aspect-square bg-gray-200 rounded-xl overflow-hidden hover:scale-105 transition-transform duration-300">
                    <img
                      src={image.url || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=400&fit=crop'}
                      alt={image.alt || 'Gallery image'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'testimonials_advanced':
        return (
          <section key={index} className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'What Our Customers Say'}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(section.data.testimonials || []).map((testimonial: any, testIndex: number) => (
                  <div key={testIndex} className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="mb-6">
                      <div className="flex text-yellow-400 mb-4">
                        {[...Array(testimonial.rating || 5)].map((_, i) => (
                          <Star key={i} className="h-5 w-5 fill-current" />
                        ))}
                      </div>
                      <p className="text-gray-700 italic text-lg leading-relaxed">
                        "{testimonial.text || 'Great experience!'}"
                      </p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-4 overflow-hidden">
                        <img
                          src={testimonial.image || 'https://images.unsplash.com/photo-1494790108755-2616b612c10c?w=100&h=100&fit=crop&crop=face'}
                          alt={testimonial.author}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              parent.innerHTML = '<div class="text-xl">👤</div>';
                            }
                          }}
                        />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {testimonial.author || 'Customer'}
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {testimonial.role || 'Verified Customer'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'special_offers':
        return (
          <section key={index} className="py-20 bg-gradient-to-br from-orange-500 to-red-600 text-white">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16">
                {section.data.title || 'Special Offers'}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(section.data.offers || []).map((offer: any, offerIndex: number) => (
                  <div key={offerIndex} className="bg-white/10 backdrop-blur-md p-8 rounded-xl border border-white/20">
                    <h3 className="text-2xl font-bold mb-4">{offer.title}</h3>
                    <p className="text-lg mb-4 opacity-90">{offer.description}</p>
                    <div className="text-3xl font-bold mb-4">{offer.discount}</div>
                    <p className="text-sm opacity-75">{offer.validity}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );

      case 'opening_hours':
        return (
          <section key={index} className="py-20 bg-white">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="text-4xl font-bold mb-16 text-gray-900">
                {section.data.title || 'Opening Hours'}
              </h2>
              <div className="bg-gray-50 p-8 rounded-xl">
                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-xl font-semibold mb-4 flex items-center justify-center">
                      <Clock className="mr-2" /> Restaurant Hours
                    </h3>
                    <div className="space-y-2">
                      {Object.entries(section.data.hours || {}).map(([day, hours]) => (
                        <div key={day} className="flex justify-between">
                          <span className="capitalize font-medium">{day}:</span>
                          <span>{hours as string}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {section.data.delivery_hours && (
                    <div>
                      <h3 className="text-xl font-semibold mb-4">Delivery Hours</h3>
                      <div className="space-y-2">
                        {Object.entries(section.data.delivery_hours).map(([day, hours]) => (
                          <div key={day} className="flex justify-between">
                            <span className="capitalize font-medium">{day}:</span>
                            <span>{hours as string}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        );

      case 'location_contact':
        return (
          <section key={index} className="py-20 bg-gray-50" id="contact">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'Visit Us'}
              </h2>
              <div className="grid md:grid-cols-2 gap-12">
                <div className="bg-white p-8 rounded-xl shadow-lg">
                  <h3 className="text-2xl font-semibold mb-6 text-gray-900">Contact Information</h3>
                  <div className="space-y-6">
                    <div className="flex items-start">
                      <MapPin className="h-6 w-6 text-blue-600 mr-3 mt-1" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Address</h4>
                        <p className="text-gray-700">{renderAddressString(section.data.address)}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Phone className="h-6 w-6 text-blue-600 mr-3 mt-1" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Phone</h4>
                        <p className="text-gray-700">{section.data.phone || '(555) 123-4567'}</p>
                      </div>
                    </div>
                    <div className="flex items-start">
                      <Mail className="h-6 w-6 text-blue-600 mr-3 mt-1" />
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-1">Email</h4>
                        <p className="text-gray-700">{section.data.email || 'info@restaurant.com'}</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-200 rounded-xl overflow-hidden">
                  <div className="h-96 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <MapPin className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                      <p className="text-lg">Interactive Map</p>
                      <p className="text-sm">Google Maps integration</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>
        );

      case 'social_media':
        return (
          <section key={index} className="py-20 bg-blue-600 text-white">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="text-4xl font-bold mb-8">
                {section.data.title || 'Follow Us'}
              </h2>
              <p className="text-xl mb-12 opacity-90">
                {section.data.description || 'Stay connected with us on social media'}
              </p>
              <div className="flex justify-center gap-8">
                {(section.data.social_links || []).map((link: any, linkIndex: number) => (
                  <a key={linkIndex} href={link.url} className="bg-white/20 p-4 rounded-full hover:bg-white/30 transition-colors">
                    <div className="text-2xl">{link.icon || '📱'}</div>
                    <div className="text-sm mt-2">{link.followers || '1k+'}</div>
                  </a>
                ))}
              </div>
            </div>
          </section>
        );

      default:
        return (
          <section key={index} className="py-16 bg-gray-100">
            <div className="max-w-4xl mx-auto text-center px-6">
              <h2 className="text-3xl font-bold mb-4 text-gray-900">
                {section.data.title || 'Custom Section'}
              </h2>
              <p className="text-gray-600">
                {section.data.description || 'Custom content section'}
              </p>
            </div>
          </section>
        );
    }
  };

  // If website is not published or doesn't exist, show default page
  if (!websiteData || !websiteData.is_published || !websiteData.custom_sections || websiteData.custom_sections.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SEO
          title={`${restaurantTitle} | Order Online - MenuCraft`}
          description={restaurantDescription}
          canonical={`${window.location.origin}/${restaurantData.slug}`}
          ogImage={websiteData?.hero_image_url || websiteData?.logo_url}
          keywords={`${restaurantData.name}, restaurant, food delivery, online ordering, menu, ${restaurantData.slug}`}
          structuredData={structuredData}
        />
        {/* Default Restaurant Page */}
        <div
          className="relative h-80 bg-gradient-to-r from-blue-600 to-purple-600"
          style={{
            backgroundColor: websiteData?.primary_color || '#2563eb'
          }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: websiteData?.hero_image_url
                ? `url(${websiteData.hero_image_url})`
                : `url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop")`
            }}
          />
          <div className="absolute inset-0 bg-black bg-opacity-50" />
          <div className="container mx-auto px-4 py-8 relative z-10 text-white h-full flex items-center">
            <div className="max-w-4xl">
              <h1 className="text-4xl md:text-5xl font-bold mb-4">
                {restaurantData.name}
              </h1>
              <p className="text-lg md:text-xl mb-8 opacity-90">
                {restaurantData.description || "Welcome to our restaurant"}
              </p>
              <div className="flex gap-4">
                <Link to={`/${restaurant}/menu`}>
                  <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100">
                    View Menu
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-16">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Welcome to {restaurantData.name}
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              {restaurantData.description || "Discover our delicious menu and enjoy a great dining experience."}
            </p>
            <Link to={`/${restaurant}/menu`}>
              <Button size="lg">
                Explore Our Menu
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Custom AI-generated website with modern styling
  return (
    <div
      className="min-h-screen"
      style={{
        fontFamily: websiteData.font_family || 'Inter, system-ui, sans-serif',
        backgroundColor: websiteData.secondary_color + '10' || '#f8fafc'
      }}
    >
      <SEO
        title={`${restaurantTitle} | Order Online - MenuCraft`}
        description={restaurantDescription}
        canonical={`${window.location.origin}/${restaurantData.slug}`}
        ogImage={websiteData?.hero_image_url || websiteData?.logo_url}
        keywords={`${restaurantData.name}, restaurant, food delivery, online ordering, menu, ${restaurantData.slug}`}
        structuredData={structuredData}
      />
      {/* Modern Navigation */}
      <nav className="fixed top-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex justify-between items-center">
            <div className="text-2xl font-bold text-gray-900">
              {restaurantData?.name || 'Restaurant Name'}
            </div>
            <div className="hidden md:flex space-x-8">
              <a href="#home" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</a>
              <a href="#menu" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Menu</a>
              <a href="#about" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">About</a>
              <a href="#contact" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact</a>
            </div>
          </div>
        </div>
      </nav>

      {/* Add top padding to account for fixed nav */}
      <div className="pt-20">
        {/* Render AI-generated sections */}
        {websiteData.custom_sections.map((section: any, index: number) =>
          renderSection(section, index)
        )}
      </div>

      {/* Modern Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <h3 className="text-2xl font-bold mb-4">{restaurantData?.name || 'Restaurant Name'}</h3>
          <p className="text-gray-400 mb-6">Experience exceptional dining with us</p>
          <div className="flex justify-center gap-6 mb-6">
            <Link to={`/${restaurant}/menu`} className="text-gray-400 hover:text-white transition-colors">
              Menu
            </Link>
            <a href="#contact" className="text-gray-400 hover:text-white transition-colors">Contact</a>
            <a href="#about" className="text-gray-400 hover:text-white transition-colors">About</a>
          </div>
          <p className="text-gray-500">&copy; 2024 {restaurantData?.name || 'Restaurant Name'}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default RestaurantWebsite;
