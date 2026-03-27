import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  Globe,
  Palette,
  Type,
  Upload,
  Eye,
  Zap,
  Save,
  RefreshCw,
  Edit3
} from "lucide-react";
import { useRestaurantWebsite, useUpdateRestaurantWebsite, useGenerateContent } from "@/hooks/useRestaurantWebsite";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

const DashboardWebsite = () => {
  const navigate = useNavigate();
  const { data: restaurants, refetch: refetchRestaurants } = useRestaurants();
  const restaurantId = restaurants?.[0]?.id;
  const restaurant = restaurants?.[0];

  const { data: websiteData } = useRestaurantWebsite(restaurantId);
  const updateWebsite = useUpdateRestaurantWebsite();
  const generateContent = useGenerateContent();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // Form states
  const [restaurantName, setRestaurantName] = useState("");
  const [domainSlug, setDomainSlug] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [heroImageUrl, setHeroImageUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [primaryColor, setPrimaryColor] = useState("#2563eb");
  const [secondaryColor, setSecondaryColor] = useState("#64748b");
  const [fontFamily, setFontFamily] = useState("Inter");
  const [isPublished, setIsPublished] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // New Restaurant Details
  const [restaurantImageUrl, setRestaurantImageUrl] = useState("");
  const [cuisineType, setCuisineType] = useState("");
  const [address, setAddress] = useState("");
  const [averageCost, setAverageCost] = useState("");

  // Initialize form with existing data
  useEffect(() => {
    if (restaurant) {
      setRestaurantName(restaurant.name || "");
      setDomainSlug(restaurant.slug || "");
      setRestaurantImageUrl(restaurant.image_url || "");
      setCuisineType(restaurant.cuisine_type || "");
      setAddress(restaurant.address || "");
      setAverageCost(restaurant.average_cost?.toString() || "");
    }

    if (websiteData) {
      setTitle(websiteData.title || "");
      setDescription(websiteData.description || "");
      setHeroImageUrl(websiteData.hero_image_url || "");
      setLogoUrl(websiteData.logo_url || "");
      setPrimaryColor(websiteData.primary_color || "#2563eb");
      setSecondaryColor(websiteData.secondary_color || "#64748b");
      setFontFamily(websiteData.font_family || "Inter");
      setIsPublished(websiteData.is_published || false);
    }
  }, [restaurant, websiteData]);

  const handleUpdateRestaurantName = async () => {
    if (!restaurantId || !restaurantName.trim()) {
      toast({
        title: "Error",
        description: "Restaurant name is required",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      // Update restaurant details in restaurants table
      const { error: restaurantError } = await supabase
        .from('restaurants')
        .update({
          name: restaurantName.trim(),
          slug: domainSlug || restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
          image_url: restaurantImageUrl,
          cuisine_type: cuisineType,
          address: address,
          average_cost: averageCost ? parseFloat(averageCost) : null
        })
        .eq('id', restaurantId);

      if (restaurantError) throw restaurantError;

      // Refetch restaurants data to update the UI
      await refetchRestaurants();

      toast({
        title: "Success",
        description: "Restaurant name updated successfully!",
      });
    } catch (error: any) {
      console.error('Error updating restaurant name:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to update restaurant name",
        variant: "destructive",
      });
    }
    setIsSaving(false);
  };

  const handleSaveWebsite = async () => {
    if (!restaurantId) {
      toast({
        title: "Error",
        description: "Restaurant ID is required",
        variant: "destructive",
      });
      return;
    }

    setIsSaving(true);
    try {
      await updateWebsite.mutateAsync({
        restaurant_id: restaurantId,
        domain_slug: domainSlug || restaurantName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        title,
        description,
        hero_image_url: heroImageUrl,
        logo_url: logoUrl,
        primary_color: primaryColor,
        secondary_color: secondaryColor,
        font_family: fontFamily,
        is_published: isPublished,
      });
    } catch (error) {
      console.error('Error saving website:', error);
    }
    setIsSaving(false);
  };

  const handleGenerateContent = async (type: string) => {
    if (!restaurantId) return;

    setIsGenerating(true);
    try {
      const prompt = type === 'description'
        ? `Generate a compelling description for a restaurant called "${restaurantName}"`
        : `Generate an engaging title for a restaurant called "${restaurantName}"`;

      const result = await generateContent.mutateAsync({
        type,
        prompt,
        restaurantId
      });

      if (result?.content) {
        if (type === 'description') {
          setDescription(result.content);
        } else if (type === 'title') {
          setTitle(result.content);
        }
      }
    } catch (error) {
      console.error('Error generating content:', error);
    }
    setIsGenerating(false);
  };

  if (authLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Authentication Required</h2>
          <p className="text-gray-600">Please log in to manage your website.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Website Builder</h1>
          <p className="text-gray-600 mt-2">
            Customize your restaurant's online presence
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard/website/edit')}
          >
            <Edit3 className="h-4 w-4 mr-2" />
            AI Website Builder
          </Button>
          <Button
            variant="outline"
            onClick={() => window.open(`/${domainSlug || restaurant?.slug}`, '_blank')}
            disabled={!restaurant?.slug}
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button onClick={handleSaveWebsite} disabled={isSaving}>
            {isSaving ? (
              <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </div>
      </div>

      <Tabs defaultValue="basic" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="design">Design</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="publish">Publish</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Restaurant Information
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="restaurantName">Restaurant Name</Label>
                  <Input
                    id="restaurantName"
                    value={restaurantName}
                    onChange={(e) => setRestaurantName(e.target.value)}
                    placeholder="Enter restaurant name"
                  />
                </div>
                <div>
                  <Label htmlFor="domainSlug">Domain Slug</Label>
                  <div className="flex">
                    <span className="inline-flex items-center px-3 text-sm text-gray-500 bg-gray-50 border border-r-0 border-gray-300 rounded-l-md">
                      menucraft.in/
                    </span>
                    <Input
                      id="domainSlug"
                      value={domainSlug}
                      onChange={(e) => setDomainSlug(e.target.value)}
                      placeholder="your-restaurant"
                      className="rounded-l-none"
                    />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    This will be your public URL
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="bannerImage">Restaurant Banner Image URL</Label>
                  <div className="flex gap-2">
                    <Input
                      id="bannerImage"
                      value={restaurantImageUrl}
                      onChange={(e) => setRestaurantImageUrl(e.target.value)}
                      placeholder="https://example.com/banner.jpg"
                    />
                    {restaurantImageUrl && (
                      <div className="h-10 w-10 rounded overflow-hidden border">
                        <img src={restaurantImageUrl} alt="Preview" className="h-full w-full object-cover" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Main image shown in the mobile app list
                  </p>
                </div>
                <div>
                  <Label htmlFor="cuisineType">Cuisine Type</Label>
                  <Input
                    id="cuisineType"
                    value={cuisineType}
                    onChange={(e) => setCuisineType(e.target.value)}
                    placeholder="e.g. Italian, Chinese, South Indian"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="address">Restaurant Address</Label>
                  <Input
                    id="address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter full address"
                  />
                </div>
                <div>
                  <Label htmlFor="avgCost">Average Cost for Two (₹)</Label>
                  <Input
                    id="avgCost"
                    type="number"
                    value={averageCost}
                    onChange={(e) => setAverageCost(e.target.value)}
                    placeholder="e.g. 500"
                  />
                </div>
              </div>

              <Separator />

              <Button
                onClick={handleUpdateRestaurantName}
                disabled={isSaving || !restaurantName.trim()}
                className="w-full md:w-auto"
              >
                {isSaving ? (
                  <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Save className="h-4 w-4 mr-2" />
                )}
                Update Restaurant Info
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Website Content</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="websiteTitle">Website Title</Label>
                <div className="flex gap-2">
                  <Input
                    id="websiteTitle"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Welcome to [Restaurant Name]"
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleGenerateContent('title')}
                    disabled={isGenerating}
                  >
                    <Zap className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label htmlFor="websiteDescription">Website Description</Label>
                <div className="flex gap-2">
                  <Textarea
                    id="websiteDescription"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your restaurant's atmosphere and cuisine"
                    rows={3}
                  />
                  <Button
                    variant="outline"
                    onClick={() => handleGenerateContent('description')}
                    disabled={isGenerating}
                  >
                    <Zap className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="design" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                Colors & Typography
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="w-16 h-10 rounded cursor-pointer"
                    />
                    <Input
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      placeholder="#2563eb"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="w-16 h-10 rounded cursor-pointer"
                    />
                    <Input
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      placeholder="#64748b"
                    />
                  </div>
                </div>
              </div>

              <div>
                <Label htmlFor="fontFamily">Font Family</Label>
                <select
                  id="fontFamily"
                  value={fontFamily}
                  onChange={(e) => setFontFamily(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-md"
                >
                  <option value="Inter">Inter</option>
                  <option value="Roboto">Roboto</option>
                  <option value="Open Sans">Open Sans</option>
                  <option value="Lato">Lato</option>
                  <option value="Poppins">Poppins</option>
                </select>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Images</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="logoUrl">Logo URL</Label>
                <Input
                  id="logoUrl"
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  placeholder="https://example.com/logo.png"
                />
              </div>

              <div>
                <Label htmlFor="heroImageUrl">Hero Image URL</Label>
                <Input
                  id="heroImageUrl"
                  value={heroImageUrl}
                  onChange={(e) => setHeroImageUrl(e.target.value)}
                  placeholder="https://example.com/hero-image.jpg"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Content Sections</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                Custom content sections will be available in a future update.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="publish" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Publication Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-2">
                <Switch
                  id="isPublished"
                  checked={isPublished}
                  onCheckedChange={setIsPublished}
                />
                <Label htmlFor="isPublished">Publish Website</Label>
              </div>

              <div className="p-4 bg-blue-50 rounded-lg">
                <h3 className="font-medium text-blue-900 mb-2">Website Status</h3>
                <div className="flex items-center gap-2">
                  <Badge variant={isPublished ? "default" : "secondary"}>
                    {isPublished ? "Published" : "Draft"}
                  </Badge>
                  {restaurant?.slug && (
                    <span className="text-sm text-blue-700">
                      Available at: menucraft.in/{restaurant.slug}
                    </span>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default DashboardWebsite;
