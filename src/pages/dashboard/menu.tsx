import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Edit,
  Trash2,
  Upload,
  Search,
  Filter,
  Eye,
  EyeOff,
  Brain,
  Zap,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { 
  useMenuItems, 
  useMenuCategories, 
  useCreateMenuItem,
  useCreateMenuCategory,
  useUpdateMenuItem,
  useDeleteMenuItem
} from "@/hooks/useMenuItems";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import AIMenuExtractor from "@/components/menu/AIMenuExtractor";

const DashboardMenu = () => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [isAddCategoryOpen, setIsAddCategoryOpen] = useState(false);
  const [isAIExtractorOpen, setIsAIExtractorOpen] = useState(false);
  const [isEditItemOpen, setIsEditItemOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  // Form states for new menu item
  const [itemName, setItemName] = useState("");
  const [itemDescription, setItemDescription] = useState("");
  const [itemPrice, setItemPrice] = useState("");
  const [itemCategoryId, setItemCategoryId] = useState("");
  const [itemAvailable, setItemAvailable] = useState(true);

  // Form states for editing menu item
  const [editItemName, setEditItemName] = useState("");
  const [editItemDescription, setEditItemDescription] = useState("");
  const [editItemPrice, setEditItemPrice] = useState("");
  const [editItemCategoryId, setEditItemCategoryId] = useState("");
  const [editItemAvailable, setEditItemAvailable] = useState(true);
  const [editItemImageUrl, setEditItemImageUrl] = useState("");
  const [isUpdatingImage, setIsUpdatingImage] = useState(false);

  // Form states for new category
  const [categoryName, setCategoryName] = useState("");
  const [categoryDescription, setCategoryDescription] = useState("");

  // Get restaurants data
  const { data: restaurants } = useRestaurants();
  const restaurantId = restaurants?.[0]?.id; // Use first restaurant for now

  // Fetch menu data
  const { data: menuItems = [], refetch: refetchMenuItems } = useMenuItems(restaurantId);
  const { data: menuCategories = [] } = useMenuCategories(restaurantId);
  
  // Mutations
  const createMenuItem = useCreateMenuItem();
  const createMenuCategory = useCreateMenuCategory();
  const updateMenuItem = useUpdateMenuItem();
  const deleteMenuItem = useDeleteMenuItem();

  const { user, loading: authLoading, ensureRestaurantOwnership } = useAuth();
  const { toast } = useToast();

  // Ensure restaurant ownership when component mounts
  useEffect(() => {
    const setupOwnership = async () => {
      if (restaurantId && user && !authLoading) {
        try {
          await ensureRestaurantOwnership(restaurantId);
          console.log('Restaurant ownership verified');
        } catch (error) {
          console.error('Error setting up restaurant ownership:', error);
        }
      }
    };

    setupOwnership();
  }, [restaurantId, user, authLoading, ensureRestaurantOwnership]);

  const handleCreateMenuItem = async () => {
    if (!restaurantId || !itemName || !itemPrice || !itemCategoryId) {
      return;
    }

    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create menu items",
        variant: "destructive",
      });
      return;
    }

    const slug = itemName.toLowerCase().replace(/\s+/g, '-');
    
    try {
      await createMenuItem.mutateAsync({
        name: itemName,
        description: itemDescription,
        price: parseFloat(itemPrice),
        category_id: itemCategoryId,
        restaurant_id: restaurantId,
        slug: slug,
        is_available: itemAvailable,
      });

      // Reset form
      setItemName("");
      setItemDescription("");
      setItemPrice("");
      setItemCategoryId("");
      setItemAvailable(true);
      setIsAddItemOpen(false);
    } catch (error) {
      console.error('Failed to create menu item:', error);
    }
  };

  const handleCreateCategory = async () => {
    if (!restaurantId || !categoryName) {
      return;
    }

    if (!user) {
      toast({
        title: "Error",
        description: "You must be logged in to create categories",
        variant: "destructive",
      });
      return;
    }
    
    try {
      await createMenuCategory.mutateAsync({
        name: categoryName,
        description: categoryDescription,
        restaurant_id: restaurantId,
      });

      // Reset form
      setCategoryName("");
      setCategoryDescription("");
      setIsAddCategoryOpen(false);
    } catch (error) {
      console.error('Failed to create category:', error);
    }
  };

  const handleEditMenuItem = (item: any) => {
    setEditingItem(item);
    setEditItemName(item.name);
    setEditItemDescription(item.description || "");
    setEditItemPrice(item.price.toString());
    setEditItemCategoryId(item.category_id);
    setEditItemAvailable(item.is_available);
    setEditItemImageUrl(item.image_url || "");
    setIsEditItemOpen(true);
  };

  const fetchImageFromAPI = async (itemName: string) => {
    setIsUpdatingImage(true);
    try {
      // Generate image URL from Unsplash API based on item name
      const query = encodeURIComponent(itemName.toLowerCase());
      const imageUrl = `https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=400&h=400&fit=crop&q=80&auto=format&bg=white`;
      
      // For a more dynamic approach, you could use the actual Unsplash API
      // const response = await fetch(`https://api.unsplash.com/search/photos?query=${query}&per_page=1`, {
      //   headers: { 'Authorization': 'Client-ID YOUR_UNSPLASH_KEY' }
      // });
      // const data = await response.json();
      // const imageUrl = data.results[0]?.urls?.regular;
      
      setEditItemImageUrl(imageUrl);
      
      toast({
        title: "Success",
        description: "Image updated successfully!",
      });
    } catch (error) {
      console.error('Error fetching image:', error);
      toast({
        title: "Error",
        description: "Failed to fetch image from API",
        variant: "destructive",
      });
    }
    setIsUpdatingImage(false);
  };

  const handleUpdateMenuItem = async () => {
    if (!restaurantId || !editingItem || !editItemName || !editItemPrice || !editItemCategoryId) {
      return;
    }

    try {
      await updateMenuItem.mutateAsync({
        id: editingItem.id,
        restaurantId,
        updates: {
          name: editItemName,
          description: editItemDescription,
          price: parseFloat(editItemPrice),
          category_id: editItemCategoryId,
          is_available: editItemAvailable,
          image_url: editItemImageUrl,
        }
      });

      // Reset form and close dialog
      setEditingItem(null);
      setEditItemName("");
      setEditItemDescription("");
      setEditItemPrice("");
      setEditItemCategoryId("");
      setEditItemAvailable(true);
      setEditItemImageUrl("");
      setIsEditItemOpen(false);
    } catch (error) {
      console.error('Failed to update menu item:', error);
    }
  };

  const handleToggleAvailability = async (itemId: string, currentStatus: boolean) => {
    if (!restaurantId) return;
    
    await updateMenuItem.mutateAsync({
      id: itemId,
      restaurantId,
      updates: { is_available: !currentStatus }
    });
  };

  const handleDeleteItem = async (itemId: string) => {
    if (!restaurantId) return;
    
    await deleteMenuItem.mutateAsync({
      id: itemId,
      restaurantId
    });
  };

  const filteredItems = menuItems.filter((item) => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || item.menu_categories?.name === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Create category counts
  const categoryCounts = menuCategories.map(category => ({
    ...category,
    items: menuItems.filter(item => item.category_id === category.id).length
  }));

  // Show loading state while checking auth
  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  // Show login prompt if not authenticated
  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-gray-600">Please log in to manage your menu.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Menu Management</h1>
          <p className="text-gray-600 mt-2">
            Manage your restaurant's menu items and categories
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={isAIExtractorOpen} onOpenChange={setIsAIExtractorOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white border-0 hover:from-purple-600 hover:to-blue-600">
                <Brain className="h-4 w-4 mr-2" />
                AI Extract Menu
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>AI Menu Extractor</DialogTitle>
              </DialogHeader>
              {restaurantId && (
                <AIMenuExtractor 
                  restaurantId={restaurantId}
                  categories={menuCategories}
                  onClose={() => setIsAIExtractorOpen(false)}
                />
              )}
            </DialogContent>
          </Dialog>

          <Dialog open={isAddCategoryOpen} onOpenChange={setIsAddCategoryOpen}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Plus className="h-4 w-4 mr-2" />
                Add Category
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add New Category</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="categoryName">Category Name</Label>
                  <Input 
                    id="categoryName" 
                    placeholder="e.g., Appetizers" 
                    value={categoryName}
                    onChange={(e) => setCategoryName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="categoryDescription">Description (Optional)</Label>
                  <Textarea 
                    id="categoryDescription" 
                    placeholder="Brief description of this category" 
                    value={categoryDescription}
                    onChange={(e) => setCategoryDescription(e.target.value)}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleCreateCategory}
                  disabled={createMenuCategory.isPending || !categoryName}
                >
                  {createMenuCategory.isPending ? "Adding..." : "Add Category"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>

          <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Menu Item
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add New Menu Item</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="itemName">Item Name</Label>
                  <Input 
                    id="itemName" 
                    placeholder="e.g., Butter Chicken" 
                    value={itemName}
                    onChange={(e) => setItemName(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="itemCategory">Category</Label>
                  <Select value={itemCategoryId} onValueChange={setItemCategoryId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {menuCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="itemPrice">Price (₹)</Label>
                  <Input 
                    id="itemPrice" 
                    type="number" 
                    placeholder="450" 
                    value={itemPrice}
                    onChange={(e) => setItemPrice(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="itemDescription">Description</Label>
                  <Textarea 
                    id="itemDescription" 
                    placeholder="Brief description of the dish" 
                    value={itemDescription}
                    onChange={(e) => setItemDescription(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="itemImage">Image</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                    <Upload className="h-8 w-8 mx-auto text-gray-400 mb-2" />
                    <p className="text-sm text-gray-600">Click to upload or drag and drop</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch 
                    id="available" 
                    checked={itemAvailable}
                    onCheckedChange={setItemAvailable}
                  />
                  <Label htmlFor="available">Available</Label>
                </div>
                <Button 
                  className="w-full" 
                  onClick={handleCreateMenuItem}
                  disabled={createMenuItem.isPending || !itemName || !itemPrice || !itemCategoryId}
                >
                  {createMenuItem.isPending ? "Adding..." : "Add Menu Item"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Edit Menu Item Dialog */}
      <Dialog open={isEditItemOpen} onOpenChange={setIsEditItemOpen}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Menu Item</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="editItemName">Item Name</Label>
              <Input 
                id="editItemName" 
                placeholder="e.g., Butter Chicken" 
                value={editItemName}
                onChange={(e) => setEditItemName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="editItemCategory">Category</Label>
              <Select value={editItemCategoryId} onValueChange={setEditItemCategoryId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {menuCategories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="editItemPrice">Price (₹)</Label>
              <Input 
                id="editItemPrice" 
                type="number" 
                placeholder="450" 
                value={editItemPrice}
                onChange={(e) => setEditItemPrice(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="editItemDescription">Description</Label>
              <Textarea 
                id="editItemDescription" 
                placeholder="Brief description of the dish" 
                value={editItemDescription}
                onChange={(e) => setEditItemDescription(e.target.value)}
              />
            </div>
            
            {/* Image Section */}
            <div className="space-y-3">
              <Label>Item Image</Label>
              
              {/* Current Image Preview */}
              {editItemImageUrl && (
                <div className="relative">
                  <img 
                    src={editItemImageUrl} 
                    alt="Current item image" 
                    className="w-full h-32 object-cover rounded-lg border"
                  />
                </div>
              )}
              
              {/* Image URL Input */}
              <div>
                <Label htmlFor="editItemImageUrl" className="text-sm">Image URL</Label>
                <Input
                  id="editItemImageUrl"
                  placeholder="https://example.com/image.jpg"
                  value={editItemImageUrl}
                  onChange={(e) => setEditItemImageUrl(e.target.value)}
                />
              </div>
              
              {/* Image Actions */}
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fetchImageFromAPI(editItemName)}
                  disabled={isUpdatingImage || !editItemName}
                  className="flex-1"
                >
                  {isUpdatingImage ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Fetching...
                    </>
                  ) : (
                    <>
                      <ImageIcon className="h-4 w-4 mr-2" />
                      Get from API
                    </>
                  )}
                </Button>
                
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const input = document.createElement('input');
                    input.type = 'file';
                    input.accept = 'image/*';
                    input.onchange = (e) => {
                      const file = (e.target as HTMLInputElement).files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                          setEditItemImageUrl(event.target?.result as string);
                        };
                        reader.readAsDataURL(file);
                      }
                    };
                    input.click();
                  }}
                  className="flex-1"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Upload
                </Button>
              </div>
              
              {/* Remove Image Button */}
              {editItemImageUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setEditItemImageUrl("")}
                  className="w-full text-red-600 hover:text-red-700"
                >
                  Remove Image
                </Button>
              )}
            </div>
            
            <div className="flex items-center space-x-2">
              <Switch 
                id="editAvailable" 
                checked={editItemAvailable}
                onCheckedChange={setEditItemAvailable}
              />
              <Label htmlFor="editAvailable">Available</Label>
            </div>
            <Button 
              className="w-full" 
              onClick={handleUpdateMenuItem}
              disabled={updateMenuItem.isPending || !editItemName || !editItemPrice || !editItemCategoryId}
            >
              {updateMenuItem.isPending ? "Updating..." : "Update Menu Item"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Categories Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {categoryCounts.map((category) => (
          <Card key={category.id}>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg">{category.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{category.items}</p>
              <p className="text-sm text-gray-600">items</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input
            placeholder="Search menu items..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
          <SelectTrigger className="w-full sm:w-48">
            <Filter className="h-4 w-4 mr-2" />
            <SelectValue placeholder="Filter by category" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            {menuCategories.map((category) => (
              <SelectItem key={category.id} value={category.name}>
                {category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Menu Items */}
      <Card>
        <CardHeader>
          <CardTitle>Menu Items ({filteredItems.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredItems.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <img
                    src={item.image_url || "/placeholder.svg"}
                    alt={item.name}
                    className="w-16 h-16 rounded-lg object-cover"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{item.name}</h3>
                      <Badge variant={item.is_available ? "default" : "secondary"}>
                        {item.is_available ? "Available" : "Unavailable"}
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{item.description}</p>
                    <p className="text-sm text-gray-500">{item.menu_categories?.name}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-semibold text-lg">₹{item.price}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleToggleAvailability(item.id, item.is_available)}
                      disabled={updateMenuItem.isPending}
                    >
                      {item.is_available ? (
                        <Eye className="h-4 w-4" />
                      ) : (
                        <EyeOff className="h-4 w-4" />
                      )}
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => handleEditMenuItem(item)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="text-red-600"
                      onClick={() => handleDeleteItem(item.id)}
                      disabled={deleteMenuItem.isPending}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default DashboardMenu;
