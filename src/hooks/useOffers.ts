
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Offer {
    id: string;
    code: string;
    description: string | null;
    discount_type: "percentage" | "fixed" | string;
    discount_value: number;
    min_order_value: number | null;
    max_discount_value: number | null;
    restaurant_id: string | null;
    is_active: boolean;
    starts_at: string | null;
    expires_at: string | null;
    created_at: string | null;
}

export const useRestaurantOffers = (restaurantId: string | undefined) => {
    return useQuery({
        queryKey: ['restaurant-offers', restaurantId],
        queryFn: async () => {
            if (!restaurantId) return [];

            const { data, error } = await supabase
                .from('offers')
                .select('*')
                .eq('restaurant_id', restaurantId)
                .order('created_at', { ascending: false });

            if (error) throw error;
            return data as Offer[];
        },
        enabled: !!restaurantId,
    });
};

export const useCreateOffer = () => {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    return useMutation({
        mutationFn: async (offer: Partial<Offer> & { code: string; discount_value: number }) => {
            const { data, error } = await supabase
                .from('offers')
                .insert(offer)
                .select();

            if (error) throw error;
            if (!data || data.length === 0) throw new Error("Failed to create offer");
            return data[0];
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['restaurant-offers', variables.restaurant_id] });
            toast({
                title: "Success",
                description: "Offer created successfully!",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        }
    });
};

export const useUpdateOffer = () => {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    return useMutation({
        mutationFn: async ({ id, updates, restaurantId }: { id: string; updates: Partial<Offer>; restaurantId: string }) => {
            if (!id) throw new Error("Offer ID is required");
            if (!restaurantId) throw new Error("Restaurant ID is required");

            const { data, error } = await supabase
                .from('offers')
                .update(updates)
                .eq('id', id)
                .select();

            if (error) throw error;
            if (!data || data.length === 0) {
                throw new Error("Offer not found or you don't have permission to edit it. Please check your restaurant access.");
            }
            return data[0];
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['restaurant-offers', variables.restaurantId] });
            queryClient.invalidateQueries({ queryKey: ['admin-offers'] }); // Also invalidate admin view if exists
            toast({
                title: "Success",
                description: "Offer updated successfully!",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        }
    });
};

export const useDeleteOffer = () => {
    const queryClient = useQueryClient();
    const { toast } = useToast();

    return useMutation({
        mutationFn: async ({ id, restaurantId }: { id: string; restaurantId: string }) => {
            const { error } = await supabase
                .from('offers')
                .delete()
                .eq('id', id)
                .eq('restaurant_id', restaurantId);

            if (error) throw error;
            return id;
        },
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({ queryKey: ['restaurant-offers', variables.restaurantId] });
            toast({
                title: "Success",
                description: "Offer deleted successfully!",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Error",
                description: error.message,
                variant: "destructive",
            });
        }
    });
};
