import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface StaffMember {
  id: string;
  restaurant_id: string;
  name: string;
  email: string;
  phone: string | null;
  role: 'manager' | 'chef' | 'waiter' | 'cashier' | 'kitchen_helper';
  status: 'active' | 'inactive';
  join_date: string;
  last_active: string | null;
  created_at: string;
  updated_at: string;
}

export const useStaff = (restaurantId?: string) => {
  return useQuery({
    queryKey: ['restaurant-staff', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurant_staff' as any)
        .select('*')
        .eq('restaurant_id', restaurantId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return (data || []) as unknown as StaffMember[];
    },
    enabled: !!restaurantId
  });
};

export const useCreateStaff = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (staff: Omit<StaffMember, 'id' | 'created_at' | 'updated_at' | 'last_active'>) => {
      const { data, error } = await supabase
        .from('restaurant_staff' as any)
        .insert(staff)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-staff', variables.restaurant_id] });
      toast({
        title: "Success",
        description: "Staff member added successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add staff member",
        variant: "destructive",
      });
    }
  });
};

export const useUpdateStaff = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, restaurantId, ...updates }: Partial<StaffMember> & { id: string; restaurantId: string }) => {
      const { data, error } = await supabase
        .from('restaurant_staff' as any)
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-staff', variables.restaurantId] });
      toast({
        title: "Success",
        description: "Staff member updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update staff member",
        variant: "destructive",
      });
    }
  });
};

export const useDeleteStaff = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, restaurantId }: { id: string; restaurantId: string }) => {
      const { error } = await supabase
        .from('restaurant_staff' as any)
        .delete()
        .eq('id', id);
      
      if (error) throw error;
      return id;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-staff', variables.restaurantId] });
      toast({
        title: "Success",
        description: "Staff member removed successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove staff member",
        variant: "destructive",
      });
    }
  });
};

export const useToggleStaffStatus = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, restaurantId, currentStatus }: { id: string; restaurantId: string; currentStatus: 'active' | 'inactive' }) => {
      const newStatus = currentStatus === 'active' ? 'inactive' : 'active';
      const { data, error } = await supabase
        .from('restaurant_staff' as any)
        .update({ status: newStatus })
        .eq('id', id)
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-staff', variables.restaurantId] });
      toast({
        title: "Success",
        description: "Staff status updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update staff status",
        variant: "destructive",
      });
    }
  });
};
