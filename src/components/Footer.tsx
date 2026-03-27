
import { Link } from "react-router-dom";
import { MenuCraftLogo } from "@/components/ui/MenuCraftLogo";

export const Footer = () => {
    return (
        <footer className="bg-gray-900 text-white py-12">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                    <div>
                        <div className="flex items-center space-x-2 mb-4">
                            <MenuCraftLogo showText={true} textClassName="text-2xl font-bold" />
                        </div>
                        <p className="text-gray-400">
                            Complete restaurant technology solutions for the modern food business.
                        </p>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Company</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
                            <li><Link to="/services" className="hover:text-white transition-colors">Services</Link></li>
                            <li><Link to="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                            {/* <li><Link to="/careers" className="hover:text-white transition-colors">Careers</Link></li> */}
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Support</h3>
                        <ul className="space-y-2 text-gray-400">
                            {/* <li><Link to="/help" className="hover:text-white transition-colors">Help Center</Link></li> */}
                            <li><a href="/#contact" className="hover:text-white transition-colors">Contact Us</a></li>
                            {/* <li><Link to="/docs" className="hover:text-white transition-colors">Documentation</Link></li> */}
                            <li><Link to="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                        </ul>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold mb-4">Connect</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="#" className="hover:text-white transition-colors">Facebook</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Twitter</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
                            <li><a href="#" className="hover:text-white transition-colors">LinkedIn</a></li>
                        </ul>
                    </div>
                </div>
                <div className="border-t border-gray-800 mt-8 pt-8">
                    <div className="flex flex-col md:flex-row justify-between items-center">
                        <p className="text-gray-400 mb-4 md:mb-0">
                            &copy; 2024 MenuCraft by Svvaap Innovations. All rights reserved.
                        </p>
                        <div className="flex space-x-6">
                            <Link to="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy Policy</Link>
                            <Link to="/terms" className="text-gray-400 hover:text-white transition-colors">Terms & Conditions</Link>
                            <Link to="/refund" className="text-gray-400 hover:text-white transition-colors">Refund Policy</Link>
                            <Link to="/shipping" className="text-gray-400 hover:text-white transition-colors">Shipping Policy</Link>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
};
