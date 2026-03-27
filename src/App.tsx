
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { SitemapGenerator } from "@/components/SitemapGenerator";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import TermsAndConditions from "./pages/TermsAndConditions";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import RefundPolicy from "./pages/RefundPolicy";
import ShippingPolicy from "./pages/ShippingPolicy";
import RestaurantsPage from "./pages/restaurants/index";
import Services from "./pages/Services";
import Pricing from "./pages/Pricing";
import RestaurantWebsite from "./pages/[restaurant]/index";
import RestaurantMenu from "./pages/[restaurant]/menu";
import MenuItemDetails from "./pages/[restaurant]/menu/[item]";
import RestaurantQR from "./pages/[restaurant]/qr";
import RestaurantOrder from "./pages/[restaurant]/order";
import RestaurantCheckout from "./pages/[restaurant]/checkout";
import Login from "./pages/dashboard/login";
import Register from "./pages/dashboard/register";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import DashboardHome from "./pages/dashboard/home";
import DashboardMenu from "./pages/dashboard/menu";
import DashboardWebsite from "./pages/dashboard/website";
import DashboardWebsiteEdit from "./pages/dashboard/website/edit";
import DashboardQRCode from "./pages/dashboard/qrcode";
import DashboardOrders from "./pages/dashboard/orders";
import DashboardReports from "./pages/dashboard/reports";
import DashboardBilling from "./pages/dashboard/billing";
import DashboardStaff from "./pages/dashboard/staff";
import DashboardProfile from "./pages/dashboard/profile";
import DashboardInventory from "./pages/dashboard/inventory";
import InventoryAnalytics from "./pages/dashboard/inventory-analytics";
import DashboardOffers from "./pages/dashboard/offers";
import AdminLogin from "./pages/admin/login";
import AdminHome from "./pages/admin/home";
import AdminRestaurants from "./pages/admin/restaurants";
import AdminInventory from "./pages/admin/inventory";
import AdminSubscriptions from "./pages/admin/subscriptions";
import AdminPayments from "./pages/admin/payments";
import AdminUsers from "./pages/admin/users";
import AdminReports from "./pages/admin/reports";
import AdminOffers from "./pages/admin/offers";
import AdminContent from "./pages/admin/content";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <SitemapGenerator />
      <BrowserRouter>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Index />} />
          <Route path="/restaurants" element={<RestaurantsPage />} />
          <Route path="/services" element={<Services />} />
          <Route path="/pricing" element={<Pricing />} />

          {/* Restaurant-specific Routes */}
          <Route path="/:restaurant" element={<RestaurantWebsite />} />
          <Route path="/:restaurant/menu" element={<RestaurantMenu />} />
          <Route path="/:restaurant/menu/:item" element={<MenuItemDetails />} />
          <Route path="/:restaurant/qr" element={<RestaurantQR />} />
          <Route path="/:restaurant/order" element={<RestaurantOrder />} />
          <Route path="/:restaurant/checkout" element={<RestaurantCheckout />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Restaurant Owner Dashboard Routes */}
          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route path="home" element={<DashboardHome />} />
            <Route path="menu" element={<DashboardMenu />} />
            <Route path="website" element={<DashboardWebsite />} />
            <Route path="website/edit" element={<DashboardWebsiteEdit />} />
            <Route path="qrcode" element={<DashboardQRCode />} />
            <Route path="orders" element={<DashboardOrders />} />
            <Route path="inventory" element={<DashboardInventory />} />
            <Route path="inventory-analytics" element={<InventoryAnalytics />} />
            <Route path="reports" element={<DashboardReports />} />
            <Route path="billing" element={<DashboardBilling />} />
            <Route path="staff" element={<DashboardStaff />} />
            <Route path="offers" element={<DashboardOffers />} />
            <Route path="profile" element={<DashboardProfile />} />
          </Route>

          {/* Admin Dashboard Routes */}
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/home" element={<AdminHome />} />
          <Route path="/admin/restaurants" element={<AdminRestaurants />} />
          <Route path="/admin/inventory" element={<AdminInventory />} />
          <Route path="/admin/subscriptions" element={<AdminSubscriptions />} />
          <Route path="/admin/payments" element={<AdminPayments />} />
          <Route path="/admin/users" element={<AdminUsers />} />
          <Route path="/admin/reports" element={<AdminReports />} />
          <Route path="/admin/offers" element={<AdminOffers />} />
          <Route path="/admin/content" element={<AdminContent />} />

          {/* Legal pages */}
          <Route path="/terms" element={<TermsAndConditions />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/refund" element={<RefundPolicy />} />
          <Route path="/shipping" element={<ShippingPolicy />} />

          {/* 404 Route */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
