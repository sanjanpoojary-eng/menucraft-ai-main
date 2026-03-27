import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Trash2, Edit, GripVertical, Layout, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAIWebsiteBuilder } from "@/hooks/useAIWebsiteBuilder";
import { useToast } from "@/hooks/use-toast";

interface VisualEditorProps {
  sections: any[];
  onUpdateSection: (id: string, data: any) => void;
  onDeleteSection: (id: string) => void;
  onSelectElement: (element: any) => void;
  onAddSection: (sectionType: string, sectionData: any) => void;
  restaurantData: any;
  websiteData: any;
  viewMode?: 'desktop' | 'mobile';
}

export const VisualEditor = ({ 
  sections, 
  onUpdateSection, 
  onDeleteSection, 
  onSelectElement,
  onAddSection,
  restaurantData,
  websiteData,
  viewMode = 'desktop'
}: VisualEditorProps) => {
  const [selectedSection, setSelectedSection] = useState<string | null>(null);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);
  const [showPromptField, setShowPromptField] = useState<string | null>(null);
  const [sectionPrompt, setSectionPrompt] = useState("");
  const aiWebsiteBuilder = useAIWebsiteBuilder();
  const { toast } = useToast();

  const handleSectionClick = (section: any) => {
    setSelectedSection(section.id);
    onSelectElement(section);
  };

  const handleDragStart = (e: React.DragEvent, sectionId: string) => {
    setDraggedSection(sectionId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (!draggedSection) return;

    const draggedIndex = sections.findIndex(s => s.id === draggedSection);
    if (draggedIndex === -1) return;

    const newSections = [...sections];
    const [draggedItem] = newSections.splice(draggedIndex, 1);
    newSections.splice(targetIndex, 0, draggedItem);

    setDraggedSection(null);
  };

  const handleGenerateSection = async (afterSectionId?: string) => {
    if (!sectionPrompt.trim() || !restaurantData?.id) return;

    try {
      const result = await aiWebsiteBuilder.mutateAsync({
        prompt: `Generate a professional, modern section for: ${sectionPrompt}. Use contemporary design patterns, engaging copy, and ensure it's production-ready with proper styling and functionality.`,
        restaurantId: restaurantData.id,
        currentWebsiteData: null
      });

      if (result?.changes?.custom_sections) {
        result.changes.custom_sections.forEach((section: any) => {
          onAddSection(section.type, section.data);
        });
      } else {
        // Fallback: create a section based on the prompt
        const sectionType = sectionPrompt.toLowerCase().includes('menu') ? 'menu_showcase' :
                           sectionPrompt.toLowerCase().includes('about') ? 'about_story' :
                           sectionPrompt.toLowerCase().includes('testimonial') ? 'testimonials_advanced' :
                           sectionPrompt.toLowerCase().includes('contact') ? 'location_contact' :
                           sectionPrompt.toLowerCase().includes('hero') ? 'hero_advanced' : 'features_grid';
        
        onAddSection(sectionType, {
          title: 'AI Generated Section',
          description: result?.explanation || 'Generated based on your request'
        });
      }

      setSectionPrompt("");
      setShowPromptField(null);
      toast({
        title: "Success",
        description: "New section generated successfully!",
      });
    } catch (error) {
      console.error('Error generating section:', error);
      toast({
        title: "Error",
        description: "Failed to generate section. Please try again.",
        variant: "destructive",
      });
    }
  };

  const AddSectionButton = ({ afterSectionId, isFirst = false }: { afterSectionId?: string, isFirst?: boolean }) => (
    <div className="relative group py-4">
      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="bg-white border-2 border-dashed border-blue-300 rounded-lg p-4 w-full max-w-md mx-4 shadow-lg">
          {showPromptField === afterSectionId ? (
            <div className="space-y-3">
              <Textarea
                value={sectionPrompt}
                onChange={(e) => setSectionPrompt(e.target.value)}
                placeholder="Describe the section you want to add (e.g., 'Create a gallery section with food photos', 'Add testimonials from customers')"
                rows={3}
                className="text-sm"
                onFocus={(e) => e.target.setSelectionRange(e.target.value.length, e.target.value.length)}
              />
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={() => handleGenerateSection(afterSectionId)}
                  disabled={!sectionPrompt.trim() || aiWebsiteBuilder.isPending}
                  className="flex-1"
                >
                  <Sparkles className="h-3 w-3 mr-1" />
                  {aiWebsiteBuilder.isPending ? 'Generating...' : 'Generate Section'}
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setShowPromptField(null);
                    setSectionPrompt("");
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => setShowPromptField(afterSectionId)}
              className="w-full border-dashed border-blue-300 hover:border-blue-500 hover:bg-blue-50"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add New Section {isFirst ? 'Here' : 'Below'}
            </Button>
          )}
        </div>
      </div>
      <div className="h-px bg-gray-200 opacity-0 group-hover:opacity-100 transition-opacity"></div>
    </div>
  );

  const renderAddressString = (address: any) => {
    if (!address) return 'Address not available';
    
    if (typeof address === 'string') {
      return address;
    }
    
    if (typeof address === 'object') {
      const parts = [];
      if (address.street) parts.push(address.street);
      if (address.city) parts.push(address.city);
      if (address.state) parts.push(address.state);
      if (address.zip) parts.push(address.zip);
      if (address.country) parts.push(address.country);
      
      return parts.length > 0 ? parts.join(', ') : 'Address not available';
    }
    
    return 'Address not available';
  };

  const renderSection = (section: any) => {
    const isSelected = selectedSection === section.id;

    switch (section.type) {
      case 'hero_advanced':
        return (
          <div className="min-h-screen bg-gradient-to-br from-blue-900 to-purple-900 text-white flex items-center justify-center relative">
            <div className="max-w-4xl mx-auto text-center px-6 py-20">
              <h1 className="text-5xl md:text-6xl font-bold mb-6 leading-tight">
                {section.data.title || 'Welcome to Our Restaurant'}
              </h1>
              <h2 className="text-2xl md:text-3xl font-light mb-6 opacity-90">
                {section.data.subtitle || 'Experience exceptional dining'}
              </h2>
              <p className="text-xl mb-8 opacity-80 max-w-2xl mx-auto leading-relaxed">
                {section.data.description || 'Discover amazing flavors and create unforgettable memories with our carefully crafted dishes.'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-300">
                  {section.data.cta_primary || 'View Menu'}
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 text-lg font-semibold rounded-lg">
                  {section.data.cta_secondary || 'Contact Us'}
                </Button>
              </div>
            </div>
          </div>
        );

      case 'features_grid':
        return (
          <div className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'Why Choose Us'}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                {(section.data.features || []).map((feature: any, index: number) => (
                  <div key={index} className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                      <div className="text-2xl">🍽️</div>
                    </div>
                    <h3 className="text-xl font-semibold mb-4 text-gray-900">
                      {feature.title || 'Feature'}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {feature.description || 'Feature description'}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'menu_showcase':
        const categories = Array.isArray(section.data.categories) ? section.data.categories : [];
        const allItems = categories.flatMap((cat: any) => {
          if (cat && Array.isArray(cat.items)) {
            return cat.items;
          }
          return [];
        });
        
        return (
          <div className="py-20 bg-white">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-6 text-gray-900">
                {section.data.title || 'Our Menu'}
              </h2>
              <p className="text-xl text-center text-gray-600 mb-16 max-w-3xl mx-auto">
                {section.data.description || 'Explore our delicious offerings'}
              </p>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {allItems.slice(0, 6).map((item: any, index: number) => {
                  if (!item || typeof item !== 'object') {
                    return null;
                  }

                  return (
                    <div key={index} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2">
                      <div className="h-48 bg-gradient-to-br from-orange-100 to-red-100 flex items-center justify-center">
                        {item.image_url ? (
                          <img 
                            src={item.image_url} 
                            alt={item.name || 'Menu Item'} 
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              if (target.parentElement) {
                                target.parentElement.innerHTML = '<div class="text-4xl">🍽️</div>';
                              }
                            }}
                          />
                        ) : (
                          <div className="text-4xl">🍽️</div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex justify-between items-start mb-3">
                          <h3 className="text-xl font-semibold text-gray-900">
                            {item.name || 'Menu Item'}
                          </h3>
                          <span className="text-xl font-bold text-green-600">
                            ${typeof item.price === 'number' ? item.price.toFixed(2) : '0.00'}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4 leading-relaxed">
                          {item.description || 'Delicious menu item description'}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {allItems.length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <p>No menu items available. Add items to your menu to display them here.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'testimonials_advanced':
        return (
          <div className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'What Our Customers Say'}
              </h2>
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {(section.data.testimonials || []).map((testimonial: any, index: number) => (
                  <div key={index} className="bg-white p-8 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
                    <div className="mb-6">
                      <div className="flex text-yellow-400 mb-4">
                        {[...Array(testimonial.rating || 5)].map((_, i) => (
                          <span key={i} className="text-xl">★</span>
                        ))}
                      </div>
                      <p className="text-gray-700 italic text-lg leading-relaxed">
                        "{testimonial.text || 'Great experience!'}"
                      </p>
                    </div>
                    <div className="flex items-center">
                      <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mr-4">
                        {testimonial.image ? (
                          <img 
                            src={testimonial.image} 
                            alt={testimonial.author || 'Customer'} 
                            className="w-full h-full object-cover rounded-full"
                            onError={(e) => {
                              const target = e.target as HTMLImageElement;
                              target.style.display = 'none';
                              if (target.parentElement) {
                                target.parentElement.innerHTML = '<div class="text-xl">👤</div>';
                              }
                            }}
                          />
                        ) : (
                          <div className="text-xl">👤</div>
                        )}
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {testimonial.author || 'Customer'}
                        </h4>
                        <p className="text-gray-600 text-sm">
                          {testimonial.role || 'Verified Customer'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        );

      case 'about_story':
        return (
          <div className="py-20 bg-white">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <h2 className="text-4xl font-bold mb-8 text-gray-900">
                {section.data.title || 'Our Story'}
              </h2>
              <p className="text-xl text-gray-700 leading-relaxed mb-12">
                {section.data.story || 'Our restaurant story goes here...'}
              </p>
              {section.data.chef_info && (
                <div className="bg-gray-50 p-8 rounded-xl">
                  <h3 className="text-2xl font-semibold mb-4 text-gray-900">
                    Meet Our Chef: {section.data.chef_info.name || 'Our Chef'}
                  </h3>
                  <p className="text-gray-700 leading-relaxed">
                    {section.data.chef_info.bio || 'Chef biography goes here...'}
                  </p>
                </div>
              )}
            </div>
          </div>
        );

      case 'location_contact':
        return (
          <div className="py-20 bg-gray-50">
            <div className="max-w-7xl mx-auto px-6">
              <h2 className="text-4xl font-bold text-center mb-16 text-gray-900">
                {section.data.title || 'Visit Us'}
              </h2>
              <div className="grid md:grid-cols-2 gap-12">
                <div className="bg-white p-8 rounded-xl shadow-lg">
                  <h3 className="text-2xl font-semibold mb-6 text-gray-900">Contact Information</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Address</h4>
                      <p className="text-gray-700">{renderAddressString(section.data.address)}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Phone</h4>
                      <p className="text-gray-700">{section.data.phone || '(555) 123-4567'}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Email</h4>
                      <p className="text-gray-700">{section.data.email || 'info@restaurant.com'}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900 mb-2">Hours</h4>
                      <div className="text-gray-700">
                        {section.data.hours && typeof section.data.hours === 'object' ? (
                          Object.entries(section.data.hours).map(([day, hours]) => (
                            <div key={day} className="flex justify-between">
                              <span className="capitalize">{day}:</span>
                              <span>{String(hours)}</span>
                            </div>
                          ))
                        ) : (
                          <p>Mon-Sun: 11AM - 10PM</p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="bg-gray-200 rounded-xl overflow-hidden">
                  <div className="h-96 flex items-center justify-center text-gray-500">
                    <div className="text-center">
                      <div className="text-4xl mb-4">🗺️</div>
                      <p>Map Integration</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'cta_section':
        return (
          <div className="py-20 bg-gradient-to-br from-blue-900 to-purple-900 text-white text-center">
            <div className="max-w-4xl mx-auto px-6">
              <h2 className="text-4xl font-bold mb-6">
                {section.data.title || 'Ready to Dine?'}
              </h2>
              <p className="text-xl mb-8 opacity-90">
                {section.data.description || 'Experience exceptional dining with us today!'}
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 text-lg font-semibold rounded-lg">
                  {section.data.primary_cta || 'Make Reservation'}
                </Button>
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-blue-900 px-8 py-4 text-lg font-semibold rounded-lg">
                  {section.data.secondary_cta || 'Order Online'}
                </Button>
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="py-16 bg-gray-100">
            <div className="max-w-4xl mx-auto text-center px-6">
              <h2 className="text-3xl font-bold mb-4 text-gray-900">
                {section.data.title || 'Custom Section'}
              </h2>
              <p className="text-gray-600">
                {section.data.description || 'Custom content section'}
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="h-full bg-white overflow-y-auto">
      {/* Modern Navigation */}
      <nav className={cn(
        "fixed top-0 w-full bg-white/95 backdrop-blur-md border-b border-gray-200 z-50",
        viewMode === 'mobile' && "relative"
      )}>
        <div className={cn(
          "max-w-7xl mx-auto px-6 py-4",
          viewMode === 'mobile' && "max-w-none px-4 py-3"
        )}>
          <div className="flex justify-between items-center">
            <div className={cn(
              "text-2xl font-bold text-gray-900",
              viewMode === 'mobile' && "text-xl"
            )}>
              {restaurantData?.name || 'Restaurant Name'}
            </div>
            <div className={cn(
              "hidden md:flex space-x-8",
              viewMode === 'mobile' && "hidden"
            )}>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Home</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Menu</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">About</a>
              <a href="#" className="text-gray-700 hover:text-blue-600 font-medium transition-colors">Contact</a>
            </div>
            {viewMode === 'mobile' && (
              <div className="text-gray-700">☰</div>
            )}
          </div>
        </div>
      </nav>

      {/* Add top padding to account for fixed nav */}
      <div className={cn(
        "pt-20",
        viewMode === 'mobile' && "pt-0"
      )}>
        {/* Add Section Button at the top */}
        <AddSectionButton afterSectionId="top" isFirst={true} />

        {/* Editable Sections */}
        {sections.length === 0 ? (
          <div className="h-96 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <Layout className="h-16 w-16 mx-auto mb-4 text-gray-300" />
              <h3 className="text-xl font-medium mb-2">Start Building Your Website</h3>
              <p>Use the AI assistant to generate a complete website or add components from the sidebar</p>
            </div>
          </div>
        ) : (
          sections.map((section, index) => (
            <div key={section.id}>
              <div
                className={cn(
                  "relative group transition-all duration-200",
                  selectedSection === section.id && "ring-2 ring-blue-500 ring-inset"
                )}
                onClick={() => handleSectionClick(section)}
                draggable
                onDragStart={(e) => handleDragStart(e, section.id)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
              >
                {/* Section Controls */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      className="h-8 w-8 p-0 bg-white shadow-lg hover:bg-gray-50"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSectionClick(section);
                      }}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      className="h-8 w-8 p-0 shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDeleteSection(section.id);
                      }}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Drag Handle */}
                <div className="absolute left-4 top-1/2 transform -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-move z-10">
                  <div className="bg-white shadow-lg rounded p-1">
                    <GripVertical className="h-5 w-5 text-gray-400" />
                  </div>
                </div>

                {/* Section Content */}
                {renderSection(section)}
              </div>

              {/* Add Section Button after each section */}
              <AddSectionButton afterSectionId={section.id} />
            </div>
          ))
        )}
      </div>

      {/* Modern Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className={cn(
          "max-w-7xl mx-auto px-6 text-center",
          viewMode === 'mobile' && "max-w-none px-4"
        )}>
          <h3 className="text-2xl font-bold mb-4">{restaurantData?.name || 'Restaurant Name'}</h3>
          <p className="text-gray-400 mb-6">Experience exceptional dining with us</p>
          <p className="text-gray-500">&copy; 2024 {restaurantData?.name || 'Restaurant Name'}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
