
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, SlidersHorizontal, ArrowUpDown } from "lucide-react";
import { RestaurantCard } from "@/components/restaurants/RestaurantCard";
import { RestaurantFilters } from "@/components/restaurants/Filters";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuContent as DropdownContent
} from "@/components/ui/dropdown-menu";
import { BannersCarousel } from "@/components/restaurants/BannersCarousel";
import { PromotionalAds } from "@/components/restaurants/PromotionalAds";
import { OffersTicker } from "@/components/restaurants/OffersTicker";

// Extended type to include joined data
type RestaurantData = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
  restaurant_websites: {
    hero_image_url: string | null;
    logo_url: string | null;
    description: string | null;
  }[];
};

const CUISINES = [
  "North Indian",
  "South Indian",
  "Chinese",
  "Italian",
  "Fast Food",
  "Biryani",
  "Desserts",
  "Beverages",
  "Continental"
];

const OrderByOptions = [
  { label: "Relevance", value: "relevance" },
  { label: "Rating: High to Low", value: "rating_desc" },
  { label: "Delivery Time: Fast to Slow", value: "time_asc" },
  { label: "Cost: Low to High", value: "cost_asc" },
  { label: "Cost: High to Low", value: "cost_desc" },
];

const RestaurantsPage = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisines, setSelectedCuisines] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState([0, 100]);
  const [sortBy, setSortBy] = useState("relevance");

  const { data: restaurants, isLoading } = useQuery({
    queryKey: ['restaurants-full'],
    queryFn: async () => {
      // Fetch restaurants with website details
      const { data, error } = await supabase
        .from('restaurants')
        .select('*, restaurant_websites(hero_image_url, logo_url, description)')
        .eq('is_visible', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as RestaurantData[];
    }
  });

  // Derived state and filtering
  const processedRestaurants = useMemo(() => {
    if (!restaurants) return [];

    // Map to a more usable format and add mock data for missing fields
    let processed = restaurants.map(r => {
      // Mock data generation based on ID to be consistent
      // Use simple hashing of ID string characters
      const hash = r.id.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

      const mockRating = ((hash % 20) + 30) / 10; // 3.0 to 4.9
      const mockTime = 30 + (hash % 4) * 5; // 30, 35, 40, 45
      const mockPrice = (hash % 3) + 1; // 1, 2, 3 ($ signs)

      // Determine cuisine based on description or name, or random fallback
      let detectedCuisines = CUISINES.filter(c =>
      (r.restaurant_websites?.[0]?.description?.toLowerCase().includes(c.toLowerCase()) ||
        r.description?.toLowerCase().includes(c.toLowerCase()) ||
        r.name.toLowerCase().includes(c.toLowerCase()))
      );

      if (detectedCuisines.length === 0) {
        // Deterministic random cuisine
        detectedCuisines = [CUISINES[hash % CUISINES.length]];
      }

      return {
        id: r.id,
        name: r.name,
        slug: r.slug,
        created_at: r.created_at,
        hero_image_url: r.restaurant_websites?.[0]?.hero_image_url,
        logo_url: r.restaurant_websites?.[0]?.logo_url,
        // Prefer website description if available, else restaurant description
        description: r.restaurant_websites?.[0]?.description || r.description,
        rating: Number(mockRating.toFixed(1)),
        delivery_time: `${mockTime}-${mockTime + 15} min`,
        min_order: 100 + (hash % 5) * 50,
        address: "123 Main St, City Center", // Placeholder
        phone: "+91 98765 43210",
        website: `https://${r.slug}.menucraft.com`, // Virtual subdomain
        cuisine: detectedCuisines,
        priceLevel: mockPrice // 1: Low, 2: Med, 3: High
      };
    });

    // 1. Search Filter
    if (searchTerm) {
      const lowerTerm = searchTerm.toLowerCase();
      processed = processed.filter(r =>
        r.name.toLowerCase().includes(lowerTerm) ||
        r.description?.toLowerCase().includes(lowerTerm) ||
        r.cuisine?.some(c => c.toLowerCase().includes(lowerTerm))
      );
    }

    // 2. Cuisine Filter
    if (selectedCuisines.length > 0) {
      processed = processed.filter(r =>
        r.cuisine?.some(c => selectedCuisines.includes(c))
      );
    }

    // 3. Sorting
    const sorted = [...processed];
    switch (sortBy) {
      case "rating_desc":
        sorted.sort((a, b) => b.rating - a.rating);
        break;
      case "time_asc":
        sorted.sort((a, b) => parseInt(a.delivery_time) - parseInt(b.delivery_time));
        break;
      case "cost_asc":
        sorted.sort((a, b) => a.min_order - b.min_order);
        break;
      case "cost_desc":
        sorted.sort((a, b) => b.min_order - a.min_order);
        break;
      default:
        // Relevance - default order
        break;
    }

    return sorted;
  }, [restaurants, searchTerm, selectedCuisines, sortBy]);

  const handleCuisineChange = (cuisine: string) => {
    setSelectedCuisines(prev =>
      prev.includes(cuisine)
        ? prev.filter(c => c !== cuisine)
        : [...prev, cuisine]
    );
  };

  const handleClearFilters = () => {
    setSelectedCuisines([]);
    setPriceRange([0, 100]);
    setSearchTerm("");
    setSortBy("relevance");
  };

  // Mobile layout components
  const Header = () => (
    <div className="bg-white sticky top-0 z-30 shadow-sm border-b border-gray-100">
      <div className="container mx-auto px-4 py-4 space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">All Restaurants</h1>
            <div className="flex items-center text-gray-500 text-sm mt-1 cursor-pointer hover:text-orange-500">
              <MapPin className="h-4 w-4 mr-1" />
              <span className="truncate max-w-[200px]">Current Location • Manipal</span>
            </div>
          </div>
          {/* Mobile Filter */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">Filters</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>Filters</SheetTitle>
                  <SheetDescription>Find the perfect restaurant</SheetDescription>
                </SheetHeader>
                <div className="mt-4">
                  <RestaurantFilters
                    cuisines={CUISINES}
                    selectedCuisines={selectedCuisines}
                    onCuisineChange={handleCuisineChange}
                    priceRange={priceRange}
                    onPriceRangeChange={setPriceRange} // Mock
                    onClearFilters={handleClearFilters}
                  />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <Input
              type="text"
              placeholder="Search for restaurants, cuisines..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 h-10 w-full bg-gray-50 border-gray-200 focus:bg-white focus:border-orange-500 transition-all rounded-full"
            />
          </div>
          <div className="flex items-center gap-2 lg:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full sm:w-auto justify-between">
                  <span>Sort by</span>
                  <ArrowUpDown className="h-4 w-4 ml-2" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {OrderByOptions.map((option) => (
                  <DropdownMenuItem
                    key={option.value}
                    onClick={() => setSortBy(option.value)}
                    className={sortBy === option.value ? "bg-orange-50 text-orange-600 font-medium" : ""}
                  >
                    {option.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <OffersTicker />
      <Header />

      <div className="container mx-auto px-4 py-8">
        <BannersCarousel />

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar Filters (Desktop) */}
          <div className="hidden lg:block w-64 flex-shrink-0">
            <div className="bg-white p-6 rounded-xl shadow-sm sticky top-24 border border-gray-100">
              <RestaurantFilters
                cuisines={CUISINES}
                selectedCuisines={selectedCuisines}
                onCuisineChange={handleCuisineChange}
                priceRange={priceRange}
                onPriceRangeChange={setPriceRange}
                onClearFilters={handleClearFilters}
              />
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {/* Desktop Sort Bar */}
            <div className="hidden lg:flex items-center justify-between mb-6">
              <p className="text-gray-600 font-medium">
                {processedRestaurants.length} Restaurants found
              </p>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-500">Sort by:</span>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="sm" className="font-semibold text-gray-900 gap-1 hover:bg-gray-100">
                      {OrderByOptions.find(o => o.value === sortBy)?.label}
                      <ArrowUpDown className="h-3 w-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    {OrderByOptions.map((option) => (
                      <DropdownMenuItem
                        key={option.value}
                        onClick={() => setSortBy(option.value)}
                        className={sortBy === option.value ? "bg-orange-50 text-orange-600 font-medium" : ""}
                      >
                        {option.label}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            <PromotionalAds />

            {/* Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <Skeleton key={i} className="h-[320px] rounded-xl" />
                ))}
              </div>
            ) : processedRestaurants.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {processedRestaurants.map((restaurant) => (
                  <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
              </div>
            ) : (
              <div className="text-center py-20 bg-white rounded-xl border border-dashed border-gray-300">
                <div className="bg-orange-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-orange-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No restaurants found</h3>
                <p className="text-gray-500 max-w-sm mx-auto">
                  We couldn't find any restaurants matching your filters. Try removing some filters or searching for something else.
                </p>
                <Button
                  onClick={handleClearFilters}
                  variant="link"
                  className="mt-4 text-orange-600 font-semibold"
                >
                  Clear all filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default RestaurantsPage;
