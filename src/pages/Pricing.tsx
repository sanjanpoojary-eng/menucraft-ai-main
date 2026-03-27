
import { PublicNavbar } from "@/components/PublicNavbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link } from "react-router-dom";
import { Check, HelpCircle, X } from "lucide-react";
import { SEO } from "@/components/SEO";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";

const Pricing = () => {

    const plans = [
        {
            name: "Starter",
            description: "Perfect for small cafes and quick-service restaurants.",
            price: "₹999",
            period: "/month",
            features: [
                { name: "Digital QR Menu", included: true },
                { name: "Basic POS System", included: true },
                { name: "Up to 50 Menu Items", included: true },
                { name: "Order Management", included: true },
                { name: "Email Support", included: true },
                { name: "Online Ordering Website", included: false },
                { name: "Inventory Management", included: false },
                { name: "Customer Loyalty", included: false },
                { name: "Analytics Dashboard", included: "Basic" },
            ],
            cta: "Start Free Trial",
            popular: false,
        },
        {
            name: "Professional",
            description: "Ideal for growing restaurants and busy kitchens.",
            price: "₹2,499",
            period: "/month",
            features: [
                { name: "Digital QR Menu", included: true },
                { name: "Advanced POS System", included: true },
                { name: "Unlimited Menu Items", included: true },
                { name: "Order Management", included: true },
                { name: "Priority Email & Chat", included: true },
                { name: "Online Ordering Website", included: true },
                { name: "Inventory Management", included: true },
                { name: "Customer Loyalty", included: true },
                { name: "Analytics Dashboard", included: "Advanced" },
            ],
            cta: "Get Started",
            popular: true,
        },
        {
            name: "Enterprise",
            description: "For chains, franchises, and high-volume venues.",
            price: "₹4,999",
            period: "/month",
            features: [
                { name: "Digital QR Menu", included: true },
                { name: "Multi-Location POS", included: true },
                { name: "Unlimited Menu Items", included: true },
                { name: "Order Management", included: true },
                { name: "24/7 Phone Support", included: true },
                { name: "Brand Customization", included: true },
                { name: "API Access", included: true },
                { name: "Dedicated Account Manager", included: true },
                { name: "Analytics Dashboard", included: "Custom" },
            ],
            cta: "Contact Sales",
            popular: false,
        }
    ];

    const faqs = [
        {
            question: "Is there a free trial?",
            answer: "Yes! All plans come with a 14-day free trial. No credit card required to start."
        },
        {
            question: "Can I switch plans later?",
            answer: "Absolutely. You can upgrade or downgrade your plan at any time from your dashboard."
        },
        {
            question: "Are there any hidden transaction fees?",
            answer: "We do not charge any commission on orders. However, payment gateway charges (Razorpay/Stripe) apply as per their standard rates."
        },
        {
            question: "Do I need to buy hardware?",
            answer: "No, MenuCraft is cloud-based and works on any device - laptops, tablets, or smartphones. You can use your existing hardware."
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <SEO
                title="Pricing - MenuCraft"
                description="Simple, transparent pricing for restaurants of all sizes. Choose the plan that fits your business needs."
            />
            <PublicNavbar />

            <div className="flex-grow">
                {/* Header */}
                <section className="bg-white py-20 px-4 border-b">
                    <div className="container mx-auto text-center max-w-3xl">
                        <Badge className="mb-4 bg-orange-100 text-orange-600 hover:bg-orange-200 border-orange-200 px-4 py-1.5 text-sm">
                            Simple Pricing
                        </Badge>
                        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Plans that grow with your business
                        </h1>
                        <p className="text-xl text-gray-600">
                            No hidden fees. No contracts. Cancel anytime.
                        </p>
                    </div>
                </section>

                {/* Pricing Cards */}
                <section className="py-20 px-4 -mt-10">
                    <div className="container mx-auto">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                            {plans.map((plan, index) => (
                                <div
                                    key={index}
                                    className={`relative bg-white rounded-2xl shadow-xl flex flex-col ${plan.popular ? 'border-2 border-orange-500 scale-100 md:scale-105 z-10' : 'border border-gray-100'}`}
                                >
                                    {plan.popular && (
                                        <div className="absolute -top-5 left-0 right-0 flex justify-center">
                                            <span className="bg-orange-500 text-white px-4 py-1.5 rounded-full text-sm font-bold shadow-sm uppercase tracking-wide">
                                                Most Popular
                                            </span>
                                        </div>
                                    )}
                                    <div className="p-8 border-b border-gray-100">
                                        <h3 className="text-2xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                                        <p className="text-gray-500 text-sm mb-6 h-10">{plan.description}</p>
                                        <div className="flex items-baseline gap-1">
                                            <span className="text-4xl font-bold text-gray-900">{plan.price}</span>
                                            <span className="text-gray-500 text-sm font-medium">{plan.period}</span>
                                        </div>
                                    </div>
                                    <div className="p-8 flex-1">
                                        <ul className="space-y-4">
                                            {plan.features.map((feature, fIndex) => (
                                                <li key={fIndex} className="flex items-start gap-3 text-sm">
                                                    {feature.included === true ? (
                                                        <Check className="h-5 w-5 text-green-500 shrink-0" />
                                                    ) : feature.included === false ? (
                                                        <X className="h-5 w-5 text-gray-300 shrink-0" />
                                                    ) : (
                                                        <Check className="h-5 w-5 text-blue-500 shrink-0" />
                                                    )}
                                                    <span className={feature.included ? "text-gray-700 font-medium" : "text-gray-400"}>
                                                        {feature.name}
                                                        {typeof feature.included === 'string' && <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded ml-2">{feature.included}</span>}
                                                    </span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                    <div className="p-8 pt-0">
                                        <Button
                                            size="lg"
                                            className={`w-full ${plan.popular ? 'bg-orange-500 hover:bg-orange-600' : 'bg-gray-900 hover:bg-gray-800'}`}
                                            variant={plan.popular ? 'default' : 'outline'}
                                        >
                                            <Link to="/register">{plan.cta}</Link>
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-20 px-4 bg-white">
                    <div className="container mx-auto max-w-3xl">
                        <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
                        <Accordion type="single" collapsible className="w-full">
                            {faqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`}>
                                    <AccordionTrigger className="text-lg font-medium">{faq.question}</AccordionTrigger>
                                    <AccordionContent className="text-gray-600 text-base leading-relaxed">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                </section>

                {/* Final CTA */}
                <section className="py-24 px-4 bg-gray-900 text-white text-center">
                    <div className="container mx-auto">
                        <h2 className="text-3xl font-bold mb-6">Still have questions?</h2>
                        <p className="text-gray-400 mb-8 max-w-xl mx-auto">
                            Our team is happy to help you find the perfect plan for your restaurant.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button variant="outline" className="text-white border-white/20 hover:bg-white/10" asChild>
                                <a href="mailto:support@menucraft.com">Contact Support</a>
                            </Button>
                            <Button className="bg-orange-500 hover:bg-orange-600" asChild>
                                <Link to="/register">Get Started</Link>
                            </Button>
                        </div>
                    </div>
                </section>
            </div>

            <Footer />
        </div>
    );
};

export default Pricing;
