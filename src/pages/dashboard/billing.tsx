
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  CreditCard,
  Download,
  Calendar,
  Check,
  Crown,
  Zap,
  Star,
  AlertCircle,
  Globe,
  Menu,
  Users,
  BarChart3,
  ShoppingCart,
  Loader2,
  X
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useSubscription } from "@/hooks/useSubscription";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useMenuItems } from "@/hooks/useMenuItems";
import { useOrders } from "@/hooks/useOrders";
import { supabase } from "@/integrations/supabase/client";
import { format } from "date-fns";

declare global {
  interface Window {
    Razorpay: any;
  }
}

const DashboardBilling = () => {
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const { subscription, loading: subscriptionLoading, processPayment, cancelSubscription } = useSubscription();
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [paymentHistory, setPaymentHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const { data: restaurants = [] } = useRestaurants();
  const restaurant = restaurants[0];
  const { data: menuItems = [] } = useMenuItems(restaurant?.id);
  const { data: orders = [] } = useOrders(restaurant?.id);

  const currentPlan = subscription?.plan_name || "basic";

  // Load Razorpay script
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  // Fetch payment history
  useEffect(() => {
    const fetchPaymentHistory = async () => {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from('user_subscriptions')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        setPaymentHistory(data || []);
      } catch (error) {
        console.error('Error fetching payment history:', error);
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchPaymentHistory();
  }, [user]);

  const plans = [
    {
      name: "Basic",
      price: "₹1,000",
      period: "month",
      originalPrice: 1000,
      features: [
        "Restaurant website",
        "Up to 50 menu items",
        "Menu management",
        "Admin panel",
        "QR code menu",
        "Order management",
        "Email support"
      ],
      current: currentPlan === "basic",
      popular: false
    },
    {
      name: "Premium",
      price: "₹2,000",
      period: "month",
      originalPrice: 2000,
      features: [
        "Everything in Basic",
        "Unlimited menu items",
        "POS system",
        "Custom domain connection",
        "Advanced analytics",
        "Priority support",
        "AI menu extraction",
        "Staff management"
      ],
      current: currentPlan === "premium",
      popular: true
    },
    {
      name: "Enterprise",
      price: "₹2,999",
      period: "month",
      originalPrice: 2999,
      features: [
        "Everything in Premium",
        "Multiple restaurants",
        "Advanced reporting",
        "API access",
        "White-label solution",
        "Dedicated support",
        "Custom integrations",
        "Enterprise SLA"
      ],
      current: currentPlan === "enterprise"
    }
  ];

  // Calculate usage statistics
  const totalMenuItems = menuItems.length;
  const planLimit = currentPlan === 'basic' ? 50 : currentPlan === 'premium' ? 999999 : 999999;
  const usagePercentage = planLimit === 999999 ? 0 : (totalMenuItems / planLimit) * 100;

  const thisMonthOrders = orders.filter(order => {
    const orderDate = new Date(order.created_at);
    const now = new Date();
    return orderDate.getMonth() === now.getMonth() && orderDate.getFullYear() === now.getFullYear();
  });

  const lastMonthOrders = orders.filter(order => {
    const orderDate = new Date(order.created_at);
    const now = new Date();
    const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1);
    return orderDate.getMonth() === lastMonth.getMonth() && orderDate.getFullYear() === lastMonth.getFullYear();
  });

  const orderGrowth = lastMonthOrders.length > 0
    ? ((thisMonthOrders.length - lastMonthOrders.length) / lastMonthOrders.length) * 100
    : 0;

  const handlePayment = async (plan: any) => {
    if (plan.current) return;

    setIsProcessingPayment(true);
    const success = await processPayment(plan);
    setIsProcessingPayment(false);

    if (success) {
      // Refresh payment history
      const { data } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });
      setPaymentHistory(data || []);
    }
  };

  const handleCancelSubscription = async () => {
    if (!window.confirm('Are you sure you want to cancel your subscription? You will lose access to premium features.')) {
      return;
    }

    setIsCancelling(true);
    const success = await cancelSubscription();
    setIsCancelling(false);

    if (success) {
      toast({
        title: "Subscription Cancelled",
        description: "Your subscription has been cancelled. You can reactivate anytime.",
      });
    }
  };


  if (authLoading || subscriptionLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <Loader2 className="h-12 w-12 mx-auto text-gray-400 animate-spin mb-2" />
          <p className="text-gray-600">Loading billing information...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-gray-600">Please log in to view billing information.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Subscription & Billing</h1>
            <p className="text-gray-600 mt-2">
              Manage your subscription and billing information
            </p>
          </div>
          <Badge variant="outline" className="border-orange-500 text-orange-600">
            <Zap className="h-3 w-3 mr-1" />
            Test Mode
          </Badge>
        </div>
      </div>

      {/* Current Plan */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Crown className="h-5 w-5 text-yellow-500" />
            Current Plan
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <h3 className="text-2xl font-bold capitalize">{currentPlan} Plan</h3>
                <Badge className="bg-gradient-to-r from-green-500 to-blue-500 text-white">
                  {subscription?.status === 'active' ? 'Active' : 'Inactive'}
                </Badge>
              </div>
              <p className="text-gray-600">
                {subscription ? (
                  <>₹{subscription.amount}/{subscription.currency === 'INR' ? 'month' : subscription.currency.toLowerCase()} •
                    {subscription.expires_at ? ` Next billing: ${new Date(subscription.expires_at).toLocaleDateString()}` : ' Lifetime'}
                  </>
                ) : (
                  'No active subscription'
                )}
              </p>
              <div className="mt-4 flex items-center gap-2 text-sm text-green-600">
                <Check className="h-4 w-4" />
                {currentPlan === 'basic' && 'Up to 50 menu items and essential features'}
                {currentPlan === 'premium' && 'Unlimited menu items and advanced features'}
                {currentPlan === 'enterprise' && 'Full feature access with priority support'}
              </div>
            </div>
            <div className="text-right">
              {subscription?.status === 'active' && (
                <Button
                  variant="destructive"
                  onClick={handleCancelSubscription}
                  disabled={isCancelling}
                >
                  {isCancelling ? (
                    <><Loader2 className="h-4 w-4 mr-2 animate-spin" /> Cancelling...</>
                  ) : (
                    <><X className="h-4 w-4 mr-2" /> Cancel Subscription</>
                  )}
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Available Plans */}
      <div>
        <h2 className="text-2xl font-bold mb-4">Available Plans</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <Card key={plan.name} className={`relative ${plan.popular ? 'border-blue-500 shadow-lg' : ''}`}>
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
                    <Star className="h-3 w-3 mr-1" />
                    Most Popular
                  </Badge>
                </div>
              )}
              <CardHeader className="text-center">
                <CardTitle className="flex items-center justify-center gap-2">
                  {plan.name}
                  {plan.current && <Check className="h-4 w-4 text-green-500" />}
                </CardTitle>
                <div className="text-3xl font-bold">
                  {plan.price}
                  <span className="text-lg font-normal text-gray-600">/{plan.period}</span>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center gap-2 text-sm">
                      <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <Button
                  className="w-full"
                  variant={plan.current ? "secondary" : "default"}
                  disabled={plan.current || isProcessingPayment}
                  onClick={() => !plan.current && handlePayment(plan)}
                >
                  {plan.current ? "Current Plan" : isProcessingPayment ? "Processing..." : "Choose Plan"}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment Method */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CreditCard className="h-5 w-5" />
            Payment Method
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center">
                <CreditCard className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="font-medium">Razorpay Payment Gateway</p>
                <p className="text-sm text-gray-600">Secure payments via Razorpay</p>
              </div>
            </div>
            <Badge variant="outline" className="text-green-600 border-green-600">
              Active
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* Billing History */}
      <Card>
        <CardHeader>
          <CardTitle>Billing History</CardTitle>
          <CardDescription>View your past transactions and invoices</CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="text-center py-8">
              <Loader2 className="h-8 w-8 mx-auto text-gray-400 animate-spin" />
            </div>
          ) : paymentHistory.length > 0 ? (
            <div className="space-y-4">
              {paymentHistory.map((payment) => (
                <div key={payment.id} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                      <Calendar className="h-4 w-4 text-gray-600" />
                    </div>
                    <div>
                      <p className="font-medium capitalize">{payment.plan_name} Plan</p>
                      <p className="text-sm text-gray-600">
                        {format(new Date(payment.created_at), 'MMM dd, yyyy')}
                      </p>
                      {payment.payment_id && (
                        <p className="text-xs text-gray-500">ID: {payment.payment_id}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={payment.status === 'active' ? 'default' : 'secondary'}>
                      {payment.status}
                    </Badge>
                    <span className="font-medium">₹{payment.amount}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <CreditCard className="h-12 w-12 mx-auto text-gray-400 mb-3" />
              <h3 className="text-lg font-semibold text-gray-900 mb-1">No billing history</h3>
              <p className="text-gray-600">Your payment history will appear here</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Usage Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Usage Statistics</CardTitle>
          <CardDescription>Track your resource usage and limits</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {totalMenuItems}/{planLimit === 999999 ? '∞' : planLimit}
              </div>
              <p className="text-sm text-gray-600">Menu Items Used</p>
              <p className="text-xs text-gray-500">
                {planLimit === 999999 ? 'Unlimited' : `${usagePercentage.toFixed(0)}% of limit`}
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{thisMonthOrders.length}</div>
              <p className="text-sm text-gray-600">Orders This Month</p>
              <p className="text-xs text-gray-500">
                {orderGrowth >= 0 ? '+' : ''}{orderGrowth.toFixed(0)}% from last month
              </p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{restaurants.length}</div>
              <p className="text-sm text-gray-600">Active Restaurant{restaurants.length !== 1 ? 's' : ''}</p>
              <p className="text-xs text-gray-500">
                {currentPlan === 'enterprise' ? 'Multiple allowed' : 'Single restaurant'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardBilling;
