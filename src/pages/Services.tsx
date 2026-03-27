
import { PublicNavbar } from "@/components/PublicNavbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import {
    Store,
    QrCode,
    Smartphone,
    BarChart3,
    CreditCard,
    Tablet,
    CheckCircle2,
    ArrowRight,
    Globe,
    Zap,
    ShieldCheck,
    HeadphonesIcon
} from "lucide-react";
import { SEO } from "@/components/SEO";

const Services = () => {
    const services = [
        {
            icon: Tablet,
            title: "Smart POS System",
            description: "A comprehensive Point of Sale system designed specifically for restaurants. Manage orders, tables, and inventory in real-time.",
            features: ["Table Management", "Kitchen Display System (KDS)", "Offline Mode", "Staff Management"]
        },
        {
            icon: QrCode,
            title: "QR Code Menus",
            description: "Contactless, dynamic digital menus that customers can access instantly. Update prices and availability in real-time.",
            features: ["Instant Updates", "Multi-language Support", "Allergen Information", "Direct Ordering"]
        },
        {
            icon: Store,
            title: "Online Ordering Website",
            description: "Your own branded website for delivery and pickup orders. Save on commissions from third-party aggregators.",
            features: ["Custom Domain", "Mobile Optimized", "Accept Payments", "Order Tracking"]
        },
        {
            icon: Smartphone,
            title: "Mobile App for Customers",
            description: "A dedicated mobile app for your loyal customers to order, book tables, and earn rewards.",
            features: ["Push Notifications", "Loyalty Rewards", "Order History", "Personalized Offers"]
        },
        {
            icon: BarChart3,
            title: "Advanced Analytics",
            description: "Deep insights into your business performance. Track sales, best-selling items, and customer preferences.",
            features: ["Sales Reports", "Inventory Forecasting", "Customer Insights", "Profit Analysis"]
        },
        {
            icon: CreditCard,
            title: "Integrated Payments",
            description: "Accept all payment methods securely. Integrated directly with your POS and online ordering system.",
            features: ["Credit/Debit Cards", "UPI & Wallets", "Split Bills", "Automated Reconciliation"]
        }
    ];

    const additionalFeatures = [
        {
            icon: Globe,
            title: "Domain Management",
            description: "We handle domain registration and SSL certificates."
        },
        {
            icon: Zap,
            title: "Fast Hosting",
            description: "Lightning fast servers ensure your menu loads instantly."
        },
        {
            icon: ShieldCheck,
            title: "Secure Data",
            description: "Enterprise-grade security to protect your business data."
        },
        {
            icon: HeadphonesIcon,
            title: "24/7 Support",
            description: "Round-the-clock technical support for your peace of mind."
        }
    ];

    return (
        <div className="min-h-screen bg-white flex flex-col">
            <SEO
                title="Services - MenuCraft"
                description="Explore MenuCraft's comprehensive suite of restaurant technology services including POS, QR Menus, Online Ordering, and more."
            />
            <PublicNavbar />

            <div className="flex-grow">
                {/* Hero Section */}
                <section className="bg-gradient-to-b from-orange-50 to-white py-20 px-4">
                    <div className="container mx-auto text-center max-w-4xl">
                        <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
                            Everything You Need to Run a <span className="text-orange-500">Modern Restaurant</span>
                        </h1>
                        <p className="text-xl text-gray-600 mb-8 leading-relaxed">
                            MenuCraft provides a complete ecosystem of tools to help you streamline operations,
                            boost revenue, and deliver exceptional customer experiences.
                        </p>
                        <div className="flex flex-col sm:flex-row justify-center gap-4">
                            <Button size="lg" className="bg-orange-500 hover:bg-orange-600 text-lg h-12 px-8">
                                <Link to="/register">Get Started Free</Link>
                            </Button>
                            <Button size="lg" variant="outline" className="text-lg h-12 px-8">
                                <Link to="/pricing">View Pricing</Link>
                            </Button>
                        </div>
                    </div>
                </section>

                {/* Main Services Grid */}
                <section className="py-20 px-4">
                    <div className="container mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {services.map((service, index) => (
                                <div key={index} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 group">
                                    <div className="w-14 h-14 bg-orange-100 rounded-xl flex items-center justify-center mb-6 group-hover:bg-orange-500 transition-colors">
                                        <service.icon className="h-7 w-7 text-orange-600 group-hover:text-white transition-colors" />
                                    </div>
                                    <h3 className="text-2xl font-bold text-gray-900 mb-4">{service.title}</h3>
                                    <p className="text-gray-600 mb-6 leading-relaxed">
                                        {service.description}
                                    </p>
                                    <ul className="space-y-3">
                                        {service.features.map((feature, idx) => (
                                            <li key={idx} className="flex items-center gap-2 text-gray-700 font-medium">
                                                <CheckCircle2 className="h-5 w-5 text-green-500" />
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Feature Highlights */}
                <section className="bg-gray-900 py-20 px-4 text-white">
                    <div className="container mx-auto">
                        <div className="text-center mb-16">
                            <h2 className="text-3xl font-bold mb-4">Why Choose MenuCraft?</h2>
                            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
                                Built by restaurant owners, for restaurant owners. We understand your challenges.
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                            {additionalFeatures.map((feat, index) => (
                                <div key={index} className="text-center p-6 rounded-xl bg-gray-800/50 backdrop-blur-sm border border-gray-700">
                                    <div className="mx-auto w-12 h-12 bg-gray-700 rounded-full flex items-center justify-center mb-4">
                                        <feat.icon className="h-6 w-6 text-blue-400" />
                                    </div>
                                    <h3 className="text-lg font-bold mb-2">{feat.title}</h3>
                                    <p className="text-gray-400 text-sm">{feat.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 px-4 bg-orange-500">
                    <div className="container mx-auto text-center text-white">
                        <h2 className="text-3xl md:text-5xl font-bold mb-6">Ready to transform your business?</h2>
                        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                            Join thousands of restaurants that trust MenuCraft to power their operations.
                        </p>
                        <Button size="lg" variant="secondary" className="bg-white text-orange-600 hover:bg-gray-100 text-lg h-14 px-8">
                            <Link to="/register" className="flex items-center gap-2">
                                Start Your Free Trial <ArrowRight className="h-5 w-5" />
                            </Link>
                        </Button>
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
};

export default Services;
