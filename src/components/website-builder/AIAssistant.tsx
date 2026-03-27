
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Send, Sparkles, Wand2, Palette, Type, Globe, Zap, Star, Utensils, MapPin } from "lucide-react";
import { useAIWebsiteBuilder } from "@/hooks/useAIWebsiteBuilder";
import { useToast } from "@/hooks/use-toast";

interface AIAssistantProps {
  restaurantId?: string;
  onSectionGenerated: (type: string, data: any) => void;
  onFullWebsiteGenerated: (sections: any[]) => void;
}

export const AIAssistant = ({ restaurantId, onSectionGenerated, onFullWebsiteGenerated }: AIAssistantProps) => {
  const [prompt, setPrompt] = useState("");
  const [isGeneratingFull, setIsGeneratingFull] = useState(false);
  const aiWebsiteBuilder = useAIWebsiteBuilder();
  const { toast } = useToast();

  const quickPrompts = [
    {
      icon: Globe,
      text: "Complete Restaurant Website",
      prompt: "Create a complete restaurant website with all essential sections: Hero, About Us, Menu Preview, Gallery, Reviews, Special Offers, Full Menu List, Opening Hours, Location & Contact, Social Media Links, and Footer. Make it production-ready with modern design, responsive layout, and professional content."
    },
    {
      icon: Utensils,
      text: "Full Menu with Categories",
      prompt: "Create a comprehensive menu section with multiple categories (Appetizers, Main Courses, Desserts, Beverages), detailed descriptions, prices, dietary information, preparation times, and high-quality food images."
    },
    {
      icon: Star,
      text: "Reviews & Testimonials",
      prompt: "Generate authentic customer testimonials with photos, ratings, review dates, platforms (Google, Yelp, TripAdvisor), and overall rating statistics to build trust and credibility."
    },
    {
      icon: MapPin,
      text: "Location & Contact Hub",
      prompt: "Create a comprehensive contact section with complete address, phone numbers, email, detailed opening hours, delivery hours, Google Maps integration, parking information, and public transport details."
    },
    {
      icon: Palette,
      text: "Special Offers & Events",
      prompt: "Design an engaging special offers section with current promotions, discounts, upcoming events, wine tastings, cooking classes, and seasonal specials with attractive visuals."
    },
    {
      icon: Type,
      text: "About Us & Chef Story",
      prompt: "Create a compelling about section with restaurant history, chef background and specialties, restaurant values, mission statement, and professional photos of the chef and restaurant interior."
    }
  ];

  const handleGenerateCompleteWebsite = async () => {
    if (!restaurantId) return;

    setIsGeneratingFull(true);
    try {
      const completeWebsitePrompt = `Create a comprehensive, production-ready restaurant website with ALL essential sections:

1. HERO SECTION - Eye-catching banner with restaurant branding, compelling headline, and clear CTAs
2. ABOUT US - Restaurant story, chef information, values, and professional imagery
3. MENU PREVIEW - Showcase of signature dishes with appetizing photos and prices
4. GALLERY - Photo gallery of food, interior, and ambiance with modern layout
5. REVIEWS & TESTIMONIALS - Customer reviews with photos, ratings, and platforms
6. SPECIAL OFFERS - Current promotions, events, and seasonal specials
7. FULL MENU LIST - Complete menu with categories, detailed descriptions, prices, dietary info
8. OPENING HOURS - Regular hours, special hours, delivery times, and availability
9. LOCATION & CONTACT - Complete address, phone, email, map, parking, transport info
10. SOCIAL MEDIA - Instagram, Facebook, Twitter, YouTube links with follower counts
11. FOOTER - Quick links, contact summary, policies, and copyright information

Make this a complete, modern, production-ready website with:
- Professional design and typography
- Responsive mobile-first layout  
- High-quality imagery and authentic content
- Interactive elements and animations
- SEO-optimized structure and content
- Contemporary color schemes and styling

This should be a website that rivals the best restaurant websites in quality and completeness.`;

      const result = await aiWebsiteBuilder.mutateAsync({
        prompt: completeWebsitePrompt,
        restaurantId,
        currentWebsiteData: null
      });

      if (result?.changes?.custom_sections) {
        onFullWebsiteGenerated(result.changes.custom_sections);
      }

      toast({
        title: "Complete Restaurant Website Generated!",
        description: "Your comprehensive website with all essential sections has been created successfully.",
      });
    } catch (error) {
      console.error('Error generating complete website:', error);
      toast({
        title: "Error",
        description: "Failed to generate complete website. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsGeneratingFull(false);
    }
  };

  const handleGenerateSection = async () => {
    if (!prompt.trim() || !restaurantId) return;

    try {
      const result = await aiWebsiteBuilder.mutateAsync({
        prompt: `Generate a professional, modern section for: ${prompt}. Use contemporary design patterns, engaging copy, and ensure it's production-ready with proper styling and functionality.`,
        restaurantId,
        currentWebsiteData: null
      });

      // Parse the AI response and add the generated section
      if (result?.changes?.custom_sections) {
        result.changes.custom_sections.forEach((section: any) => {
          onSectionGenerated(section.type, section.data);
        });
      } else {
        // Fallback: create a section based on the prompt
        const sectionType = prompt.toLowerCase().includes('menu') ? 'menu_showcase' :
                           prompt.toLowerCase().includes('about') ? 'about_story' :
                           prompt.toLowerCase().includes('testimonial') ? 'testimonials_advanced' :
                           prompt.toLowerCase().includes('contact') ? 'location_contact' :
                           prompt.toLowerCase().includes('hero') ? 'hero_advanced' : 'features_grid';
        
        onSectionGenerated(sectionType, {
          title: 'AI Generated Section',
          description: result?.explanation || 'Generated based on your request'
        });
      }

      setPrompt("");
      toast({
        title: "Success",
        description: "AI generated new professional content for your website!",
      });
    } catch (error) {
      console.error('Error generating section:', error);
    }
  };

  const handleQuickPrompt = (quickPrompt: string) => {
    if (quickPrompt.includes("production-ready website") || quickPrompt.includes("production")) {
      handleGenerateCompleteWebsite();
    } else {
      setPrompt(quickPrompt);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2 text-purple-700">
            <Zap className="h-4 w-4" />
            Complete Restaurant Website Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={handleGenerateCompleteWebsite}
            disabled={isGeneratingFull || !restaurantId}
            className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            size="lg"
          >
            <Globe className="h-4 w-4 mr-2" />
            {isGeneratingFull ? 'Creating Complete Website...' : 'Generate Complete Restaurant Website'}
          </Button>
          
          <div className="text-xs text-gray-600 text-center bg-white/80 p-2 rounded">
            Creates a complete website with Hero, About, Menu, Gallery, Reviews, Offers, Hours, Contact, Social Media & Footer
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            Custom Section Generator
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Describe what you want to add (e.g., 'Create a premium menu section with chef's specials', 'Add customer testimonials with photos and ratings')"
              rows={4}
              className="resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              autoFocus={false}
              spellCheck={false}
            />
          </div>
          
          <Button 
            onClick={handleGenerateSection}
            disabled={!prompt.trim() || aiWebsiteBuilder.isPending || !restaurantId}
            className="w-full"
          >
            <Send className="h-4 w-4 mr-2" />
            {aiWebsiteBuilder.isPending ? 'Generating...' : 'Generate Professional Section'}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Professional Templates</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {quickPrompts.map((quickPrompt, index) => (
            <Button
              key={index}
              variant="outline"
              size="sm"
              className="w-full justify-start text-left h-auto p-3 hover:bg-gray-50 transition-all"
              onClick={() => handleQuickPrompt(quickPrompt.prompt)}
              disabled={quickPrompt.text.includes("Production") && isGeneratingFull}
            >
              <quickPrompt.icon className="h-4 w-4 mr-2 shrink-0 text-purple-600" />
              <div>
                <div className="font-medium text-xs text-gray-900">{quickPrompt.text}</div>
                <div className="text-xs text-gray-500 mt-1 line-clamp-2">{quickPrompt.prompt.substring(0, 100)}...</div>
              </div>
            </Button>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pro Tips</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-gray-600 space-y-2">
            <p>• <strong>Production Website:</strong> Creates a complete modern site with all features</p>
            <p>• <strong>Be specific:</strong> "Premium menu with images and ratings" works better than "menu"</p>
            <p>• <strong>Mention style:</strong> "Modern hero section with gradient background"</p>
            <p>• <strong>Include features:</strong> "Testimonials with customer photos and star ratings"</p>
            <p>• <strong>Ask for interactivity:</strong> "Photo gallery with hover effects"</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
