import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Send, 
  ArrowLeft, 
  Eye,
  Save,
  Sparkles,
  Plus,
  Settings,
  Palette,
  Type,
  Image as ImageIcon,
  Layout,
  Monitor,
  Smartphone
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useRestaurants } from "@/hooks/useRestaurants";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useAIWebsiteBuilder, useGenerateWebsiteCode } from "@/hooks/useAIWebsiteBuilder";
import { useRestaurantWebsite } from "@/hooks/useRestaurantWebsite";
import { ResizablePanelGroup, ResizablePanel, ResizableHandle } from "@/components/ui/resizable";
import { VisualEditor } from "@/components/website-builder/VisualEditor";
import { ComponentLibrary } from "@/components/website-builder/ComponentLibrary";
import { PropertyPanel } from "@/components/website-builder/PropertyPanel";
import { AIAssistant } from "@/components/website-builder/AIAssistant";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

const DashboardWebsiteEdit = () => {
  const navigate = useNavigate();
  const { data: restaurants } = useRestaurants();
  const restaurant = restaurants?.[0];
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const generateWebsiteCode = useGenerateWebsiteCode();
  const { data: websiteData, refetch: refetchWebsiteData } = useRestaurantWebsite(restaurant?.id);
  
  const [activePanel, setActivePanel] = useState<'components' | 'ai' | 'properties'>('ai');
  const [selectedElement, setSelectedElement] = useState<any>(null);
  const [websiteSections, setWebsiteSections] = useState<any[]>([]);
  const [previewHtml, setPreviewHtml] = useState("");
  const [viewMode, setViewMode] = useState<'desktop' | 'mobile'>('desktop');

  useEffect(() => {
    if (websiteData?.custom_sections && Array.isArray(websiteData.custom_sections)) {
      setWebsiteSections(websiteData.custom_sections);
    }
  }, [websiteData]);

  useEffect(() => {
    if (restaurant?.id) {
      generatePreview();
    }
  }, [restaurant?.id, websiteSections]);

  const generatePreview = async () => {
    if (!restaurant?.id) return;
    
    try {
      const result = await generateWebsiteCode.mutateAsync({
        changes: "generate preview",
        restaurantId: restaurant.id
      });
      
      if (result?.code) {
        setPreviewHtml(result.code);
      }
    } catch (error) {
      console.error('Error generating preview:', error);
    }
  };

  const handleAddSection = (sectionType: string, sectionData: any) => {
    const newSection = {
      id: Date.now().toString(),
      type: sectionType,
      data: sectionData
    };
    setWebsiteSections(prev => [...prev, newSection]);
  };

  const handleFullWebsiteGenerated = (sections: any[]) => {
    const sectionsWithIds = sections.map((section, index) => ({
      ...section,
      id: `${section.type}-${Date.now()}-${index}`
    }));
    setWebsiteSections(sectionsWithIds);
    
    toast({
      title: "Website Generated!",
      description: "Your complete website has been generated. You can now edit any section by clicking on it.",
    });
  };

  const handleUpdateSection = (sectionId: string, newData: any) => {
    setWebsiteSections(prev => 
      prev.map(section => 
        section.id === sectionId ? { ...section, data: newData } : section
      )
    );
  };

  const handleDeleteSection = (sectionId: string) => {
    setWebsiteSections(prev => prev.filter(section => section.id !== sectionId));
    if (selectedElement?.id === sectionId) {
      setSelectedElement(null);
    }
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
          <p className="text-gray-600">Please log in to use the visual website builder.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="border-b bg-white px-6 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => navigate('/dashboard/website')}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Website Settings
            </Button>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">Visual Website Builder</h1>
              <p className="text-sm text-gray-600">
                Building website for {restaurant?.name || 'Your Restaurant'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <ToggleGroup type="single" value={viewMode} onValueChange={(value) => value && setViewMode(value as 'desktop' | 'mobile')}>
              <ToggleGroupItem value="desktop" aria-label="Desktop View">
                <Monitor className="h-4 w-4" />
              </ToggleGroupItem>
              <ToggleGroupItem value="mobile" aria-label="Mobile View">
                <Smartphone className="h-4 w-4" />
              </ToggleGroupItem>
            </ToggleGroup>
            
            <Badge variant="secondary" className="bg-gradient-to-r from-purple-500 to-blue-500 text-white">
              <Sparkles className="h-3 w-3 mr-1" />
              AI Powered
            </Badge>
            <Button 
              size="sm"
              onClick={() => window.open(`/${restaurant?.slug}`, '_blank')}
              disabled={!restaurant?.slug}
            >
              <Save className="h-4 w-4 mr-2" />
              View Live Site
            </Button>
          </div>
        </div>
      </div>

      {/* Main Editor */}
      <div className="flex-1">
        <ResizablePanelGroup direction="horizontal" className="h-full">
          {/* Left Sidebar */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full flex flex-col bg-gray-50">
              {/* Sidebar Header */}
              <div className="p-4 border-b bg-white">
                <div className="flex gap-2">
                  <Button
                    variant={activePanel === 'ai' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setActivePanel('ai')}
                    className="flex-1"
                  >
                    <Sparkles className="h-4 w-4 mr-1" />
                    AI
                  </Button>
                  <Button
                    variant={activePanel === 'components' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setActivePanel('components')}
                    className="flex-1"
                  >
                    <Layout className="h-4 w-4 mr-1" />
                    Components
                  </Button>
                </div>
              </div>

              {/* Sidebar Content */}
              <div className="flex-1 overflow-y-auto">
                {activePanel === 'ai' && (
                  <AIAssistant 
                    restaurantId={restaurant?.id}
                    onSectionGenerated={handleAddSection}
                    onFullWebsiteGenerated={handleFullWebsiteGenerated}
                  />
                )}
                {activePanel === 'components' && (
                  <ComponentLibrary onAddSection={handleAddSection} />
                )}
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Main Editor Area */}
          <ResizablePanel defaultSize={50} minSize={30}>
            <div className={`h-full ${viewMode === 'mobile' ? 'flex justify-center bg-gray-100' : ''}`}>
              <div className={viewMode === 'mobile' ? 'w-[375px] h-full bg-white shadow-lg' : 'w-full h-full'}>
                <VisualEditor
                  sections={websiteSections}
                  onUpdateSection={handleUpdateSection}
                  onDeleteSection={handleDeleteSection}
                  onSelectElement={setSelectedElement}
                  onAddSection={handleAddSection}
                  restaurantData={restaurant}
                  websiteData={websiteData}
                  viewMode={viewMode}
                />
              </div>
            </div>
          </ResizablePanel>

          <ResizableHandle />

          {/* Right Panel - Properties Only */}
          <ResizablePanel defaultSize={30} minSize={25} maxSize={40}>
            <div className="h-full flex flex-col">
              {/* Panel Header */}
              <div className="p-4 border-b bg-white">
                <div className="flex items-center gap-2">
                  <Settings className="h-4 w-4" />
                  <span className="font-medium">Properties</span>
                </div>
              </div>

              {/* Panel Content */}
              <div className="flex-1">
                {selectedElement ? (
                  <PropertyPanel
                    element={selectedElement}
                    onUpdate={(updatedElement) => {
                      handleUpdateSection(selectedElement.id, updatedElement.data);
                      setSelectedElement(updatedElement);
                    }}
                    allSections={websiteSections}
                  />
                ) : (
                  <div className="h-full p-4 flex items-center justify-center">
                    <div className="text-center">
                      <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-700 mb-2">Select a Section</h3>
                      <p className="text-gray-500 text-sm max-w-md">
                        Click on any section in the editor to view and edit its properties.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </ResizablePanel>
        </ResizablePanelGroup>
      </div>
    </div>
  );
};

export default DashboardWebsiteEdit;
