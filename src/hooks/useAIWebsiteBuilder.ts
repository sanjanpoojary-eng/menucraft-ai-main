
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export const useAIWebsiteBuilder = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      prompt, 
      restaurantId, 
      currentWebsiteData 
    }: {
      prompt: string;
      restaurantId: string;
      currentWebsiteData?: any;
    }) => {
      const { data, error } = await supabase.functions.invoke('ai-website-builder', {
        body: { 
          prompt, 
          restaurantId, 
          currentWebsiteData 
        }
      });

      if (error) throw error;
      return data;
    },
    onSuccess: (data, variables) => {
      // Invalidate restaurant website query to refetch updated data
      queryClient.invalidateQueries({ 
        queryKey: ['restaurant-website', variables.restaurantId] 
      });
      
      toast({
        title: "Success",
        description: "Website updated with AI changes!",
      });
    },
    onError: (error: any) => {
      console.error('AI Website Builder Error:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to process your request. Please try again.",
        variant: "destructive",
      });
    }
  });
};

export const useGenerateWebsiteCode = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ 
      changes, 
      restaurantId 
    }: {
      changes: string;
      restaurantId: string;
    }) => {
      const { data, error } = await supabase.functions.invoke('generate-website-code', {
        body: { 
          changes, 
          restaurantId 
        }
      });

      if (error) throw error;
      return data;
    },
    onError: (error: any) => {
      console.error('Generate Website Code Error:', error);
      // Don't show toast for preview generation errors
      if (!error.message?.includes('preview')) {
        toast({
          title: "Error",
          description: error.message || "Failed to generate website code. Please try again.",
          variant: "destructive",
        });
      }
    }
  });
};
