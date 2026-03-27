
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { Star, Clock, MapPin, ArrowRight, Search, Utensils, ShoppingCart, Shield, Zap, Users, Truck, Phone, Check, CreditCard, BarChart3, Settings, Tablet, Wifi, Sparkles, Award, TrendingUp, Globe, QrCode, Smartphone, PieChart, Store } from "lucide-react";
import { SEO } from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";
import { PublicNavbar } from "@/components/PublicNavbar";
import { Footer } from "@/components/Footer";

type Restaurant = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
};

type MenuItem = {
  id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
};

const mockRating = () => (Math.random() * 2 + 3).toFixed(1);
const mockDeliveryTime = () => `${Math.floor(Math.random() * 20) + 20}-${Math.floor(Math.random() * 20) + 40} mins`;

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [location, setLocation] = useState("Enter your location");
  const { user, userType, loading: authLoading } = useAuth();

  // Debug logging
  console.log('Auth State:', { user: !!user, userType, authLoading });

  const { data: restaurants, isLoading: restaurantLoading } = useQuery({
    queryKey: ['restaurants'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('restaurants')
        .select('*')
        .eq('is_visible', true)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as Restaurant[];
    }
  });

  const { data: menuItems, isLoading: menuLoading } = useQuery({
    queryKey: ['menuItems'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .limit(8);

      if (error) throw error;
      return data as MenuItem[];
    }
  });

  const foodCategories = [
    { name: "Biryani", image: "https://images.unsplash.com/photo-1563379091339-03246963d4d6?w=200&h=200&fit=crop" },
    { name: "Pizza", image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=200&h=200&fit=crop" },
    { name: "Burger", image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop" },
    { name: "Chinese", image: "https://images.unsplash.com/photo-1582878826629-29b7ad1cdc43?w=200&h=200&fit=crop" },
    { name: "South Indian", image: "https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=200&h=200&fit=crop" },
    { name: "Desserts", image: "https://images.unsplash.com/photo-1551024506-0bccd828d307?w=200&h=200&fit=crop" },
    { name: "North Indian", image: "https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200&h=200&fit=crop" },
    { name: "Thai", image: "https://images.unsplash.com/photo-1559847844-d7b7c1b9e9d2?w=200&h=200&fit=crop" }
  ];

  const offers = [
    { title: "50% OFF", subtitle: "On first order", code: "FIRST50", color: "bg-red-500" },
    { title: "Free Delivery", subtitle: "On orders above ₹299", code: "FREEDEL", color: "bg-green-500" },
    { title: "Buy 1 Get 1", subtitle: "On selected items", code: "BOGO", color: "bg-blue-500" },
    { title: "Weekend Special", subtitle: "25% OFF on weekends", code: "WEEKEND25", color: "bg-purple-500" }
  ];

  const services = [
    {
      icon: QrCode,
      title: "QR Code Menus",
      description: "Contactless digital menus that customers can access instantly"
    },
    {
      icon: Tablet,
      title: "POS System",
      description: "Complete point-of-sale solution for restaurants"
    },
    {
      icon: BarChart3,
      title: "Analytics Dashboard",
      description: "Detailed insights and reports to grow your business"
    },
    {
      icon: Smartphone,
      title: "Mobile Ordering",
      description: "Enable customers to order directly from their phones"
    },
    {
      icon: Store,
      title: "Website Builder",
      description: "Professional restaurant websites with online ordering"
    },
    {
      icon: CreditCard,
      title: "Payment Processing",
      description: "Secure payment gateway with multiple options"
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: "₹999",
      period: "/month",
      description: "Perfect for small restaurants",
      features: [
        "QR Code Digital Menu",
        "Basic POS System",
        "Up to 50 menu items",
        "Order management",
        "Basic analytics",
        "Email support"
      ],
      popular: false
    },
    {
      name: "Professional",
      price: "₹2,499",
      period: "/month",
      description: "Best for growing businesses",
      features: [
        "Everything in Starter",
        "Advanced POS features",
        "Unlimited menu items",
        "Online ordering website",
        "Advanced analytics",
        "Inventory management",
        "Priority support",
        "Multi-location support"
      ],
      popular: true
    },
    {
      name: "Enterprise",
      price: "₹4,999",
      period: "/month",
      description: "For large restaurant chains",
      features: [
        "Everything in Professional",
        "Custom integrations",
        "Dedicated account manager",
        "White-label solution",
        "API access",
        "Custom reporting",
        "24/7 phone support",
        "Training sessions"
      ],
      popular: false
    }
  ];

  const topClients = [
    { name: "Domino's", logo: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=100&h=100&fit=crop" },
    { name: "Pizza Hut", logo: "https://images.unsplash.com/photo-1565299624946-b28f40a0ca4b?w=100&h=100&fit=crop" },
    { name: "KFC", logo: "https://images.unsplash.com/photo-1606755962773-d324e608d3f3?w=100&h=100&fit=crop" },
    { name: "Subway", logo: "https://images.unsplash.com/photo-1520072959219-c595dc870360?w=100&h=100&fit=crop" },
    { name: "Starbucks", logo: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=100&h=100&fit=crop" },
    { name: "McDonald's", logo: "https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=100&h=100&fit=crop" }
  ];

  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "MenuCraft",
    "description": "Digital QR Menus for Restaurants - Create and share beautiful digital menus via QR code",
    "url": window.location.origin,
    "logo": `${window.location.origin}/og-image.png`,
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "availableLanguage": "English"
    },
    "sameAs": [],
    "potentialAction": {
      "@type": "SearchAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": `${window.location.origin}/restaurants?search={search_term_string}`,
        "actionPlatform": [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/IOSPlatform",
          "http://schema.org/AndroidPlatform"
        ]
      },
      "query-input": "required name=search_term_string"
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <SEO
        title="MenuCraft - Digital QR Menus for Restaurants"
        description="Create and share beautiful digital menus via QR code – fast, customizable, and easy. Modernize your restaurant with our comprehensive technology solutions."
        keywords="restaurant menu, QR code menu, digital menu, restaurant technology, POS system, online ordering, restaurant management"
        canonical={window.location.origin}
        structuredData={structuredData}
      />
      {/* Navigation */}
      <PublicNavbar />

      {/* Hero Section  */}
      <section className="relative min-h-screen bg-black from-indigo-900 via-purple-900 to-pink-900 flex items-center justify-center overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-30">
          <div className="absolute inset-0" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`
          }}></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            {/* Announcement Banner */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm mb-8">
              <Sparkles className="h-4 w-4" />
              Acquire more business with MenuCraft POS. Learn More
            </div>

            {/* Main Heading */}
            <h1 className="text-5xl md:text-7xl font-bold text-white mb-8 leading-tight">
              Power your <br />
              <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                business with MenuCraft
              </span>
            </h1>

            {/* Service Tags */}
            <div className="flex flex-wrap justify-center gap-3 mb-12 text-white/80">
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Point of Sale</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Online Store</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">QR Solution</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Inventory Management</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Payment Integration</span>
              <span className="px-3 py-1 bg-white/10 rounded-full text-sm">Delivery Integration</span>
            </div>

            {/* CTA Button */}
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-xl">
              <Link to="/register" className="flex items-center gap-2">
                Get Started
                <ArrowRight className="h-5 w-5" />
              </Link>
            </Button>

            {/* Hero Images Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-16 max-w-4xl mx-auto">
              <div className="relative group">
                <img
                  src="https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=300&h=400&fit=crop"
                  alt="Restaurant POS"
                  className="w-full h-48 lg:h-64 object-cover rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="relative group mt-8">
                <img
                  src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=300&h=400&fit=crop"
                  alt="QR Menu"
                  className="w-full h-48 lg:h-64 object-cover rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="relative group">
                <img
                  src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=300&h=400&fit=crop"
                  alt="Analytics Dashboard"
                  className="w-full h-48 lg:h-64 object-cover rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="relative group mt-8">
                <img
                  src="https://images.unsplash.com/photo-1559136555-9303baea8ebd?w=300&h=400&fit=crop"
                  alt="Mobile Ordering"
                  className="w-full h-48 lg:h-64 object-cover rounded-2xl shadow-2xl group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Business Solutions Section */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Flexible business solutions for omni-channel selling
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* POS Solution */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-blue-50 to-indigo-100 rounded-3xl p-8 h-full hover:shadow-xl transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">POS</h3>
                    <p className="text-gray-600 mb-4">
                      Sync your in-store and online business with the industry's leading Point of Sale.
                    </p>
                    <div className="flex items-center text-blue-600 font-medium group-hover:translate-x-2 transition-transform">
                      Know More <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </div>
                </div>
                <div className="mt-8">
                  <img
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=300&fit=crop"
                    alt="POS System"
                    className="w-full h-48 object-cover rounded-2xl shadow-lg"
                  />
                </div>
              </div>
            </div>

            {/* Online Store */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-purple-50 to-pink-100 rounded-3xl p-8 h-full hover:shadow-xl transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Online Store</h3>
                    <p className="text-gray-600 mb-4">
                      Go digital in minutes with your own e-commerce website.
                    </p>
                    <div className="flex items-center text-purple-600 font-medium group-hover:translate-x-2 transition-transform">
                      Know More <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </div>
                </div>
                <div className="mt-8">
                  <img
                    src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=400&h=300&fit=crop"
                    alt="Online Store"
                    className="w-full h-48 object-cover rounded-2xl shadow-lg"
                  />
                </div>
              </div>
            </div>

            {/* QR Solutions */}
            <div className="group cursor-pointer">
              <div className="bg-gradient-to-br from-green-50 to-emerald-100 rounded-3xl p-8 h-full hover:shadow-xl transition-all duration-300">
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">QR Solutions</h3>
                    <p className="text-gray-600 mb-4">
                      Provide a contactless ordering experience, accept payments & more with your store's QR code.
                    </p>
                    <div className="flex items-center text-green-600 font-medium group-hover:translate-x-2 transition-transform">
                      Know More <ArrowRight className="h-4 w-4 ml-2" />
                    </div>
                  </div>
                </div>
                <div className="mt-8">
                  <img
                    src="https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=400&h=300&fit=crop"
                    alt="QR Solution"
                    className="w-full h-48 object-cover rounded-2xl shadow-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Showcase */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Everything you need to grow your restaurant business
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              From point-of-sale systems to online ordering platforms, we provide comprehensive solutions
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service, index) => (
              <div key={index} className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 group">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl mb-6 group-hover:scale-110 transition-transform">
                  <service.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-600 leading-relaxed">{service.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* BUSINESS SECTION - Second Half */}

      {/* Separator */}
      <div className="bg-gradient-to-r from-orange-500 to-red-500 py-2"></div>

      {/* What is MenuCraft */}
      <section id="about" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">What is MenuCraft?</h2>
            <p className="text-xl text-gray-600 mb-8 leading-relaxed">
              MenuCraft is a comprehensive restaurant technology platform that empowers food businesses with
              digital solutions. We provide POS systems, QR code menus, online ordering platforms, and
              business analytics to help restaurants modernize their operations and enhance customer experience.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">24/7</div>
                <div className="text-gray-600">Customer Support</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">Custom</div>
                <div className="text-gray-600">Tailored Solutions</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-500 mb-2">100%</div>
                <div className="text-gray-600">Satisfaction Focus</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Upcoming Features Advertisement */}
      <section className="py-16 bg-gradient-to-br from-blue-600 to-purple-700 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-12">
            <Badge className="bg-white/20 text-white border-white/30 mb-4">Coming Soon</Badge>
            <h2 className="text-4xl font-bold mb-4">Revolutionary Features on the Horizon</h2>
            <p className="text-xl text-white/90 max-w-3xl mx-auto">
              Stay ahead of the competition with cutting-edge technology solutions designed for the future of restaurants
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300 group">
              <div className="w-16 h-16 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Tablet className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">P.O.S Made Easy</h3>
              <p className="text-white/80 mb-6 leading-relaxed">
                Next-generation Point of Sale system with AI-powered inventory management, predictive analytics, and seamless integration
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-white/60">
                <Sparkles className="h-4 w-4" />
                <span>AI-Powered Intelligence</span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300 group">
              <div className="w-16 h-16 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <PieChart className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">Accounts Management</h3>
              <p className="text-white/80 mb-6 leading-relaxed">
                Comprehensive financial management with automated bookkeeping, tax calculations, and real-time financial insights
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-white/60">
                <TrendingUp className="h-4 w-4" />
                <span>Smart Financial Analytics</span>
              </div>
            </div>

            <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 text-center hover:bg-white/20 transition-all duration-300 group">
              <div className="w-16 h-16 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                <Smartphone className="h-8 w-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold mb-4">AR Menu Experience</h3>
              <p className="text-white/80 mb-6 leading-relaxed">
                Immersive Augmented Reality menus that let customers visualize dishes in 3D before ordering - the future of dining
              </p>
              <div className="flex items-center justify-center gap-2 text-sm text-white/60">
                <Globe className="h-4 w-4" />
                <span>Immersive Technology</span>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Button size="lg" className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-3">
              <Award className="h-5 w-5 mr-2" />
              Be the First to Experience
            </Button>
            <p className="text-white/70 mt-4">Join our exclusive beta program and get early access</p>
          </div>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute bottom-10 right-10 w-32 h-32 bg-white/10 rounded-full blur-xl"></div>
        <div className="absolute top-1/2 right-1/4 w-16 h-16 bg-white/10 rounded-full blur-xl"></div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Choose Your Plan</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Flexible pricing options for restaurants of all sizes
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <div key={index} className={`relative bg-white rounded-2xl shadow-lg border-2 ${plan.popular ? 'border-orange-500 scale-105' : 'border-gray-200'} p-8`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-orange-500 text-white px-4 py-1">Most Popular</Badge>
                  </div>
                )}

                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <p className="text-gray-600 mb-4">{plan.description}</p>
                  <div className="flex items-baseline justify-center">
                    <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                    <span className="text-gray-600 ml-2">{plan.period}</span>
                  </div>
                </div>

                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center gap-3">
                      <Check className="h-5 w-5 text-green-500 flex-shrink-0" />
                      <span className="text-gray-700">{feature}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  className={`w-full ${plan.popular ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-900 hover:bg-gray-800'}`}
                  size="lg"
                >
                  <Link to="/register">Get Started</Link>
                </Button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-16 bg-gray-100">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Get In Touch</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Ready to transform your restaurant's digital presence? Contact us today!
            </p>
          </div>

          <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="text-center md:text-left">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Contact Information</h3>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <Store className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Svvaap Innovations</p>
                      <p className="text-gray-600">Our parent company</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <MapPin className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Address</p>
                      <p className="text-gray-600">Udupi, Karnataka - 576101</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <Phone className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Phone</p>
                      <p className="text-gray-600">+91-7899535703</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                      <Users className="h-6 w-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="font-semibold text-gray-900">Email</p>
                      <p className="text-gray-600">workwithsvvaap@gmail.com</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Send us a Message</h3>
              <form className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input placeholder="Your Name" />
                  <Input placeholder="Your Email" type="email" />
                </div>
                <Input placeholder="Restaurant Name" />
                <Input placeholder="Phone Number" />
                <textarea
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                  rows={4}
                  placeholder="Tell us about your requirements..."
                ></textarea>
                <Button className="w-full bg-orange-500 hover:bg-orange-600">
                  Send Message
                </Button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-gradient-to-r from-orange-500 to-red-500 text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Ready to Transform Your Restaurant?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join thousands of restaurants already using MenuCraft to grow their business
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button size="lg" className="bg-white text-orange-500 hover:bg-gray-100" asChild>
              <Link to="/register">Start Free Trial</Link>
            </Button>
            <Button size="lg" variant="outline" className="border-white text-orange-500 hover:bg-white/10" asChild>
              <a href="#contact">Schedule Demo</a>
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
