import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer 
} from "recharts";
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  Package, 
  Calendar,
  Download,
  Loader2
} from "lucide-react";
import { useOrders } from "@/hooks/useOrders";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useMenuItems } from "@/hooks/useMenuItems";
import { format, startOfWeek, startOfMonth, endOfMonth, subDays, subMonths, isWithinInterval } from "date-fns";

const DashboardReports = () => {
  const [dateRange, setDateRange] = useState("7days"); // 7days, 30days, 3months, 1year, all
  const { data: restaurants, isLoading: restaurantsLoading } = useRestaurants();
  const restaurant = restaurants?.[0];
  const restaurantId = restaurant?.id;

  const { data: orders = [], isLoading: ordersLoading } = useOrders(restaurantId);
  const { data: menuItems = [], isLoading: menuLoading } = useMenuItems(restaurantId);

  // Calculate date range
  const getDateRange = () => {
    const now = new Date();
    switch (dateRange) {
      case "7days":
        return { start: subDays(now, 7), end: now };
      case "30days":
        return { start: subDays(now, 30), end: now };
      case "3months":
        return { start: subMonths(now, 3), end: now };
      case "1year":
        return { start: subMonths(now, 12), end: now };
      case "all":
        return { start: new Date(0), end: now };
      default:
        return { start: subDays(now, 7), end: now };
    }
  };

  const { start, end } = getDateRange();

  // Filter orders by date range
  const filteredOrders = orders.filter(order => {
    const orderDate = new Date(order.created_at);
    return isWithinInterval(orderDate, { start, end });
  });

  // Calculate metrics
  const metrics = useMemo(() => {
    const completedOrders = filteredOrders.filter(o => o.status === 'completed');
    const totalRevenue = completedOrders.reduce((sum, o) => sum + Number(o.total_amount), 0);
    const totalOrders = filteredOrders.length;
    const averageOrderValue = totalOrders > 0 ? totalRevenue / completedOrders.length : 0;

    // Calculate items sold
    const itemsSold = completedOrders.reduce((sum, order) => {
      return sum + (order.order_items?.reduce((itemSum: number, item: any) => itemSum + item.quantity, 0) || 0);
    }, 0);

    // Calculate growth (compare with previous period)
    const previousStart = new Date(start.getTime() - (end.getTime() - start.getTime()));
    const previousOrders = orders.filter(order => {
      const orderDate = new Date(order.created_at);
      return isWithinInterval(orderDate, { start: previousStart, end: start });
    });
    const previousRevenue = previousOrders
      .filter(o => o.status === 'completed')
      .reduce((sum, o) => sum + Number(o.total_amount), 0);
    
    const revenueGrowth = previousRevenue > 0 
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100 
      : 0;

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      itemsSold,
      revenueGrowth,
      completedOrders: completedOrders.length,
      pendingOrders: filteredOrders.filter(o => o.status === 'pending').length,
      cancelledOrders: filteredOrders.filter(o => o.status === 'cancelled').length,
    };
  }, [filteredOrders, orders, start, end]);

  // Revenue by day/week
  const revenueChartData = useMemo(() => {
    const dataMap = new Map();
    
    filteredOrders
      .filter(o => o.status === 'completed')
      .forEach(order => {
        const date = format(new Date(order.created_at), dateRange === '7days' ? 'EEE' : 'MMM dd');
        const current = dataMap.get(date) || 0;
        dataMap.set(date, current + Number(order.total_amount));
      });

    return Array.from(dataMap.entries()).map(([date, revenue]) => ({
      date,
      revenue: Number(revenue.toFixed(2))
    }));
  }, [filteredOrders, dateRange]);

  // Orders by status
  const statusChartData = useMemo(() => [
    { name: 'Completed', value: metrics.completedOrders, color: '#10b981' },
    { name: 'Pending', value: metrics.pendingOrders, color: '#f59e0b' },
    { name: 'Cancelled', value: metrics.cancelledOrders, color: '#ef4444' },
  ].filter(item => item.value > 0), [metrics]);

  // Top selling items
  const topSellingItems = useMemo(() => {
    const itemSales = new Map();
    
    filteredOrders
      .filter(o => o.status === 'completed')
      .forEach(order => {
        order.order_items?.forEach((item: any) => {
          const itemName = item.menu_items?.name || 'Unknown Item';
          const current = itemSales.get(itemName) || { quantity: 0, revenue: 0 };
          itemSales.set(itemName, {
            quantity: current.quantity + item.quantity,
            revenue: current.revenue + Number(item.total_price)
          });
        });
      });

    return Array.from(itemSales.entries())
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }, [filteredOrders]);

  // Peak hours
  const peakHoursData = useMemo(() => {
    const hourMap = new Map();
    
    filteredOrders.forEach(order => {
      const hour = new Date(order.created_at).getHours();
      const current = hourMap.get(hour) || 0;
      hourMap.set(hour, current + 1);
    });

    return Array.from(hourMap.entries())
      .map(([hour, orders]) => ({
        hour: `${hour}:00`,
        orders
      }))
      .sort((a, b) => parseInt(a.hour) - parseInt(b.hour));
  }, [filteredOrders]);

  const exportReport = () => {
    const csvContent = [
      ['Sales Report', `Generated on ${format(new Date(), 'MMM dd, yyyy')}`],
      ['Period', `${format(start, 'MMM dd, yyyy')} - ${format(end, 'MMM dd, yyyy')}`],
      [],
      ['Metric', 'Value'],
      ['Total Revenue', `₹${metrics.totalRevenue.toFixed(2)}`],
      ['Total Orders', metrics.totalOrders],
      ['Average Order Value', `₹${metrics.averageOrderValue.toFixed(2)}`],
      ['Items Sold', metrics.itemsSold],
      ['Completed Orders', metrics.completedOrders],
      ['Pending Orders', metrics.pendingOrders],
      ['Cancelled Orders', metrics.cancelledOrders],
      [],
      ['Top Selling Items'],
      ['Item', 'Quantity', 'Revenue'],
      ...topSellingItems.map(item => [item.name, item.quantity, `₹${item.revenue.toFixed(2)}`])
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `sales-report-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
  };

  if (restaurantsLoading || ordersLoading || menuLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 mx-auto text-gray-400 animate-spin mb-2" />
          <p className="text-gray-600">Loading sales data...</p>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="max-w-md">
          <CardHeader>
            <CardTitle>No Restaurant Found</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600">Please create a restaurant first to view sales reports.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Sales Reports</h1>
          <p className="text-gray-600 mt-2">Revenue analytics and performance insights</p>
        </div>
        <div className="flex items-center gap-3">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-40">
              <Calendar className="h-4 w-4 mr-2" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="3months">Last 3 Months</SelectItem>
              <SelectItem value="1year">Last Year</SelectItem>
              <SelectItem value="all">All Time</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={exportReport} variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">₹{metrics.totalRevenue.toFixed(2)}</div>
            <div className="flex items-center text-xs mt-1">
              {metrics.revenueGrowth >= 0 ? (
                <TrendingUp className="h-3 w-3 text-green-600 mr-1" />
              ) : (
                <TrendingDown className="h-3 w-3 text-red-600 mr-1" />
              )}
              <span className={metrics.revenueGrowth >= 0 ? "text-green-600" : "text-red-600"}>
                {Math.abs(metrics.revenueGrowth).toFixed(1)}% from previous period
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Total Orders</CardTitle>
            <ShoppingBag className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{metrics.totalOrders}</div>
            <p className="text-xs text-gray-500 mt-1">
              {metrics.completedOrders} completed • {metrics.pendingOrders} pending
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Avg Order Value</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">₹{metrics.averageOrderValue.toFixed(2)}</div>
            <p className="text-xs text-gray-500 mt-1">Per completed order</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Items Sold</CardTitle>
            <Package className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{metrics.itemsSold}</div>
            <p className="text-xs text-gray-500 mt-1">Total items in completed orders</p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trend</CardTitle>
          <CardDescription>Daily revenue over selected period</CardDescription>
        </CardHeader>
        <CardContent>
          {revenueChartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value) => `₹${Number(value).toFixed(2)}`} />
                <Bar dataKey="revenue" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-12 text-gray-500">
              No revenue data for selected period
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Order Status Distribution</CardTitle>
            <CardDescription>Breakdown of orders by status</CardDescription>
          </CardHeader>
          <CardContent>
            {statusChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={statusChartData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {statusChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">
                No orders in selected period
              </div>
            )}
          </CardContent>
        </Card>

        {/* Peak Hours */}
        <Card>
          <CardHeader>
            <CardTitle>Peak Hours</CardTitle>
            <CardDescription>Orders by hour of day</CardDescription>
          </CardHeader>
          <CardContent>
            {peakHoursData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={peakHoursData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="orders" stroke="#3b82f6" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-center py-12 text-gray-500">
                No data available
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Selling Items */}
      <Card>
        <CardHeader>
          <CardTitle>Top Selling Items</CardTitle>
          <CardDescription>Best performing menu items by revenue</CardDescription>
        </CardHeader>
        <CardContent>
          {topSellingItems.length > 0 ? (
            <div className="space-y-4">
              {topSellingItems.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-blue-100 text-blue-600 font-bold">
                      #{index + 1}
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">{item.name}</p>
                      <p className="text-sm text-gray-500">{item.quantity} units sold</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-lg text-gray-900">₹{item.revenue.toFixed(2)}</p>
                    <p className="text-xs text-gray-500">Total revenue</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Package className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No sales data</h3>
              <p className="text-gray-600">Complete some orders to see top selling items</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardReports;