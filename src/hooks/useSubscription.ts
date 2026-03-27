import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface Subscription {
  id: string;
  plan_name: string;
  status: string;
  amount: number;
  currency: string;
  started_at: string;
  expires_at: string | null;
}

export const useSubscription = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchSubscription = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select('*')
        .eq('user_id', user.id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) {
        console.error('Error fetching subscription:', error);
        return;
      }

      setSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    } finally {
      setLoading(false);
    }
  };

  const processPayment = async (plan: any) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please log in to upgrade your plan.",
        variant: "destructive"
      });
      return false;
    }

    try {
      // Direct Razorpay Integration using the provided Test Key
      // This bypasses the backend order creation to allow immediate testing/usage

      const options = {
        key: "rzp_test_NgwEwXk1hnhpL6", // Provided Test Key
        amount: plan.originalPrice * 100, // Amount in paise (Razorpay expects smallest currency unit)
        currency: "INR",
        name: "MenuCraft",
        description: `${plan.name} Plan Subscription`,
        // Note: In production, order_id should be generated from backend. 
        // For direct integration fix, we are omitting it to allow "Just Pay" flow.
        handler: async (response: any) => {
          try {
            console.log("Payment successful", response);

            // Directly activate subscription in database
            // In a strict production env, this should be done via webhook or backend verification
            const startDate = new Date();
            const expiryDate = new Date();
            expiryDate.setDate(startDate.getDate() + 30); // 30 days subscription

            const { error } = await supabase
              .from('user_subscriptions')
              .upsert({
                user_id: user.id,
                plan_name: plan.name.toLowerCase(),
                amount: plan.originalPrice,
                currency: 'INR',
                status: 'active',
                started_at: startDate.toISOString(),
                expires_at: expiryDate.toISOString(),
                payment_id: response.razorpay_payment_id
              });

            if (error) throw error;

            toast({
              title: "Payment Successful!",
              description: `You have successfully upgraded to ${plan.name} plan.`,
            });

            // Refresh subscription data
            await fetchSubscription();
            return true;
          } catch (error) {
            console.error('Subscription activation error:', error);
            toast({
              title: "Activation Failed",
              description: "Payment successful but failed to activate subscription. Please contact support.",
              variant: "destructive"
            });
            return false;
          }
        },
        prefill: {
          name: user.user_metadata?.full_name || 'Restaurant Owner',
          email: user.email,
          contact: user.user_metadata?.phone || ''
        },
        theme: {
          color: '#ea580c'
        },
        modal: {
          ondismiss: function () {
            toast({
              title: "Payment Cancelled",
              description: "You can try again anytime.",
            });
          }
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
      return true;
    } catch (error: any) {
      console.error('Payment initialization error:', error);

      toast({
        title: "Payment Error",
        description: "Could not initialize payment gateway. Please try again.",
        variant: "destructive",
      });
      return false;
    }
  };

  const cancelSubscription = async () => {
    if (!user || !subscription) {
      toast({
        title: "Error",
        description: "No active subscription found.",
        variant: "destructive"
      });
      return false;
    }

    try {
      const { error } = await supabase
        .from('user_subscriptions')
        .update({
          status: 'cancelled',
          updated_at: new Date().toISOString()
        })
        .eq('id', subscription.id);

      if (error) throw error;

      toast({
        title: "Subscription Cancelled",
        description: "Your subscription has been cancelled successfully.",
      });

      // Refresh subscription data
      await fetchSubscription();
      return true;
    } catch (error) {
      console.error('Cancellation error:', error);
      toast({
        title: "Cancellation Error",
        description: "Failed to cancel subscription. Please try again.",
        variant: "destructive"
      });
      return false;
    }
  };

  useEffect(() => {
    fetchSubscription();
  }, [user]);

  return {
    subscription,
    loading,
    fetchSubscription,
    processPayment,
    cancelSubscription
  };
};