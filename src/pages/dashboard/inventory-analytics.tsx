import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useInventoryAnalytics, useRestaurantInventory } from "@/hooks/useInventory";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, DollarSign, Package, Activity } from "lucide-react";
import { useMemo } from "react";

export default function InventoryAnalytics() {
  const { user } = useAuth();
  const { data: restaurants } = useRestaurants();
  const restaurantId = restaurants?.[0]?.id;

  const { data: analyticsData, isLoading } = useInventoryAnalytics(restaurantId);
  const { data: inventoryItems } = useRestaurantInventory(restaurantId);

  // Process data for charts
  const chartData = useMemo(() => {
    if (!analyticsData?.transactions || !analyticsData?.items) return null;

    // Stock levels over time (aggregated by day)
    const stockByDay: { [key: string]: { date: string; totalValue: number; transactions: number } } = {};

    analyticsData.transactions.forEach((tx: any) => {
      const date = new Date(tx.created_at).toLocaleDateString();
      if (!stockByDay[date]) {
        stockByDay[date] = { date, totalValue: 0, transactions: 0 };
      }
      stockByDay[date].totalValue += Number(tx.total_cost || 0);
      stockByDay[date].transactions += 1;
    });

    const stockTrend = Object.values(stockByDay).slice(-14); // Last 14 days

    // Usage patterns by category
    const usageByCategory: { [key: string]: { category: string; in: number; out: number } } = {};

    analyticsData.transactions.forEach((tx: any) => {
      const category = tx.inventory_items?.category || 'Uncategorized';
      if (!usageByCategory[category]) {
        usageByCategory[category] = { category, in: 0, out: 0 };
      }
      if (tx.transaction_type === 'in') {
        usageByCategory[category].in += Number(tx.quantity);
      } else if (tx.transaction_type === 'out') {
        usageByCategory[category].out += Number(tx.quantity);
      }
    });

    const categoryUsage = Object.values(usageByCategory);

    // Cost analysis by category
    const costByCategory: { [key: string]: { name: string; value: number } } = {};

    analyticsData.items.forEach((item: any) => {
      const category = item.category || 'Uncategorized';
      const value = Number(item.current_quantity) * Number(item.unit_cost);
      if (!costByCategory[category]) {
        costByCategory[category] = { name: category, value: 0 };
      }
      costByCategory[category].value += value;
    });

    const costDistribution = Object.values(costByCategory);

    // Top items by value
    const itemsByValue = analyticsData.items
      .map((item: any) => ({
        name: item.name,
        value: Number(item.current_quantity) * Number(item.unit_cost),
        quantity: Number(item.current_quantity),
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    return {
      stockTrend,
      categoryUsage,
      costDistribution,
      itemsByValue,
    };
  }, [analyticsData]);

  // Calculate summary stats
  const stats = useMemo(() => {
    if (!inventoryItems) return null;

    const totalValue = inventoryItems.reduce(
      (sum, item) => sum + Number(item.current_quantity) * Number(item.unit_cost),
      0
    );

    const lowStockCount = inventoryItems.filter(
      (item) => Number(item.current_quantity) <= Number(item.minimum_quantity)
    ).length;

    const totalItems = inventoryItems.length;

    const avgCost = totalValue / totalItems || 0;

    return { totalValue, lowStockCount, totalItems, avgCost };
  }, [inventoryItems]);

  const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--muted))', 'hsl(var(--chart-1))', 'hsl(var(--chart-2))'];

  if (isLoading) {
    return <div className="text-center py-8">Loading analytics...</div>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold">Inventory Analytics</h2>
        <p className="text-muted-foreground">Track stock levels, usage patterns, and costs</p>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats?.totalValue.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Current inventory value</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalItems}</div>
            <p className="text-xs text-muted-foreground">Unique inventory items</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock Items</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.lowStockCount}</div>
            <p className="text-xs text-muted-foreground">Items below minimum</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Item Cost</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats?.avgCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Average per item</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList>
          <TabsTrigger value="trends">Stock Trends</TabsTrigger>
          <TabsTrigger value="usage">Usage Patterns</TabsTrigger>
          <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
          <TabsTrigger value="top">Top Items</TabsTrigger>
        </TabsList>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Stock Activity Trend</CardTitle>
              <CardDescription>Daily transaction value and volume over the last 14 days</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData?.stockTrend.length ? (
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={chartData.stockTrend}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="date" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Line type="monotone" dataKey="totalValue" stroke="hsl(var(--primary))" name="Total Value (₹)" strokeWidth={2} />
                    <Line type="monotone" dataKey="transactions" stroke="hsl(var(--secondary))" name="Transactions" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No transaction data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="usage" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Usage Patterns by Category</CardTitle>
              <CardDescription>Stock in vs stock out by category</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData?.categoryUsage.length ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData.categoryUsage}>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis dataKey="category" className="text-xs" />
                    <YAxis className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Legend />
                    <Bar dataKey="in" fill="hsl(var(--primary))" name="Stock In" />
                    <Bar dataKey="out" fill="hsl(var(--destructive))" name="Stock Out" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No usage data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="costs" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cost Distribution</CardTitle>
              <CardDescription>Inventory value by category</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData?.costDistribution.length ? (
                <ResponsiveContainer width="100%" height={350}>
                  <PieChart>
                    <Pie
                      data={chartData.costDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ₹${value.toFixed(0)}`}
                      outerRadius={120}
                      fill="hsl(var(--primary))"
                      dataKey="value"
                    >
                      {chartData.costDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No cost data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Top 10 Items by Value</CardTitle>
              <CardDescription>Items with highest inventory value</CardDescription>
            </CardHeader>
            <CardContent>
              {chartData?.itemsByValue.length ? (
                <ResponsiveContainer width="100%" height={350}>
                  <BarChart data={chartData.itemsByValue} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                    <XAxis type="number" className="text-xs" />
                    <YAxis dataKey="name" type="category" width={120} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '6px'
                      }}
                    />
                    <Bar dataKey="value" fill="hsl(var(--primary))" name="Value (₹)" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-8 text-muted-foreground">No item data available</div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
