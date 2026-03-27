
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Star, Clock, MapPin, Phone, Globe, Search, Filter, TrendingUp, Award } from "lucide-react";
import { SEO, generateRestaurantStructuredData } from "@/components/SEO";

type MenuItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
};

type MenuCategory = {
  id: string;
  name: string;
  description: string | null;
  menu_items: MenuItem[];
};

type Restaurant = {
  id: string;
  name: string;
  description: string | null;
  slug: string;
  created_at: string;
  updated_at: string;
  pos_enabled: boolean;
};

const RestaurantMenu = () => {
  const { restaurant } = useParams<{ restaurant: string }>();
  const [searchQuery, setSearchQuery] = useState("");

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

  const { data: menuData, isLoading: menuLoading, error } = useQuery({
    queryKey: ["menu", restaurant],
    queryFn: async () => {
      if (!restaurantData?.id) throw new Error("Restaurant not found");

      // Get categories with menu items
      const { data: categories } = await supabase
        .from("menu_categories")
        .select(`
          id,
          name,
          description,
          menu_items (
            id,
            name,
            slug,
            description,
            price,
            image_url,
            is_available
          )
        `)
        .eq("restaurant_id", restaurantData.id)
        .order("display_order", { ascending: true });

      return categories;
    },
    enabled: !!restaurantData?.id,
  });

  const isLoading = restaurantLoading || menuLoading;

  // Filter menu data based on search query and hide empty categories
  const filteredMenuData = menuData?.filter(category => {
    // Only show categories that have items
    if (!category.menu_items || category.menu_items.length === 0) return false;

    // If there's a search query, filter items within categories
    if (searchQuery) {
      const filteredItems = category.menu_items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      return filteredItems.length > 0;
    }

    return true;
  }).map(category => ({
    ...category,
    menu_items: searchQuery
      ? category.menu_items.filter(item =>
        item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
      : category.menu_items
  }));

  // Get recommended dishes (highest priced items as example)
  const recommendedDishes = menuData?.flatMap(category => category.menu_items)
    .filter(item => item.is_available)
    .sort((a, b) => Math.random() - 0.5) // Random selection
    .slice(0, 3) || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
        {/* Restaurant Header Skeleton */}
        <div className="relative h-96 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600">
          <div className="absolute inset-0 bg-black bg-opacity-40" />
          <div className="container mx-auto px-4 py-8 relative z-10">
            <Skeleton className="h-12 w-80 mb-4 bg-white/20" />
            <Skeleton className="h-6 w-96 mb-2 bg-white/20" />
            <Skeleton className="h-4 w-64 bg-white/20" />
          </div>
        </div>

        {/* Menu Skeleton */}
        <div className="container mx-auto p-4 space-y-8 -mt-20 relative z-20">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-4">
              <Skeleton className="h-8 w-48" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-32" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto p-4">
        <p className="text-red-500">Error loading menu: {error.message}</p>
      </div>
    );
  }

  // Mock rating and timing data (in real app, this would come from the database)
  const mockRating = (Math.random() * 2 + 3).toFixed(1);
  const mockDeliveryTime = "30-45 mins";

  // Generate SEO data for menu page
  const menuStructuredData = generateRestaurantStructuredData(restaurantData, null);
  const menuSeoTitle = `${restaurantData?.name} Menu | Order Online - MenuCraft`;
  const menuSeoDescription = `Browse ${restaurantData?.name}'s delicious menu. Order online for delivery or pickup. ${filteredMenuData?.length || 0} menu categories available.`;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-red-50 to-pink-50">
      <SEO
        title={menuSeoTitle}
        description={menuSeoDescription}
        canonical={`${window.location.origin}/${restaurant}/menu`}
        keywords={`${restaurantData?.name} menu, food delivery, online ordering, restaurant menu, ${restaurant}`}
        structuredData={menuStructuredData}
      />
      {/* Restaurant Header - Enhanced */}
      <div className="relative h-96 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url("https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&h=400&fit=crop")`,
            filter: 'brightness(0.7)'
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />

        {/* Floating elements for visual appeal */}
        <div className="absolute top-10 right-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-20 left-20 w-32 h-32 bg-yellow-400/20 rounded-full blur-2xl"></div>

        <div className="container mx-auto px-4 py-12 relative z-10 text-white">
          <div className="max-w-4xl">
            <div className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <Award className="h-4 w-4 mr-2 text-yellow-400" />
              <span className="text-sm font-medium">Premium Restaurant</span>
            </div>

            <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white to-yellow-200 bg-clip-text text-transparent">
              {restaurantData?.name}
            </h1>
            <p className="text-xl md:text-2xl mb-6 opacity-90 leading-relaxed">
              {restaurantData?.description || "Experience culinary excellence with every bite"}
            </p>
            <div className="flex flex-wrap items-center gap-6 text-sm">
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="font-semibold text-lg">{mockRating}</span>
                <span className="opacity-80">(200+ reviews)</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <Clock className="h-5 w-5 text-green-400" />
                <span className="font-medium">{mockDeliveryTime}</span>
              </div>
              <div className="flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
                <MapPin className="h-5 w-5 text-blue-400" />
                <span className="font-medium">Free Delivery</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Search Bar Section */}
      <div className="container mx-auto px-4 -mt-12 relative z-30 mb-8">
        <Card className="bg-white/95 backdrop-blur-sm shadow-2xl border-0 p-6">
          <div className="flex items-center gap-4 max-w-2xl mx-auto">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <Input
                placeholder="Search for dishes, ingredients, or cuisines..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 pr-4 py-3 text-lg border-2 border-gray-200 focus:border-orange-500 rounded-xl"
              />
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Filter className="h-5 w-5" />
              <span className="text-sm font-medium">Filters</span>
            </div>
          </div>

          {searchQuery && (
            <div className="mt-4 text-center">
              <p className="text-gray-600">
                {filteredMenuData?.reduce((total, cat) => total + cat.menu_items.length, 0) || 0} dishes found for "{searchQuery}"
              </p>
            </div>
          )}
        </Card>
      </div>

      {/* Restaurant Info Cards - Enhanced */}
      <div className="container mx-auto px-4 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white border-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Star className="h-6 w-6" />
              </div>
              <div>
                <p className="text-blue-100 text-sm">Rating</p>
                <p className="font-bold text-xl">{mockRating} ⭐</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white border-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Clock className="h-6 w-6" />
              </div>
              <div>
                <p className="text-green-100 text-sm">Delivery</p>
                <p className="font-bold text-xl">{mockDeliveryTime}</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white border-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <MapPin className="h-6 w-6" />
              </div>
              <div>
                <p className="text-purple-100 text-sm">Location</p>
                <p className="font-bold text-lg">Available</p>
              </div>
            </div>
          </Card>
          <Card className="p-6 bg-gradient-to-br from-orange-500 to-red-500 text-white border-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <TrendingUp className="h-6 w-6" />
              </div>
              <div>
                <p className="text-orange-100 text-sm">Popular</p>
                <p className="font-bold text-lg">Hot Dishes</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Recommended Dishes Section */}
      {recommendedDishes.length > 0 && (
        <div className="container mx-auto px-4 mb-12">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-red-500 text-white rounded-full mb-4">
              <TrendingUp className="h-5 w-5" />
              <span className="font-semibold">Chef's Recommendations</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Must-Try Dishes</h2>
            <p className="text-gray-600">Handpicked by our culinary experts</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedDishes.map((item, index) => (
              <Link
                key={item.id}
                to={`/${restaurant}/menu/${item.slug}`}
                className="block group"
              >
                <Card className="overflow-hidden hover:shadow-2xl transition-all duration-500 group-hover:scale-105 bg-white border-0 shadow-lg relative">
                  <div className="absolute top-4 left-4 z-10">
                    <Badge className="bg-gradient-to-r from-orange-500 to-red-500 text-white border-0">
                      #{index + 1} Recommended
                    </Badge>
                  </div>

                  <div className="aspect-video relative overflow-hidden">
                    <img
                      src={item.image_url || "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop"}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </div>

                  <div className="p-6">
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-orange-600 transition-colors">
                      {item.name}
                    </h3>
                    <p className="text-gray-600 mb-4 line-clamp-2">
                      {item.description || "A delicious dish prepared with the finest ingredients"}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold text-green-600">
                        ₹{item.price.toFixed(0)}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-400 fill-current" />
                        <span className="text-sm text-gray-600">
                          {(Math.random() * 2 + 3).toFixed(1)}
                        </span>
                      </div>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Menu Categories */}
      <div className="container mx-auto px-4 pb-12">
        {filteredMenuData?.map((category: MenuCategory) => (
          <section key={category.id} className="mb-16">
            <div className="text-center mb-8">
              <h2 className="text-4xl font-bold text-gray-900 mb-3 bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                {category.name}
              </h2>
              {category.description && (
                <p className="text-gray-600 text-lg max-w-2xl mx-auto leading-relaxed">
                  {category.description}
                </p>
              )}
              <div className="w-24 h-1 bg-gradient-to-r from-orange-500 to-red-500 mx-auto mt-4 rounded-full"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {category.menu_items.map((item) => (
                <Link
                  key={item.id}
                  to={`/${restaurant}/menu/${item.slug}`}
                  className="block group"
                >
                  <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 group-hover:scale-105 bg-white border-0 shadow-lg h-full">
                    <div className="aspect-video relative overflow-hidden">
                      <img
                        src={item.image_url || "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop"}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

                      {!item.is_available && (
                        <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                          <Badge variant="secondary" className="text-lg px-4 py-2">
                            Currently Unavailable
                          </Badge>
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex flex-col justify-between flex-grow">
                      <div>
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-orange-600 transition-colors leading-tight">
                            {item.name}
                          </h3>
                          {item.is_available && (
                            <Badge className="bg-green-100 text-green-700 text-xs shrink-0 ml-2">
                              Available
                            </Badge>
                          )}
                        </div>

                        {item.description && (
                          <p className="text-gray-600 mb-4 line-clamp-3 leading-relaxed">
                            {item.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-4 mt-auto">
                        <span className="text-2xl font-bold text-green-600">
                          ₹{item.price.toFixed(0)}
                        </span>

                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                            <span className="text-sm text-gray-600">
                              {(Math.random() * 2 + 3).toFixed(1)}
                            </span>
                          </div>
                          {item.is_available && (
                            <div className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                              Order Now
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </section>
        ))}

        {(!filteredMenuData || filteredMenuData.length === 0) && (
          <div className="text-center py-20">
            <div className="text-gray-500">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <Search className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-medium mb-3">
                {searchQuery ? "No dishes found" : "No menu available"}
              </h3>
              <p className="text-lg">
                {searchQuery
                  ? `Try searching for something else or clear your search.`
                  : "This restaurant hasn't added their menu yet."
                }
              </p>
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="mt-4 px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Clear Search
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default RestaurantMenu;
