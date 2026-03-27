import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Palette, Type, Image as ImageIcon, Settings } from "lucide-react";
import { Switch } from "@/components/ui/switch";

interface PropertyPanelProps {
  element: any;
  onUpdate: (updatedElement: any) => void;
  allSections?: any[];
}

export const PropertyPanel = ({ element, onUpdate, allSections = [] }: PropertyPanelProps) => {
  const [localData, setLocalData] = useState(element.data);
  const [activeTab, setActiveTab] = useState<'content' | 'design' | 'layout'>('content');

  const handleInputChange = (field: string, value: any) => {
    const newData = { ...localData, [field]: value };
    setLocalData(newData);
    onUpdate({ ...element, data: newData });
  };

  const handleArrayItemChange = (arrayField: string, index: number, itemField: string, value: any) => {
    const newArray = [...(localData[arrayField] || [])];
    newArray[index] = { ...newArray[index], [itemField]: value };
    handleInputChange(arrayField, newArray);
  };

  const addArrayItem = (arrayField: string, defaultItem: any) => {
    const newArray = [...(localData[arrayField] || []), defaultItem];
    handleInputChange(arrayField, newArray);
  };

  const removeArrayItem = (arrayField: string, index: number) => {
    const newArray = (localData[arrayField] || []).filter((_: any, i: number) => i !== index);
    handleInputChange(arrayField, newArray);
  };

  const renderContentTab = () => (
    <div className="space-y-4">
      {/* Basic Properties */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Basic Content</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="title" className="text-xs">Title</Label>
            <Input
              id="title"
              value={localData.title || ''}
              onChange={(e) => handleInputChange('title', e.target.value)}
              className="mt-1"
            />
          </div>
          
          {(element.type === 'about_us' || element.type === 'contact_info' || element.type === 'menu_highlights' || element.type === 'hero_advanced' || element.type === 'about_story') && (
            <div>
              <Label htmlFor="description" className="text-xs">Description</Label>
              <Textarea
                id="description"
                value={localData.description || ''}
                onChange={(e) => handleInputChange('description', e.target.value)}
                className="mt-1"
                rows={3}
              />
            </div>
          )}

          {element.type === 'hero_advanced' && (
            <>
              <div>
                <Label htmlFor="subtitle" className="text-xs">Subtitle</Label>
                <Input
                  id="subtitle"
                  value={localData.subtitle || ''}
                  onChange={(e) => handleInputChange('subtitle', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cta_primary" className="text-xs">Primary Button Text</Label>
                <Input
                  id="cta_primary"
                  value={localData.cta_primary || ''}
                  onChange={(e) => handleInputChange('cta_primary', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="cta_secondary" className="text-xs">Secondary Button Text</Label>
                <Input
                  id="cta_secondary"
                  value={localData.cta_secondary || ''}
                  onChange={(e) => handleInputChange('cta_secondary', e.target.value)}
                  className="mt-1"
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Dynamic Content Based on Section Type */}
      {element.type === 'menu_showcase' && renderMenuItems()}
      {element.type === 'testimonials_advanced' && renderTestimonials()}
      {element.type === 'contact_info' && renderContactFields()}
      {element.type === 'features_grid' && renderFeatures()}
      {element.type === 'location_contact' && renderLocationFields()}
      {element.type === 'cta_section' && renderCTAFields()}
    </div>
  );

  const renderDesignTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Colors & Styling
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="background_color" className="text-xs">Background Color</Label>
            <Input
              id="background_color"
              type="color"
              value={localData.background_color || '#ffffff'}
              onChange={(e) => handleInputChange('background_color', e.target.value)}
              className="mt-1 h-10"
            />
          </div>
          <div>
            <Label htmlFor="text_color" className="text-xs">Text Color</Label>
            <Input
              id="text_color"
              type="color"
              value={localData.text_color || '#000000'}
              onChange={(e) => handleInputChange('text_color', e.target.value)}
              className="mt-1 h-10"
            />
          </div>
          <div>
            <Label htmlFor="background_image" className="text-xs">Background Image URL</Label>
            <Input
              id="background_image"
              value={localData.background_image || ''}
              onChange={(e) => handleInputChange('background_image', e.target.value)}
              className="mt-1"
              placeholder="Enter image URL"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Type className="h-4 w-4" />
            Typography
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="font_size" className="text-xs">Font Size</Label>
            <Input
              id="font_size"
              value={localData.font_size || 'default'}
              onChange={(e) => handleInputChange('font_size', e.target.value)}
              className="mt-1"
              placeholder="e.g., text-lg, text-xl"
            />
          </div>
          <div>
            <Label htmlFor="font_weight" className="text-xs">Font Weight</Label>
            <Input
              id="font_weight"
              value={localData.font_weight || 'normal'}
              onChange={(e) => handleInputChange('font_weight', e.target.value)}
              className="mt-1"
              placeholder="e.g., normal, bold, semibold"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderLayoutTab = () => (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Settings className="h-4 w-4" />
            Layout Settings
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="padding" className="text-xs">Padding</Label>
            <Input
              id="padding"
              value={localData.padding || 'py-20'}
              onChange={(e) => handleInputChange('padding', e.target.value)}
              className="mt-1"
              placeholder="e.g., py-20, py-12"
            />
          </div>
          <div>
            <Label htmlFor="margin" className="text-xs">Margin</Label>
            <Input
              id="margin"
              value={localData.margin || ''}
              onChange={(e) => handleInputChange('margin', e.target.value)}
              className="mt-1"
              placeholder="e.g., mb-8, mt-4"
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="full_width"
              checked={localData.full_width || false}
              onCheckedChange={(checked) => handleInputChange('full_width', checked)}
            />
            <Label htmlFor="full_width" className="text-xs">Full Width</Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="center_content"
              checked={localData.center_content !== false}
              onCheckedChange={(checked) => handleInputChange('center_content', checked)}
            />
            <Label htmlFor="center_content" className="text-xs">Center Content</Label>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderMenuItems = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex justify-between items-center">
          Menu Items
          <Button
            size="sm"
            onClick={() => addArrayItem('menu_items', { name: '', price: '', description: '' })}
            className="h-6 w-6 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(localData.menu_items || []).map((item: any, index: number) => (
          <div key={index} className="border rounded p-3 space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-medium">Item {index + 1}</Label>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeArrayItem('menu_items', index)}
                className="h-6 w-6 p-0"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            <Input
              placeholder="Name"
              value={item.name || ''}
              onChange={(e) => handleArrayItemChange('menu_items', index, 'name', e.target.value)}
            />
            <Input
              placeholder="Price"
              value={item.price || ''}
              onChange={(e) => handleArrayItemChange('menu_items', index, 'price', e.target.value)}
            />
            <Textarea
              placeholder="Description"
              value={item.description || ''}
              onChange={(e) => handleArrayItemChange('menu_items', index, 'description', e.target.value)}
              rows={2}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const renderTestimonials = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex justify-between items-center">
          Testimonials
          <Button
            size="sm"
            onClick={() => addArrayItem('testimonials', { text: '', author: '' })}
            className="h-6 w-6 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(localData.testimonials || []).map((testimonial: any, index: number) => (
          <div key={index} className="border rounded p-3 space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-medium">Testimonial {index + 1}</Label>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeArrayItem('testimonials', index)}
                className="h-6 w-6 p-0"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            <Textarea
              placeholder="Testimonial text"
              value={testimonial.text || ''}
              onChange={(e) => handleArrayItemChange('testimonials', index, 'text', e.target.value)}
              rows={3}
            />
            <Input
              placeholder="Author name"
              value={testimonial.author || ''}
              onChange={(e) => handleArrayItemChange('testimonials', index, 'author', e.target.value)}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const renderContactFields = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Contact Information</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="address" className="text-xs">Address</Label>
          <Input
            id="address"
            value={localData.address || ''}
            onChange={(e) => handleInputChange('address', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="phone" className="text-xs">Phone</Label>
          <Input
            id="phone"
            value={localData.phone || ''}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="hours" className="text-xs">Hours</Label>
          <Textarea
            id="hours"
            value={localData.hours || ''}
            onChange={(e) => handleInputChange('hours', e.target.value)}
            className="mt-1"
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );

  const renderFeatures = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm flex justify-between items-center">
          Features
          <Button
            size="sm"
            onClick={() => addArrayItem('features', { title: '', description: '', icon: '🍽️' })}
            className="h-6 w-6 p-0"
          >
            <Plus className="h-3 w-3" />
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {(localData.features || []).map((feature: any, index: number) => (
          <div key={index} className="border rounded p-3 space-y-2">
            <div className="flex justify-between items-center">
              <Label className="text-xs font-medium">Feature {index + 1}</Label>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => removeArrayItem('features', index)}
                className="h-6 w-6 p-0"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
            <Input
              placeholder="Feature Title"
              value={feature.title || ''}
              onChange={(e) => handleArrayItemChange('features', index, 'title', e.target.value)}
            />
            <Textarea
              placeholder="Feature Description"
              value={feature.description || ''}
              onChange={(e) => handleArrayItemChange('features', index, 'description', e.target.value)}
              rows={2}
            />
            <Input
              placeholder="Icon (emoji or URL)"
              value={feature.icon || ''}
              onChange={(e) => handleArrayItemChange('features', index, 'icon', e.target.value)}
            />
          </div>
        ))}
      </CardContent>
    </Card>
  );

  const renderLocationFields = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Location & Contact</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="address" className="text-xs">Address</Label>
          <Input
            id="address"
            value={localData.address || ''}
            onChange={(e) => handleInputChange('address', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="phone" className="text-xs">Phone</Label>
          <Input
            id="phone"
            value={localData.phone || ''}
            onChange={(e) => handleInputChange('phone', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="email" className="text-xs">Email</Label>
          <Input
            id="email"
            value={localData.email || ''}
            onChange={(e) => handleInputChange('email', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="hours" className="text-xs">Operating Hours</Label>
          <Textarea
            id="hours"
            value={localData.hours || ''}
            onChange={(e) => handleInputChange('hours', e.target.value)}
            className="mt-1"
            rows={3}
          />
        </div>
      </CardContent>
    </Card>
  );

  const renderCTAFields = () => (
    <Card>
      <CardHeader>
        <CardTitle className="text-sm">Call to Action</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="primary_cta" className="text-xs">Primary Button Text</Label>
          <Input
            id="primary_cta"
            value={localData.primary_cta || ''}
            onChange={(e) => handleInputChange('primary_cta', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="secondary_cta" className="text-xs">Secondary Button Text</Label>
          <Input
            id="secondary_cta"
            value={localData.secondary_cta || ''}
            onChange={(e) => handleInputChange('secondary_cta', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="primary_link" className="text-xs">Primary Button Link</Label>
          <Input
            id="primary_link"
            value={localData.primary_link || ''}
            onChange={(e) => handleInputChange('primary_link', e.target.value)}
            className="mt-1"
          />
        </div>
        <div>
          <Label htmlFor="secondary_link" className="text-xs">Secondary Button Link</Label>
          <Input
            id="secondary_link"
            value={localData.secondary_link || ''}
            onChange={(e) => handleInputChange('secondary_link', e.target.value)}
            className="mt-1"
          />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="p-4 space-y-4 h-full overflow-y-auto">
      <div className="text-sm font-medium text-gray-700 mb-4">
        Editing: {element.type.replace('_', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
      </div>
      
      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
        <Button
          size="sm"
          variant={activeTab === 'content' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('content')}
          className="flex-1 text-xs"
        >
          Content
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'design' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('design')}
          className="flex-1 text-xs"
        >
          Design
        </Button>
        <Button
          size="sm"
          variant={activeTab === 'layout' ? 'default' : 'ghost'}
          onClick={() => setActiveTab('layout')}
          className="flex-1 text-xs"
        >
          Layout
        </Button>
      </div>

      {/* Tab Content */}
      {activeTab === 'content' && renderContentTab()}
      {activeTab === 'design' && renderDesignTab()}
      {activeTab === 'layout' && renderLayoutTab()}
    </div>
  );
};
