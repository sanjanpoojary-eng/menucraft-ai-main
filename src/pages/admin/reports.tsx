
import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  BarChart3, 
  TrendingUp, 
  Users, 
  Store, 
  CreditCard, 
  Package,
  Calendar,
  Download,
  Filter,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  PieChart,
  LineChart
} from "lucide-react";
import { useAdminAnalytics } from "@/hooks/useAdmin";
import AdminLayout from "@/components/admin/AdminLayout";
import { useToast } from "@/hooks/use-toast";

const AdminReports = () => {
  const [timeRange, setTimeRange] = useState("30d");
  const [reportType, setReportType] = useState("overview");

  const { data: analytics, isLoading, error } = useAdminAnalytics();
  const { toast } = useToast();

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatPercentage = (value: number, total: number) => {
    return ((value / total) * 100).toFixed(1);
  };

  const getGrowthRate = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous * 100).toFixed(1);
  };

  const mockGrowthData = {
    restaurants: { current: analytics?.totalRestaurants || 0, previous: 45, growth: 12.5 },
    users: { current: analytics?.totalUsers || 0, previous: 120, growth: 8.3 },
    orders: { current: analytics?.totalOrders || 0, previous: 890, growth: 15.7 },
    revenue: { current: analytics?.totalRevenue || 0, previous: 12500, growth: 23.2 },
  };

  const mockChartData = {
    revenue: [
      { month: 'Jan', value: 12000 },
      { month: 'Feb', value: 13500 },
      { month: 'Mar', value: 14200 },
      { month: 'Apr', value: 15800 },
      { month: 'May', value: 16500 },
      { month: 'Jun', value: analytics?.totalRevenue || 18000 },
    ],
    orders: [
      { month: 'Jan', value: 750 },
      { month: 'Feb', value: 820 },
      { month: 'Mar', value: 890 },
      { month: 'Apr', value: 950 },
      { month: 'May', value: 1020 },
      { month: 'Jun', value: analytics?.totalOrders || 1100 },
    ],
    users: [
      { month: 'Jan', value: 100 },
      { month: 'Feb', value: 115 },
      { month: 'Mar', value: 125 },
      { month: 'Apr', value: 140 },
      { month: 'May', value: 155 },
      { month: 'Jun', value: analytics?.totalUsers || 170 },
    ],
  };

  const handleExportReport = (type: string) => {
    toast({
      title: "Export Started",
      description: `${type} report export has been initiated.`,
    });
  };

  const renderOverviewReport = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(analytics?.totalRevenue || 0)}
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600">
                    +{mockGrowthData.revenue.growth}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className="p-3 bg-green-100 rounded-full">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Orders</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics?.totalOrders || 0}
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600">
                    +{mockGrowthData.orders.growth}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className="p-3 bg-blue-100 rounded-full">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Users</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics?.totalUsers || 0}
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600">
                    +{mockGrowthData.users.growth}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className="p-3 bg-purple-100 rounded-full">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Restaurants</p>
                <p className="text-2xl font-bold text-gray-900">
                  {analytics?.totalRestaurants || 0}
                </p>
                <div className="flex items-center mt-2">
                  <ArrowUpRight className="w-4 h-4 text-green-600 mr-1" />
                  <span className="text-sm text-green-600">
                    +{mockGrowthData.restaurants.growth}%
                  </span>
                  <span className="text-sm text-gray-500 ml-1">vs last month</span>
                </div>
              </div>
              <div className="p-3 bg-orange-100 rounded-full">
                <Store className="w-6 h-6 text-orange-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <LineChart className="w-5 h-5 mr-2" />
              Revenue Trend
            </CardTitle>
            <CardDescription>
              Monthly revenue over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between space-x-2">
              {mockChartData.revenue.map((item, index) => (
                <div key={index} className="flex flex-col items-center space-y-2">
                  <div 
                    className="w-8 bg-green-500 rounded-t"
                    style={{ 
                      height: `${(item.value / Math.max(...mockChartData.revenue.map(d => d.value))) * 200}px` 
                    }}
                  ></div>
                  <span className="text-xs text-gray-500">{item.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              Orders Trend
            </CardTitle>
            <CardDescription>
              Monthly orders over the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-end justify-between space-x-2">
              {mockChartData.orders.map((item, index) => (
                <div key={index} className="flex flex-col items-center space-y-2">
                  <div 
                    className="w-8 bg-blue-500 rounded-t"
                    style={{ 
                      height: `${(item.value / Math.max(...mockChartData.orders.map(d => d.value))) * 200}px` 
                    }}
                  ></div>
                  <span className="text-xs text-gray-500">{item.month}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Platform Statistics */}
      <Card>
        <CardHeader>
          <CardTitle>Platform Statistics</CardTitle>
          <CardDescription>
            Detailed breakdown of platform metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-menucraft-primary">
                {analytics?.totalSubscriptions || 0}
              </div>
              <p className="text-gray-600 mt-1">Active Subscriptions</p>
              <p className="text-sm text-gray-500 mt-2">
                {formatPercentage(analytics?.totalSubscriptions || 0, analytics?.totalUsers || 1)}% of users
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">
                {analytics?.totalRevenue ? formatCurrency(analytics.totalRevenue) : '$0'}
              </div>
              <p className="text-gray-600 mt-1">Total Revenue</p>
              <p className="text-sm text-gray-500 mt-2">
                Average: {analytics?.totalSubscriptions ? formatCurrency((analytics.totalRevenue || 0) / analytics.totalSubscriptions) : '$0'}
              </p>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">
                {analytics?.totalOrders || 0}
              </div>
              <p className="text-gray-600 mt-1">Total Orders</p>
              <p className="text-sm text-gray-500 mt-2">
                {analytics?.totalRestaurants ? Math.round((analytics.totalOrders || 0) / analytics.totalRestaurants) : 0} per restaurant
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderRevenueReport = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Revenue Analysis</CardTitle>
          <CardDescription>
            Detailed revenue breakdown and trends
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                    <p className="text-2xl font-bold text-green-600">
                      {formatCurrency(analytics?.totalRevenue || 0)}
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Average Order Value</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {analytics?.totalOrders ? formatCurrency((analytics.totalRevenue || 0) / analytics.totalOrders) : '$0'}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Revenue Growth</p>
                    <p className="text-2xl font-bold text-purple-600">
                      +{mockGrowthData.revenue.growth}%
                    </p>
                  </div>
                  <Activity className="w-8 h-8 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderUserReport = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>User Analytics</CardTitle>
          <CardDescription>
            User growth and engagement metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Users</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {analytics?.totalUsers || 0}
                    </p>
                  </div>
                  <Users className="w-8 h-8 text-blue-600" />
                </div>
              </div>
              <div className="p-4 bg-green-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">User Growth</p>
                    <p className="text-2xl font-bold text-green-600">
                      +{mockGrowthData.users.growth}%
                    </p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-green-600" />
                </div>
              </div>
              <div className="p-4 bg-purple-50 rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Subscriptions</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {analytics?.totalSubscriptions || 0}
                    </p>
                  </div>
                  <CreditCard className="w-8 h-8 text-purple-600" />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-menucraft-primary"></div>
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <Card className="p-6">
            <p className="text-red-600">Error loading reports</p>
          </Card>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">
              Comprehensive platform analytics and insights
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button 
              variant="outline" 
              onClick={() => handleExportReport(reportType)}
            >
              <Download className="w-4 h-4 mr-2" />
              Export Report
            </Button>
            <Badge variant="secondary" className="bg-green-100 text-green-800">
              <Activity className="w-3 h-3 mr-1" />
              Live Data
            </Badge>
          </div>
        </div>

        {/* Filters */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-400" />
                <span className="text-sm font-medium text-gray-600">Time Range:</span>
                <Select value={timeRange} onValueChange={setTimeRange}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="7d">Last 7 days</SelectItem>
                    <SelectItem value="30d">Last 30 days</SelectItem>
                    <SelectItem value="90d">Last 90 days</SelectItem>
                    <SelectItem value="1y">Last year</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-600">Report Type:</span>
                <Select value={reportType} onValueChange={setReportType}>
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="overview">Overview</SelectItem>
                    <SelectItem value="revenue">Revenue</SelectItem>
                    <SelectItem value="users">Users</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Report Content */}
        {reportType === "overview" && renderOverviewReport()}
        {reportType === "revenue" && renderRevenueReport()}
        {reportType === "users" && renderUserReport()}
      </div>
    </AdminLayout>
  );
};

export default AdminReports;
