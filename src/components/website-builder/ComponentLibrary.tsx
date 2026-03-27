
import { Button } from "@/components/ui/button";
import { 
  Type, 
  Image as ImageIcon, 
  Layout, 
  Star, 
  Phone, 
  ShoppingCart,
  Users,
  Calendar,
  MapPin
} from "lucide-react";

interface ComponentLibraryProps {
  onAddSection: (type: string, data: any) => void;
}

export const ComponentLibrary = ({ onAddSection }: ComponentLibraryProps) => {
  const components = [
    {
      id: 'hero',
      name: 'Hero Section',
      icon: Layout,
      description: 'Eye-catching header with title and CTA',
      defaultData: {
        title: 'Welcome to Our Restaurant',
        subtitle: 'Experience amazing cuisine and hospitality',
        buttonText: 'View Menu',
        buttonLink: '/menu',
        backgroundImage: ''
      }
    },
    {
      id: 'about_us',
      name: 'About Us',
      icon: Type,
      description: 'Tell your restaurant story',
      defaultData: {
        title: 'About Us',
        description: 'We are passionate about serving delicious food with exceptional service in a warm and welcoming atmosphere.'
      }
    },
    {
      id: 'menu_highlights',
      name: 'Menu Highlights',
      icon: ShoppingCart,
      description: 'Showcase your best dishes',
      defaultData: {
        title: 'Our Specialties',
        description: 'Try our chef\'s recommended dishes',
        menu_items: [
          {
            name: 'Signature Dish',
            price: '24.99',
            description: 'Our most popular item, made with fresh ingredients'
          }
        ]
      }
    },
    {
      id: 'testimonials',
      name: 'Customer Reviews',
      icon: Star,
      description: 'Display customer feedback',
      defaultData: {
        title: 'What Our Customers Say',
        testimonials: [
          {
            text: 'Amazing food and excellent service!',
            author: 'John D.'
          }
        ]
      }
    },
    {
      id: 'contact_info',
      name: 'Contact Info',
      icon: Phone,
      description: 'Address, phone, and hours',
      defaultData: {
        title: 'Visit Us',
        address: '123 Main Street, City, State',
        phone: '(555) 123-4567',
        hours: 'Mon-Sun: 11:00 AM - 10:00 PM',
        description: 'Come visit us for an unforgettable dining experience'
      }
    },
    {
      id: 'gallery',
      name: 'Photo Gallery',
      icon: ImageIcon,
      description: 'Showcase restaurant photos',
      defaultData: {
        title: 'Gallery',
        images: [
          { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400', alt: 'Restaurant interior' }
        ]
      }
    },
    {
      id: 'team',
      name: 'Our Team',
      icon: Users,
      description: 'Meet your staff',
      defaultData: {
        title: 'Meet Our Team',
        team_members: [
          {
            name: 'Chef John',
            role: 'Head Chef',
            bio: 'Passionate about creating memorable dining experiences'
          }
        ]
      }
    },
    {
      id: 'events',
      name: 'Events & Offers',
      icon: Calendar,
      description: 'Special events and promotions',
      defaultData: {
        title: 'Special Events',
        description: 'Join us for special events and promotions',
        events: [
          {
            name: 'Wine Tasting Night',
            date: 'Every Friday',
            description: 'Experience our curated wine selection'
          }
        ]
      }
    },
    {
      id: 'location',
      name: 'Location Map',
      icon: MapPin,
      description: 'Interactive map and directions',
      defaultData: {
        title: 'Find Us',
        address: '123 Main Street, City, State',
        mapUrl: 'https://maps.google.com/embed?pb=!1m18!1m12!1m3!1d3022.2412648750455!2d-73.98656368459375!3d40.74844097932847!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c259a9b3117469%3A0xd134e199a405a163!2sEmpire%20State%20Building!5e0!3m2!1sen!2sus!4v1629825711492!5m2!1sen!2sus'
      }
    }
  ];

  return (
    <div className="p-4 space-y-3">
      <h3 className="font-semibold text-gray-800 mb-4">Add Components</h3>
      {components.map((component) => (
        <div
          key={component.id}
          className="border rounded-lg p-3 hover:bg-gray-50 cursor-pointer transition-colors"
          onClick={() => onAddSection(component.id, component.defaultData)}
        >
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-md">
              <component.icon className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-medium text-sm text-gray-900">{component.name}</h4>
              <p className="text-xs text-gray-600 mt-1">{component.description}</p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
