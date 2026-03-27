import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
} from "recharts";
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  Clock,
  Star,
  Eye,
  ArrowRight,
} from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useRestaurants } from "@/hooks/useRestaurants";
import { Link } from "react-router-dom";

// Mock data for charts - in real app, this would come from analytics
const revenueData = [
  { name: "Mon", revenue: 2400 },
  { name: "Tue", revenue: 1398 },
  { name: "Wed", revenue: 9800 },
  { name: "Thu", revenue: 3908 },
  { name: "Fri", revenue: 4800 },
  { name: "Sat", revenue: 3800 },
  { name: "Sun", revenue: 4300 },
];

const orderData = [
  { name: "Mon", orders: 12 },
  { name: "Tue", orders: 8 },
  { name: "Wed", orders: 24 },
  { name: "Thu", orders: 18 },
  { name: "Fri", orders: 22 },
  { name: "Sat", orders: 19 },
  { name: "Sun", orders: 16 },
];

const DashboardHome = () => {
  const { data: restaurants = [], isLoading: restaurantsLoading } = useRestaurants();
  
  // Get the first restaurant owned by the user
  const userRestaurant = restaurants[0];
  const restaurantId = userRestaurant?.id;
  
  const { data: orders = [], isLoading: ordersLoading } = useOrders(restaurantId);
  const { data: menuItems = [], isLoading: menuLoading } = useMenuItems(restaurantId);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed":
        return "bg-green-100 text-green-800";
      case "preparing":
        return "bg-yellow-100 text-yellow-800";
      case "pending":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Calculate statistics from real data
  const todayOrders = orders.filter(order => {
    const today = new Date().toDateString();
    return new Date(order.created_at).toDateString() === today;
  });

  const totalRevenue = orders
    .filter(order => order.status === 'completed')
    .reduce((sum, order) => sum + Number(order.total_amount), 0);

  const pendingOrders = orders.filter(order => order.status === 'pending');
  const recentOrders = orders.slice(0, 3);

  // Get top dishes (most ordered items)
  const topDishes = menuItems
    .filter(item => item.is_available)
    .slice(0, 4)
    .map(item => ({
      ...item,
      orders: Math.floor(Math.random() * 50) + 10, // Mock order count
      rating: (Math.random() * 2 + 3).toFixed(1) // Mock rating between 3-5
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-gray-600 mt-2">
          Welcome back! Here's what's happening at your restaurant today.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalRevenue.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+20.1%</span> from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Orders Today</CardTitle>
            <ShoppingCart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayOrders.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+12%</span> from yesterday
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Menu Items</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{menuItems.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-green-600">+5.2%</span> from last week
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Orders</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingOrders.length}</div>
            <p className="text-xs text-muted-foreground">
              <span className="text-red-600">Needs attention</span>
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Registered Restaurants Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Registered Restaurants</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/menu">
                View All Restaurants
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {restaurantsLoading ? (
            <div className="text-center py-4">Loading restaurants...</div>
          ) : restaurants.length === 0 ? (
            <div className="text-center py-4 text-gray-500">No restaurants registered yet</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {restaurants.slice(0, 3).map((restaurant) => (
                <div
                  key={restaurant.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold text-lg">{restaurant.name}</h3>
                    <Badge variant="secondary">Active</Badge>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">
                    {restaurant.description || "No description available"}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">
                      Created {new Date(restaurant.created_at).toLocaleDateString()}
                    </span>
                    <Button size="sm" variant="outline" asChild>
                      <Link to={`/dashboard/menu`}>
                        <Eye className="h-3 w-3 mr-1" />
                        View Menu
                      </Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Top Dishes Section */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Top Dishes</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link to="/dashboard/menu">
                View Menu
                <ArrowRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {menuLoading ? (
            <div className="text-center py-4">Loading dishes...</div>
          ) : topDishes.length === 0 ? (
            <div className="text-center py-4 text-gray-500">No dishes available</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {topDishes.map((dish) => (
                <div
                  key={dish.id}
                  className="p-4 border rounded-lg hover:shadow-md transition-shadow"
                >
                  <img
                    src={dish.image_url || "/placeholder.svg"}
                    alt={dish.name}
                    className="w-full h-32 rounded-md object-cover mb-3"
                  />
                  <h3 className="font-semibold mb-1">{dish.name}</h3>
                  <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                    {dish.description || "No description"}
                  </p>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold text-lg">₹{dish.price}</span>
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="text-sm">{dish.rating}</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">{dish.orders} orders</span>
                    <Badge 
                      variant={dish.is_available ? "default" : "secondary"}
                      className="text-xs"
                    >
                      {dish.is_available ? "Available" : "Unavailable"}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Revenue This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="revenue" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Orders This Week</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={orderData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="orders" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Button variant="outline" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {ordersLoading ? (
            <div className="text-center py-4">Loading orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="text-center py-4 text-gray-500">No orders yet</div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between p-4 border rounded-lg"
                >
                  <div className="flex items-center space-x-4">
                    <div>
                      <p className="font-medium">#{order.id.slice(-8)}</p>
                      <p className="text-sm text-gray-600">
                        {order.order_items?.length || 0} items
                      </p>
                    </div>
                    <div>
                      <p className="text-sm">
                        {order.order_items?.map(item => 
                          `${item.quantity}x ${item.menu_items?.name || 'Item'}`
                        ).join(', ') || 'No items'}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Clock className="h-3 w-3 text-gray-400" />
                        <span className="text-xs text-gray-500">
                          {new Date(order.created_at).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="font-semibold">₹{Number(order.total_amount).toLocaleString()}</p>
                    <Badge
                      variant="secondary"
                      className={getStatusColor(order.status)}
                    >
                      {order.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardHome;
