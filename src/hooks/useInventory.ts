import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface InventoryItem {
  id: string;
  restaurant_id: string;
  name: string;
  description?: string;
  category: string;
  unit: string;
  current_quantity: number;
  minimum_quantity: number;
  unit_cost: number;
  supplier_name?: string;
  supplier_contact?: string;
  last_restocked_at?: string;
  created_at: string;
  updated_at: string;
}

export interface InventoryTransaction {
  id: string;
  inventory_item_id: string;
  restaurant_id: string;
  transaction_type: 'in' | 'out' | 'adjustment';
  quantity: number;
  unit_cost?: number;
  total_cost?: number;
  notes?: string;
  created_by?: string;
  created_at: string;
}

// Get all inventory items for admin
export const useAdminInventory = () => {
  return useQuery({
    queryKey: ['admin-inventory'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('inventory_items')
        .select(`
          *,
          restaurants(name)
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    }
  });
};

// Get inventory items for a specific restaurant
export const useRestaurantInventory = (restaurantId: string | undefined) => {
  return useQuery({
    queryKey: ['restaurant-inventory', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return [];
      
      const { data, error } = await supabase
        .from('inventory_items')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('name', { ascending: true });
      
      if (error) throw error;
      return data as InventoryItem[];
    },
    enabled: !!restaurantId
  });
};

// Create inventory item
export const useCreateInventoryItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (item: Partial<InventoryItem>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('inventory_items')
        .insert([item as any])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['restaurant-inventory'] });
      toast({
        title: "Success",
        description: "Inventory item created successfully!",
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

// Update inventory item
export const useUpdateInventoryItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<InventoryItem> }) => {
      const { data, error } = await supabase
        .from('inventory_items')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['restaurant-inventory'] });
      toast({
        title: "Success",
        description: "Inventory item updated successfully!",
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

// Delete inventory item
export const useDeleteInventoryItem = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('inventory_items')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return id;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['restaurant-inventory'] });
      toast({
        title: "Success",
        description: "Inventory item deleted successfully!",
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

// Create inventory transaction
export const useCreateInventoryTransaction = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (transaction: Partial<InventoryTransaction>) => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      const { data, error } = await supabase
        .from('inventory_transactions')
        .insert([{
          ...transaction,
          created_by: user.id
        } as any])
        .select()
        .single();
      
      if (error) throw error;

      // Update inventory quantity
      const { data: item } = await supabase
        .from('inventory_items')
        .select('current_quantity')
        .eq('id', transaction.inventory_item_id)
        .single();

      if (item) {
        const quantityChange = transaction.transaction_type === 'out' 
          ? -Math.abs(transaction.quantity || 0)
          : Math.abs(transaction.quantity || 0);

        await supabase
          .from('inventory_items')
          .update({ 
            current_quantity: item.current_quantity + quantityChange,
            last_restocked_at: transaction.transaction_type === 'in' ? new Date().toISOString() : undefined
          })
          .eq('id', transaction.inventory_item_id);
      }
      
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-inventory'] });
      queryClient.invalidateQueries({ queryKey: ['restaurant-inventory'] });
      toast({
        title: "Success",
        description: "Transaction recorded successfully!",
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

// Get inventory transactions
export const useInventoryTransactions = (itemId: string | undefined) => {
  return useQuery({
    queryKey: ['inventory-transactions', itemId],
    queryFn: async () => {
      if (!itemId) return [];
      
      const { data, error } = await supabase
        .from('inventory_transactions')
        .select('*')
        .eq('inventory_item_id', itemId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as InventoryTransaction[];
    },
    enabled: !!itemId
  });
};

// Get inventory analytics for a restaurant
export const useInventoryAnalytics = (restaurantId: string | undefined) => {
  return useQuery({
    queryKey: ['inventory-analytics', restaurantId],
    queryFn: async () => {
      if (!restaurantId) return null;
      
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      
      // Get all transactions for the last 30 days
      const { data: transactions, error: txError } = await supabase
        .from('inventory_transactions')
        .select('*, inventory_items(name, category)')
        .eq('restaurant_id', restaurantId)
        .gte('created_at', thirtyDaysAgo.toISOString())
        .order('created_at', { ascending: true });
      
      if (txError) throw txError;
      
      // Get current inventory items
      const { data: items, error: itemsError } = await supabase
        .from('inventory_items')
        .select('*')
        .eq('restaurant_id', restaurantId);
      
      if (itemsError) throw itemsError;
      
      return { transactions, items };
    },
    enabled: !!restaurantId
  });
};
