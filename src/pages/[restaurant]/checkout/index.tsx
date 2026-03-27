
import { useParams } from "react-router-dom";
import { Card } from "@/components/ui/card";

const RestaurantCheckout = () => {
  const { restaurant } = useParams<{ restaurant: string }>();

  return (
    <div className="container mx-auto p-4">
      <Card className="p-6">
        <h1 className="text-2xl font-bold text-menucraft-charcoal mb-4">
          Checkout for {restaurant}
        </h1>
        <p className="text-menucraft-text">
          Checkout implementation will be added here.
        </p>
      </Card>
    </div>
  );
};

export default RestaurantCheckout;
