
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Search,
  Clock,
  Eye,
  CheckCircle,
  XCircle,
  Package,
  Loader2,
  RefreshCw,
  Utensils,
  Truck,
  MapPin,
  Phone,
  User,
  MessageSquare
} from "lucide-react";
import { useOrders, useUpdateOrderStatus } from "@/hooks/useOrders";
import { useRestaurants } from "@/hooks/useRestaurants";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

interface Order {
  id: string;
  created_at: string;
  restaurant_id: string;
  status: string;
  total_amount: number;
  order_mode: 'dine-in' | 'delivery';
  table_number: string | null;
  delivery_address: string | null;
  delivery_phone: string | null;
  delivery_charge: number | null;
  notes: string | null;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_method: 'online' | 'cash';
  profiles: {
    full_name: string | null;
    phone: string | null;
  } | null;
  order_items: Array<{
    id: string;
    quantity: number;
    unit_price: number;
    total_price: number;
    notes: string | null;
    menu_items: {
      name: string;
      price: number;
    } | null;
  }>;
}

const DashboardOrders = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [orderModeFilter, setOrderModeFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const { toast } = useToast();

  const { data: restaurants = [], isLoading: restaurantsLoading } = useRestaurants();
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);

  // Update selectedRestaurantId when restaurants load
  if (!selectedRestaurantId && restaurants.length > 0) {
    setSelectedRestaurantId(restaurants[0].id);
  }

  const currentRestaurant = restaurants.find(r => r.id === selectedRestaurantId) || restaurants[0];
  const restaurantId = currentRestaurant?.id;

  const { data: rawOrders, isLoading: ordersLoading, refetch } = useOrders(restaurantId);
  const orders = (rawOrders as any as Order[]) || [];
  const updateOrderStatus = useUpdateOrderStatus();

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-red-100 text-red-800";
      case "preparing":
        return "bg-yellow-100 text-yellow-800";
      case "ready":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="h-4 w-4" />;
      case "preparing":
        return <Package className="h-4 w-4" />;
      case "ready":
        return <CheckCircle className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "cancelled":
        return <XCircle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const filteredOrders = (orders || []).filter((order) => {
    const matchesSearch =
      order.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "all" || order.status === statusFilter;
    const matchesMode = orderModeFilter === "all" || order.order_mode === orderModeFilter;
    return matchesSearch && matchesStatus && matchesMode;
  });

  const handleUpdateOrderStatus = async (orderId: string, newStatus: string) => {
    if (!restaurantId) return;

    try {
      await updateOrderStatus.mutateAsync({
        orderId,
        status: newStatus,
        restaurantId
      });
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const calculateTotal = (orderItems: any[]) => {
    return orderItems.reduce((sum, item) => sum + (item.total_price || 0), 0);
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / 60000);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} min ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return format(date, 'MMM dd, yyyy');
  };

  if (restaurantsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 mx-auto text-gray-400 animate-spin mb-2" />
          <p className="text-gray-600">Loading restaurant...</p>
        </div>
      </div>
    );
  }

  if (!currentRestaurant && !restaurantsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Restaurant Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Please create a restaurant first to manage orders.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          <div className="flex items-center gap-2 mt-2">
            <p className="text-gray-600">
              Managing orders for:
            </p>
            {restaurants.length > 1 ? (
              <Select value={selectedRestaurantId || ""} onValueChange={setSelectedRestaurantId}>
                <SelectTrigger className="w-[200px] h-8 font-bold text-black border-none bg-gray-100">
                  <SelectValue placeholder="Select Restaurant" />
                </SelectTrigger>
                <SelectContent>
                  {restaurants.map((r) => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Badge variant="secondary" className="text-sm font-bold bg-orange-100 text-orange-700 border-orange-200">
                {currentRestaurant?.name}
              </Badge>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={ordersLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${ordersLoading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Status Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-l-4 border-l-red-500">
          <CardHeader className="pb-2 px-4">
            <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Pending</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold text-red-600">
              {(orders || []).filter(o => o.status === "pending").length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-yellow-500">
          <CardHeader className="pb-2 px-4">
            <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Preparing</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold text-yellow-600">
              {(orders || []).filter(o => o.status === "preparing").length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader className="pb-2 px-4">
            <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Ready</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold text-blue-600">
              {(orders || []).filter(o => o.status === "ready").length}
            </div>
          </CardContent>
        </Card>
        <Card className="border-l-4 border-l-green-500">
          <CardHeader className="pb-2 px-4">
            <CardTitle className="text-xs font-semibold text-gray-500 uppercase">Completed Today</CardTitle>
          </CardHeader>
          <CardContent className="px-4">
            <div className="text-2xl font-bold text-green-600">
              {(orders || []).filter(o => o.status === "completed").length}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Order Mode */}
      <Tabs defaultValue="all" onValueChange={setOrderModeFilter} className="w-full">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <TabsList className="bg-gray-100">
            <TabsTrigger value="all" className="px-4">All Orders</TabsTrigger>
            <TabsTrigger value="dine-in" className="px-4 flex items-center gap-2">
              <Utensils className="h-4 w-4" /> Dine-In
            </TabsTrigger>
            <TabsTrigger value="delivery" className="px-4 flex items-center gap-2">
              <Truck className="h-4 w-4" /> Delivery
            </TabsTrigger>
          </TabsList>

          <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input
                placeholder="Search by ID..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 h-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40 h-9">
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="preparing">Preparing</SelectItem>
                <SelectItem value="ready">Ready</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="cancelled">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value={orderModeFilter} className="mt-0">
          <Card>
            <CardHeader className="py-4">
              <CardTitle className="text-lg">
                {orderModeFilter === 'all' ? 'All' : orderModeFilter === 'dine-in' ? 'Dine-In' : 'Delivery'} Orders ({filteredOrders.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {ordersLoading ? (
                <div className="text-center py-12">
                  <Loader2 className="h-8 w-8 mx-auto text-gray-400 animate-spin mb-2" />
                  <p className="text-gray-600">Loading orders...</p>
                </div>
              ) : filteredOrders.length === 0 ? (
                <div className="text-center py-12">
                  <Package className="h-12 w-12 mx-auto text-gray-400 mb-3" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">No orders found</h3>
                  <p className="text-gray-600">
                    Try adjusting your search or filter
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {filteredOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex flex-col p-4 border rounded-xl hover:border-gray-400 transition-all bg-white shadow-sm"
                    >
                      <div className="flex items-start justify-between mb-3 border-b pb-3">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-bold text-gray-900 text-lg">
                              #{order.id.substring(0, 8).toUpperCase()}
                            </h3>
                            <Badge variant="outline" className={order.order_mode === 'dine-in' ? 'bg-orange-50 text-orange-700 border-orange-200' : 'bg-green-50 text-green-700 border-green-200'}>
                              {order.order_mode === 'dine-in' ? (
                                <span className="flex items-center gap-1"><Utensils className="h-3 w-3" /> Dine-In</span>
                              ) : (
                                <span className="flex items-center gap-1"><Truck className="h-3 w-3" /> Delivery</span>
                              )}
                            </Badge>
                            {order.payment_status === 'paid' && (
                              <Badge className="bg-green-600 text-white border-0">PAID</Badge>
                            )}
                          </div>
                          <p className="text-xs text-gray-500 font-medium">{format(new Date(order.created_at), 'h:mm a, MMM dd')}</p>
                        </div>
                        <Badge className={`${getStatusColor(order.status)} border-0 px-3 py-1`}>
                          <div className="flex items-center gap-1.5">
                            {getStatusIcon(order.status)}
                            <span className="capitalize font-semibold">{order.status}</span>
                          </div>
                        </Badge>
                      </div>

                      <div className="flex-1 mb-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <User className="h-4 w-4 text-gray-400" />
                            <span className="font-medium">{order.profiles?.full_name || 'Guest Customer'}</span>
                          </div>
                          {order.order_mode === 'dine-in' ? (
                            <div className="flex items-center gap-2 text-sm">
                              <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-md font-bold text-base flex items-center gap-2">
                                <Utensils className="h-4 w-4" />
                                Table {order.table_number || 'N/A'}
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-start gap-2 text-sm text-gray-600">
                              <MapPin className="h-4 w-4 text-gray-400 mt-0.5" />
                              <span className="line-clamp-2">{order.delivery_address || 'No address provided'}</span>
                            </div>
                          )}
                        </div>

                        <div className="bg-gray-50 rounded-lg p-2">
                          <p className="text-xs text-gray-500 uppercase font-bold mb-1 ml-1">KOT Summary</p>
                          <div className="space-y-1">
                            {order.order_items?.slice(0, 3).map((item: any) => (
                              <div key={item.id} className="flex justify-between items-center text-xs px-1">
                                <span className="font-semibold">{item.quantity}x {item.menu_items?.name}</span>
                              </div>
                            ))}
                            {order.order_items?.length > 3 && (
                              <p className="text-[10px] text-gray-400 text-center font-medium">+{order.order_items.length - 3} more items</p>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-auto pt-3 border-t">
                        <div className="text-left">
                          <p className="text-xs text-gray-500 font-medium">Grand Total</p>
                          <p className="font-bold text-xl text-gray-900 leading-tight">
                            ₹{order.total_amount?.toFixed(0)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            className="bg-gray-100 hover:bg-gray-200 text-gray-700"
                            onClick={() => setSelectedOrder(order)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          {order.status === "pending" && (
                            <Button
                              size="sm"
                              variant="default"
                              className="bg-black hover:bg-gray-800 text-white"
                              onClick={() => handleUpdateOrderStatus(order.id, "preparing")}
                              disabled={updateOrderStatus.isPending}
                            >
                              Accept Order
                            </Button>
                          )}
                          {order.status === "preparing" && (
                            <Button
                              size="sm"
                              className="bg-yellow-600 hover:bg-yellow-700 text-white"
                              onClick={() => handleUpdateOrderStatus(order.id, "ready")}
                              disabled={updateOrderStatus.isPending}
                            >
                              Ready
                            </Button>
                          )}
                          {order.status === "ready" && (
                            <Button
                              size="sm"
                              className="bg-green-600 hover:bg-green-700 text-white"
                              onClick={() => handleUpdateOrderStatus(order.id, "completed")}
                              disabled={updateOrderStatus.isPending}
                            >
                              Complete
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Order Details Dialog */}
      <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              Kitchen Order Ticket (KOT)
              <Badge className={selectedOrder?.order_mode === 'dine-in' ? 'bg-orange-500' : 'bg-green-600'}>
                {selectedOrder?.order_mode?.toUpperCase()}
              </Badge>
              {selectedOrder?.payment_status === 'paid' && (
                <Badge className="bg-green-600">PAID</Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-6">
              {selectedOrder.payment_status === 'paid' && (
                <div className="bg-green-600 text-white py-2 px-4 rounded-lg text-center font-black text-2xl uppercase tracking-widest shadow-md">
                  ★ PAID ★
                </div>
              )}
              <div className="grid grid-cols-2 gap-6 bg-gray-50 p-4 rounded-xl">
                <div className="space-y-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Order ID</span>
                    <span className="font-bold text-lg text-gray-900 leading-tight">#{selectedOrder.id.substring(0, 8).toUpperCase()}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Order Time</span>
                    <span className="font-medium text-gray-700">{format(new Date(selectedOrder.created_at), 'MMM dd, yyyy h:mm a')}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Status</span>
                    <Badge className={`${getStatusColor(selectedOrder.status)} border-0 w-fit mt-1`}>
                      <div className="flex items-center gap-1.5 py-0.5">
                        {getStatusIcon(selectedOrder.status)}
                        <span className="capitalize font-bold">{selectedOrder.status}</span>
                      </div>
                    </Badge>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider">Payment</span>
                    <span className="font-bold text-gray-900 capitalize">{selectedOrder.payment_method || 'Cash'} {selectedOrder.payment_status === 'paid' ? '(Paid)' : '(Unpaid)'}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider text-right">Customer</span>
                    <span className="font-bold text-lg text-gray-900 text-right">{selectedOrder.profiles?.full_name || 'Guest Customer'}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs text-gray-500 font-bold uppercase tracking-wider text-right">Contact</span>
                    <span className="font-medium text-gray-700 text-right flex items-center justify-end gap-2">
                      {selectedOrder.delivery_phone || selectedOrder.profiles?.phone || 'N/A'} <Phone className="h-3 w-3" />
                    </span>
                  </div>
                  {selectedOrder.order_mode === 'dine-in' ? (
                    <div className="bg-orange-600 text-white rounded-lg p-2 text-center">
                      <span className="text-[10px] uppercase font-bold block mb-0.5 opacity-80">Table Number</span>
                      <span className="text-2xl font-black">{selectedOrder.table_number || 'N/A'}</span>
                    </div>
                  ) : (
                    <div className="bg-green-600 text-white rounded-lg p-2 text-center">
                      <span className="text-[10px] uppercase font-bold block mb-0.5 opacity-80">Order Mode</span>
                      <span className="text-lg font-black flex items-center justify-center gap-2"><Truck className="h-5 w-5" /> Delivery</span>
                    </div>
                  )}
                </div>
              </div>

              {selectedOrder.order_mode === 'delivery' && (
                <div className="border border-green-100 bg-green-50/30 p-4 rounded-xl">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-green-600" /> Delivery Address
                  </h4>
                  <p className="text-sm text-gray-700 font-medium leading-relaxed">
                    {selectedOrder.delivery_address || 'No specific address provided'}
                  </p>
                </div>
              )}

              {selectedOrder.notes && (
                <div className="border border-blue-100 bg-blue-50/30 p-4 rounded-xl">
                  <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-blue-600" /> Special Instructions
                  </h4>
                  <p className="text-sm text-blue-800 font-medium italic italic">
                    "{selectedOrder.notes}"
                  </p>
                </div>
              )}

              <div>
                <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4 border-b pb-2">Order Items</h4>
                <div className="space-y-3">
                  {selectedOrder.order_items?.map((item: any) => (
                    <div key={item.id} className="flex justify-between items-start">
                      <div className="flex gap-4 items-start">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-100 font-bold text-gray-700 text-lg">
                          {item.quantity}
                        </div>
                        <div>
                          <p className="font-bold text-gray-900 text-base leading-tight">{item.menu_items?.name || 'Item'}</p>
                          <p className="text-xs text-gray-500 mt-1">₹{item.unit_price?.toFixed(2)} / unit</p>
                          {item.notes && (
                            <p className="text-xs text-pink-600 mt-1 font-medium italic flex items-center gap-1">
                              Note: {item.notes}
                            </p>
                          )}
                        </div>
                      </div>
                      <span className="font-bold text-gray-900">₹{item.total_price?.toFixed(2) || '0.00'}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border-t-2 border-dashed pt-4 space-y-2">
                <div className="flex justify-between text-sm text-gray-600">
                  <span>Subtotal</span>
                  <span className="font-medium">₹{(selectedOrder.total_amount / 1.05 - (selectedOrder.delivery_charge || 0)).toFixed(2)}</span>
                </div>
                {selectedOrder.delivery_charge > 0 && (
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Delivery Fee</span>
                    <span className="font-medium">₹{selectedOrder.delivery_charge.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-gray-600">
                  <span>GST (5%)</span>
                  <span className="font-medium">₹{(selectedOrder.total_amount * 0.05).toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-xl font-black mt-2 pt-2 border-t text-gray-900 uppercase">
                  <span>Grand Total</span>
                  <span>₹{selectedOrder.total_amount?.toFixed(2) || '0.00'}</span>
                </div>
              </div>

              <div className="flex gap-3 pt-6">
                {selectedOrder.status === "pending" && (
                  <>
                    <Button
                      className="flex-1 h-12 bg-black hover:bg-gray-800 text-white font-bold text-lg"
                      onClick={() => {
                        handleUpdateOrderStatus(selectedOrder.id, "preparing");
                        setSelectedOrder(null);
                      }}
                      disabled={updateOrderStatus.isPending}
                    >
                      Accept Order
                    </Button>
                    <Button
                      variant="outline"
                      className="h-12 border-2"
                      onClick={() => {
                        handleUpdateOrderStatus(selectedOrder.id, "cancelled");
                        setSelectedOrder(null);
                      }}
                      disabled={updateOrderStatus.isPending}
                    >
                      <XCircle className="h-5 w-5 mr-2" />
                      Reject
                    </Button>
                  </>
                )}
                {selectedOrder.status === "preparing" && (
                  <Button
                    className="flex-1 h-12 bg-yellow-600 hover:bg-yellow-700 text-white font-bold text-lg"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, "ready");
                      setSelectedOrder(null);
                    }}
                    disabled={updateOrderStatus.isPending}
                  >
                    Mark as Ready
                  </Button>
                )}
                {selectedOrder.status === "ready" && (
                  <Button
                    className="flex-1 h-12 bg-green-600 hover:bg-green-700 text-white font-bold text-lg"
                    onClick={() => {
                      handleUpdateOrderStatus(selectedOrder.id, "completed");
                      setSelectedOrder(null);
                    }}
                    disabled={updateOrderStatus.isPending}
                  >
                    Mark as Completed
                  </Button>
                )}
                <Button
                  variant="outline"
                  className="flex-1 h-12"
                  onClick={() => window.print()}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Print KOT
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default DashboardOrders;

