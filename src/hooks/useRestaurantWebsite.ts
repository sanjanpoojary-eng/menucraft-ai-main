import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useRestaurantWebsite = (restaurantId?: string) => {
  return useQuery({
    queryKey: ['restaurant-website', restaurantId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurant_websites')
        .select('*')
        .eq('restaurant_id', restaurantId)
        .maybeSingle();
      
      if (error) throw error;
      return data;
    },
    enabled: !!restaurantId
  });
};

export const useUpdateRestaurantWebsite = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (website: {
      restaurant_id: string;
      domain_slug: string;
      title?: string;
      description?: string;
      hero_image_url?: string;
      logo_url?: string;
      primary_color?: string;
      secondary_color?: string;
      font_family?: string;
      is_published?: boolean;
      custom_sections?: any[];
    }) => {
      const { data: existing } = await supabase
        .from('restaurant_websites')
        .select('id')
        .eq('restaurant_id', website.restaurant_id)
        .maybeSingle();

      // Default to published if not explicitly set
      const websiteData = {
        ...website,
        is_published: website.is_published !== undefined ? website.is_published : true
      };

      if (existing) {
        const { data, error } = await supabase
          .from('restaurant_websites')
          .update({ ...websiteData, updated_at: new Date().toISOString() })
          .eq('id', existing.id)
          .select()
          .single();
        
        if (error) throw error;
        return data;
      } else {
        const { data, error } = await supabase
          .from('restaurant_websites')
          .insert(websiteData)
          .select()
          .single();
        
        if (error) throw error;
        return data;
      }
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['restaurant-website', variables.restaurant_id] });
      toast({
        title: "Success",
        description: "Website updated and published successfully!",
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

export const useGenerateContent = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ type, prompt, restaurantId }: {
      type: string;
      prompt: string;
      restaurantId: string;
    }) => {
      const { data, error } = await supabase.functions.invoke('generate-content', {
        body: { type, prompt, restaurantId }
      });

      if (error) throw error;
      return data;
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate content. Please try again.",
        variant: "destructive",
      });
    }
  });
};
