
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Star, Clock, MapPin, Phone, Globe } from "lucide-react";

type Restaurant = {
    id: string;
    name: string;
    slug: string;
    description: string | null;
    hero_image_url?: string | null;
    logo_url?: string | null;
    rating?: number;
    delivery_time?: string;
    min_order?: number;
    address?: string; // These act as fallback or if enhanced query returns them
    phone?: string;
    website?: string;
    cuisine?: string[];
};

interface RestaurantCardProps {
    restaurant: Restaurant;
}

export const RestaurantCard = ({ restaurant }: RestaurantCardProps) => {
    return (
        <Link
            to={`/${restaurant.slug}`}
            className="block group h-full"
        >
            <Card className="h-full overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02] bg-white border border-gray-100 flex flex-col">
                {/* Restaurant Image */}
                <div className="relative h-48 overflow-hidden">
                    <img
                        src={restaurant.hero_image_url || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=600&h=400&fit=crop"}
                        alt={restaurant.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-md px-2 py-1 rounded-md text-sm font-semibold shadow-sm flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                        <span>{restaurant.rating || "New"}</span>
                    </div>
                    {restaurant.min_order && (
                        <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-medium">
                            Min. Order ₹{restaurant.min_order}
                        </div>
                    )}
                </div>

                {/* Restaurant Details */}
                <div className="p-5 flex flex-col flex-1">
                    <div className="flex items-start justify-between mb-3">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-1">
                                {restaurant.name}
                            </h3>
                            {restaurant.cuisine && restaurant.cuisine.length > 0 ? (
                                <p className="text-sm text-gray-500 truncate">
                                    {restaurant.cuisine.join(", ")}
                                </p>
                            ) : (
                                <p className="text-sm text-gray-500 truncate">Multi-cuisine</p>
                            )}
                        </div>
                        {restaurant.logo_url && (
                            <img
                                src={restaurant.logo_url}
                                alt={`${restaurant.name} logo`}
                                className="w-10 h-10 rounded-full border border-gray-200 object-cover shadow-sm bg-white"
                            />
                        )}
                    </div>

                    <div className="flex items-center gap-4 text-sm text-gray-600 mb-4 bg-gray-50 p-2 rounded-lg">
                        <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-orange-500" />
                            <span className="font-medium">{restaurant.delivery_time || "30-45 min"}</span>
                        </div>
                        <div className="w-px h-4 bg-gray-300"></div>
                        <div className="flex items-center gap-1.5">
                            <span className="font-medium text-green-600">Free Delivery</span>
                        </div>
                    </div>

                    <div className="space-y-2 mb-4 flex-1">
                        {restaurant.address && (
                            <div className="flex items-start gap-2 text-sm text-gray-500">
                                <MapPin className="h-4 w-4 text-gray-400 mt-0.5 shrink-0" />
                                <span className="line-clamp-2">{restaurant.address}</span>
                            </div>
                        )}
                    </div>

                    {/* Action Button */}
                    <Button className="w-full bg-blue-600 hover:bg-blue-700 font-medium">
                        Visit Restaurant
                    </Button>
                </div>
            </Card>
        </Link>
    );
};
