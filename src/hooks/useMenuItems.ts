import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useMenuItems = (restaurantId?: string) => {
  return useQuery({
    queryKey: ['menu-items', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return [];
      
      const { data, error } = await supabase
        .from('menu_items')
        .select(`
          *,
          menu_categories (
            id,
            name
          )
        `)
        .eq('restaurant_id', restaurantId)
        .order('display_order');
      
      if (error) {
        console.error('Error fetching menu items:', error);
        throw error;
      }
      return data || [];
    },
    enabled: !!restaurantId
  });
};

export const useMenuCategories = (restaurantId?: string) => {
  return useQuery({
    queryKey: ['menu-categories', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return [];
      
      const { data, error } = await supabase
        .from('menu_categories')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('display_order');
      
      if (error) {
        console.error('Error fetching menu categories:', error);
        throw error;
      }
      return data || [];
    },
    enabled: !!restaurantId
  });
};

export const useCreateMenuItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (item: {
      name: string;
      description?: string;
      price: number;
      category_id: string;
      restaurant_id: string;
      slug: string;
      is_available?: boolean;
    }) => {
      console.log('Creating menu item:', item);
      
      // Check if user is authenticated
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error('You must be logged in to create menu items');
      }

      const { data, error } = await supabase
        .from('menu_items')
        .insert(item)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating menu item:', error);
        throw error;
      }
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', variables.restaurant_id] });
      toast({
        title: "Success",
        description: "Menu item created successfully!",
      });
    },
    onError: (error) => {
      console.error('Menu item creation error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create menu item",
        variant: "destructive",
      });
    }
  });
};

export const useCreateMenuCategory = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (category: {
      name: string;
      description?: string;
      restaurant_id: string;
    }) => {
      console.log('Creating menu category:', category);
      
      // Check if user is authenticated
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError || !user) {
        throw new Error('You must be logged in to create categories');
      }

      const { data, error } = await supabase
        .from('menu_categories')
        .insert(category)
        .select()
        .single();
      
      if (error) {
        console.error('Error creating menu category:', error);
        throw error;
      }
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['menu-categories', variables.restaurant_id] });
      queryClient.invalidateQueries({ queryKey: ['menu-items', variables.restaurant_id] });
      toast({
        title: "Success",
        description: "Category created successfully!",
      });
    },
    onError: (error) => {
      console.error('Category creation error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create category",
        variant: "destructive",
      });
    }
  });
};

export const useUpdateMenuItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, restaurantId, updates }: {
      id: string;
      restaurantId: string;
      updates: Partial<{
        name: string;
        description: string;
        price: number;
        category_id: string;
        is_available: boolean;
        image_url: string;
      }>;
    }) => {
      const { data, error } = await supabase
        .from('menu_items')
        .update(updates)
        .eq('id', id)
        .eq('restaurant_id', restaurantId)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', variables.restaurantId] });
      toast({
        title: "Success",
        description: "Menu item updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
};

export const useDeleteMenuItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, restaurantId }: { id: string; restaurantId: string }) => {
      const { error } = await supabase
        .from('menu_items')
        .delete()
        .eq('id', id)
        .eq('restaurant_id', restaurantId);
      
      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['menu-items', variables.restaurantId] });
      toast({
        title: "Success",
        description: "Menu item deleted successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    }
  });
};
