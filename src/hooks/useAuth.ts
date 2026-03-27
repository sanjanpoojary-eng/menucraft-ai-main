
import { useEffect, useState, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { User } from "@supabase/supabase-js";

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [profileLoading, setProfileLoading] = useState(false);
  const { toast } = useToast();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const fetchUserType = async (userId: string) => {
    if (!mounted.current) return;
    setProfileLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_type')
        .eq('id', userId)
        .single();

      if (error) {
        console.error('Error fetching user type:', error);
        return;
      }

      if (mounted.current) {
        setUserType(data?.user_type || null);
      }
    } catch (error) {
      console.error('Error in fetchUserType:', error);
    } finally {
      if (mounted.current) {
        setProfileLoading(false);
      }
    }
  };

  useEffect(() => {
    // Get initial session
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();

        if (mounted.current) {
          setUser(session?.user ?? null);
          if (session?.user) {
            // Start fetching profile but don't await it to prevent blocking UI
            // This ensures the basic UI loads immediately even if profile fetch is slow
            fetchUserType(session.user.id);
          }
        }
      } catch (error) {
        console.error("Error getting session:", error);
      } finally {
        if (mounted.current) {
          setLoading(false);
        }
      }
    };

    initSession();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted.current) return;

        const currentUser = session?.user ?? null;
        setUser(currentUser);

        if (event === 'SIGNED_IN' && currentUser) {
          console.log('User signed in:', currentUser.id);
          fetchUserType(currentUser.id);
        } else if (event === 'SIGNED_OUT') {
          setUserType(null);
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const requirePhoneNumber = async (): Promise<boolean> => {
    if (!user) return false;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('phone')
        .eq('id', user.id)
        .single();

      if (error) throw error;
      return !data?.phone;
    } catch (error) {
      console.error('Error checking phone number:', error);
      return false;
    }
  };

  const updatePhoneNumber = async (phone: string) => {
    if (!user) {
      throw new Error('Must be authenticated');
    }

    const { error } = await supabase
      .from('profiles')
      .update({ phone })
      .eq('id', user.id);

    if (error) throw error;
  };

  const ensureRestaurantOwnership = async (restaurantId: string) => {
    if (!user) {
      throw new Error('Must be authenticated');
    }

    // Check if user already owns this restaurant
    const { data: existing, error: checkError } = await supabase
      .from('restaurant_owners')
      .select('*')
      .eq('user_id', user.id)
      .eq('restaurant_id', restaurantId)
      .single();

    if (checkError && checkError.code !== 'PGRST116') {
      throw checkError;
    }

    if (!existing) {
      // Create ownership record
      const { error: insertError } = await supabase
        .from('restaurant_owners')
        .insert({
          user_id: user.id,
          restaurant_id: restaurantId,
          role: 'owner'
        });

      if (insertError) {
        throw insertError;
      }
    }
  };

  return {
    user,
    userType,
    loading,
    profileLoading,
    requirePhoneNumber,
    updatePhoneNumber,
    ensureRestaurantOwnership
  };
};
