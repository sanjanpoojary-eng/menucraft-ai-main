
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const useBanners = () => {
    return useQuery({
        queryKey: ["banners"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("banners")
                .select("*")
                .eq("is_active", true)
                .order("position", { ascending: true });

            if (error) throw error;
            return data;
        },
    });
};

export const useAdvertisements = () => {
    return useQuery({
        queryKey: ["advertisements"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("advertisements")
                .select("*")
                .eq("is_active", true)
                .order("position", { ascending: true });

            if (error) throw error;
            return data;
        },
    });
};

export const useOffers = () => {
    return useQuery({
        queryKey: ["offers"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("offers")
                .select("*")
                .eq("is_active", true)
                .is("restaurant_id", null)
                .order("created_at", { ascending: false });

            if (error) throw error;
            return data;
        },
    });
};
