
import { useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useNavigate } from "react-router-dom";

type MenuItem = {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
};

const MenuItemDetails = () => {
  const { restaurant, item } = useParams<{ restaurant: string; item: string }>();
  const navigate = useNavigate();

  const { data: menuItem, isLoading } = useQuery({
    queryKey: ["menuItem", restaurant, item],
    queryFn: async () => {
      const { data: restaurantData } = await supabase
        .from("restaurants")
        .select("id")
        .eq("slug", restaurant)
        .single();

      if (!restaurantData) throw new Error("Restaurant not found");

      const { data } = await supabase
        .from("menu_items")
        .select("*")
        .eq("restaurant_id", restaurantData.id)
        .eq("slug", item)
        .single();

      return data;
    },
  });

  if (isLoading) {
    return <div className="container mx-auto p-4">Loading...</div>;
  }

  if (!menuItem) {
    return <div className="container mx-auto p-4">Item not found</div>;
  }

  return (
    <div className="container mx-auto p-4">
      <Button
        variant="ghost"
        onClick={() => navigate(`/${restaurant}/menu`)}
        className="mb-4"
      >
        ← Back to Menu
      </Button>
      <Card className="p-6">
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-menucraft-charcoal">
            {menuItem.name}
          </h1>
          {menuItem.description && (
            <p className="text-menucraft-text">{menuItem.description}</p>
          )}
          <p className="text-xl font-semibold text-menucraft-burgundy">
            ${menuItem.price.toFixed(2)}
          </p>
          {!menuItem.is_available && (
            <p className="text-red-500">Currently unavailable</p>
          )}
          {menuItem.is_available && (
            <Button onClick={() => navigate(`/${restaurant}/order`)}>
              Add to Order
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
};

export default MenuItemDetails;
