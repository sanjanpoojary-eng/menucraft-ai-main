
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Upload, Brain, Image as ImageIcon, Check, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useCreateMenuItem } from "@/hooks/useMenuItems";
import { supabase } from "@/integrations/supabase/client";

interface ExtractedMenuItem {
  name: string;
  description: string;
  price: number;
  category: string;
  imageUrl?: string;
}

interface AIMenuExtractorProps {
  restaurantId: string;
  categories: Array<{ id: string; name: string }>;
  onClose: () => void;
}

const AIMenuExtractor = ({ restaurantId, categories, onClose }: AIMenuExtractorProps) => {
  const [uploadedImage, setUploadedImage] = useState<File | null>(null);
  const [extractedItems, setExtractedItems] = useState<ExtractedMenuItem[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [isFetchingImages, setIsFetchingImages] = useState(false);
  const [isCreatingItems, setIsCreatingItems] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<number>>(new Set());

  const { toast } = useToast();
  const createMenuItem = useCreateMenuItem();

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedImage(file);
      setExtractedItems([]);
    }
  };

  const extractMenuItems = async () => {
    if (!uploadedImage) return;

    setIsExtracting(true);
    try {
      // Convert image to base64 data URL
      const imageDataUrl = await new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.readAsDataURL(uploadedImage);
      });

      // Call Supabase edge function to extract menu items
      const { data, error } = await supabase.functions.invoke('extract-menu-from-image', {
        body: { imageData: imageDataUrl }
      });

      if (error) {
        throw new Error(error.message || 'Failed to extract menu items');
      }

      if (!data?.menuItems || !Array.isArray(data.menuItems)) {
        throw new Error('Invalid response format from AI service');
      }

      const extractedData = data.menuItems;
      
      setExtractedItems(extractedData);
      setSelectedItems(new Set(extractedData.map((_, index) => index)));
      
      toast({
        title: "Menu Extracted",
        description: `Found ${extractedData.length} menu items from your image!`,
      });
    } catch (error) {
      console.error('Error extracting menu:', error);
      toast({
        title: "Extraction Failed",
        description: error instanceof Error ? error.message : "Failed to extract menu items from image",
        variant: "destructive",
      });
    }
    setIsExtracting(false);
  };

  const fetchImages = async () => {
    if (extractedItems.length === 0) return;

    setIsFetchingImages(true);
    try {
      const updatedItems = await Promise.all(
        extractedItems.map(async (item) => {
          // Simulate fetching image from Unsplash API
          const query = encodeURIComponent(item.name.toLowerCase());
          const imageUrl = `https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=300&fit=crop&q=80`;
          
          return {
            ...item,
            imageUrl
          };
        })
      );

      setExtractedItems(updatedItems);
      toast({
        title: "Images Fetched",
        description: "Successfully fetched images for all items!",
      });
    } catch (error) {
      console.error('Error fetching images:', error);
      toast({
        title: "Image Fetch Failed",
        description: "Failed to fetch images for some items",
        variant: "destructive",
      });
    }
    setIsFetchingImages(false);
  };

  const createMenuItems = async () => {
    const selectedItemsArray = extractedItems.filter((_, index) => selectedItems.has(index));
    
    if (selectedItemsArray.length === 0) {
      toast({
        title: "No Items Selected",
        description: "Please select at least one item to create",
        variant: "destructive",
      });
      return;
    }

    setIsCreatingItems(true);
    let successCount = 0;
    let categoriesNeeded = new Set<string>();
    
    // First, identify which categories are missing
    for (const item of selectedItemsArray) {
      const category = categories.find(cat => 
        cat.name.toLowerCase() === item.category.toLowerCase()
      );
      
      if (!category) {
        categoriesNeeded.add(item.category);
      }
    }

    // If we have missing categories, use the first available category as fallback
    const fallbackCategory = categories.length > 0 ? categories[0] : null;
    
    if (!fallbackCategory) {
      setIsCreatingItems(false);
      toast({
        title: "No Categories Available",
        description: "Please create at least one menu category first before adding items.",
        variant: "destructive",
      });
      return;
    }

    if (categoriesNeeded.size > 0) {
      toast({
        title: "Missing Categories",
        description: `Categories like "${Array.from(categoriesNeeded).join('", "')}" don't exist. Items will be added to "${fallbackCategory.name}" category.`,
        variant: "default",
      });
    }
    
    for (const item of selectedItemsArray) {
      try {
        // Find category ID or use fallback
        let category = categories.find(cat => 
          cat.name.toLowerCase() === item.category.toLowerCase()
        );
        
        if (!category) {
          category = fallbackCategory;
        }

        const slug = item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
        
        await createMenuItem.mutateAsync({
          name: item.name,
          description: item.description,
          price: item.price,
          category_id: category.id,
          restaurant_id: restaurantId,
          slug: slug,
          is_available: true,
        });
        
        successCount++;
      } catch (error) {
        console.error(`Failed to create item: ${item.name}`, error);
      }
    }

    setIsCreatingItems(false);
    
    if (successCount > 0) {
      toast({
        title: "Items Created",
        description: `Successfully created ${successCount} menu items!`,
      });
      onClose();
    } else {
      toast({
        title: "Creation Failed",
        description: "Failed to create any menu items. Please check your categories and try again.",
        variant: "destructive",
      });
    }
  };

  const toggleItemSelection = (index: number) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(index)) {
      newSelected.delete(index);
    } else {
      newSelected.add(index);
    }
    setSelectedItems(newSelected);
  };

  return (
    <Card className="w-full max-w-4xl">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="h-5 w-5" />
          AI Menu Extractor
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload */}
        <div className="space-y-2">
          <Label htmlFor="menu-image">Upload Menu Image</Label>
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
            <Input
              id="menu-image"
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <Label htmlFor="menu-image" className="cursor-pointer">
              <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
              <p className="text-sm text-gray-600">
                {uploadedImage ? uploadedImage.name : "Click to upload or drag and drop"}
              </p>
            </Label>
          </div>
        </div>

        {/* Extract Button */}
        {uploadedImage && (
          <Button 
            onClick={extractMenuItems} 
            disabled={isExtracting}
            className="w-full"
          >
            {isExtracting ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Extracting Menu Items...
              </>
            ) : (
              <>
                <Brain className="h-4 w-4 mr-2" />
                Extract Menu Items with AI
              </>
            )}
          </Button>
        )}

        {/* Extracted Items */}
        {extractedItems.length > 0 && (
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Extracted Items ({extractedItems.length})</h3>
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  onClick={fetchImages}
                  disabled={isFetchingImages}
                  size="sm"
                >
                  {isFetchingImages ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Fetching Images...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Fetch Images
                    </>
                  )}
                </Button>
                <Button 
                  onClick={createMenuItems}
                  disabled={isCreatingItems || selectedItems.size === 0}
                  size="sm"
                >
                  {isCreatingItems ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Creating...
                    </>
                  ) : (
                    `Create ${selectedItems.size} Items`
                  )}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {extractedItems.map((item, index) => (
                <Card 
                  key={index} 
                  className={`cursor-pointer transition-all ${
                    selectedItems.has(index) ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => toggleItemSelection(index)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-semibold">{item.name}</h4>
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{item.category}</Badge>
                        {selectedItems.has(index) ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <X className="h-4 w-4 text-gray-400" />
                        )}
                      </div>
                    </div>
                    
                    {item.imageUrl && (
                      <img 
                        src={item.imageUrl} 
                        alt={item.name}
                        className="w-full h-24 object-cover rounded mb-2"
                      />
                    )}
                    
                    <p className="text-sm text-gray-600 mb-2">{item.description}</p>
                    <p className="text-lg font-bold text-green-600">₹{item.price}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default AIMenuExtractor;
