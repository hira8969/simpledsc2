import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import { Toaster } from "sonner";
import { AuthProvider } from "@/context/AuthContext";
import { AdminAuthProvider } from "@/context/AdminAuthContext";
import { AgentAuthProvider } from "@/context/AgentAuthContext";
import { PurchaseProvider } from "@/context/PurchaseContext";
import { OtpAuthModal } from "@/components/OtpAuthModal";
import ProtectedRoute from "@/components/ProtectedRoute";
import PublicLayout from "@/components/PublicLayout";
import { SEO_LANDING_PAGES } from "@/data/seoLandingPages";
import { trackPageView } from "@/lib/analytics";
import "@/App.css";

const Home = lazy(() => import("@/pages/Home"));
const Products = lazy(() => import("@/pages/Products"));
const ProductDetail = lazy(() => import("@/pages/ProductDetail"));
const UseCases = lazy(() => import("@/pages/UseCases"));
const Pricing = lazy(() => import("@/pages/Pricing"));
const About = lazy(() => import("@/pages/About"));
const Resources = lazy(() => import("@/pages/Resources"));
const BlogList = lazy(() => import("@/pages/BlogList"));
const BlogDetail = lazy(() => import("@/pages/BlogDetail"));
const SeoLandingPage = lazy(() => import("@/pages/SeoLandingPage"));
const Contact = lazy(() => import("@/pages/Contact"));
const Partner = lazy(() => import("@/pages/Partner"));
const AgentLogin = lazy(() => import("@/pages/AgentLogin"));
const AgentDashboard = lazy(() => import("@/pages/AgentDashboard"));
const ClientLogin = lazy(() => import("@/pages/ClientLogin"));
const Faqs = lazy(() => import("@/pages/Faqs"));
const Legal = lazy(() => import("@/pages/Legal"));
const Dashboard = lazy(() => import("@/pages/Dashboard"));
const NotFound = lazy(() => import("@/pages/NotFound"));
const AdminLogin = lazy(() => import("@/pages/admin/AdminLogin"));
const AdminLayout = lazy(() => import("@/pages/admin/AdminLayout"));
const AdminDashboard = lazy(() => import("@/pages/admin/AdminDashboard"));
const AdminOrders = lazy(() => import("@/pages/admin/AdminOrders"));
const AdminCustomers = lazy(() => import("@/pages/admin/AdminCustomers"));
const AdminDocuments = lazy(() => import("@/pages/admin/AdminDocuments"));
const AdminDSCs = lazy(() => import("@/pages/admin/AdminDSCs"));
const AdminCatalog = lazy(() => import("@/pages/admin/AdminCatalog"));
const AdminBlogs = lazy(() => import("@/pages/admin/AdminBlogs"));
const AdminLeads = lazy(() => import("@/pages/admin/AdminLeads"));
const AdminPartners = lazy(() => import("@/pages/admin/AdminPartners"));
const AdminPayments = lazy(() => import("@/pages/admin/AdminPayments"));
const AdminSupport = lazy(() => import("@/pages/admin/AdminSupport"));
const AdminNotifications = lazy(() => import("@/pages/admin/AdminNotifications"));
const AdminSystem = lazy(() => import("@/pages/admin/AdminSystem"));

function PageLoader() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-400">
      Loading…
    </div>
  );
}

function RedirectPreserveQuery({ to }) {
  const { search } = useLocation();
  return <Navigate to={`${to}${search || ""}`} replace />;
}

function ReferralTracker() {
  const location = useLocation();
  useEffect(() => {
    trackPageView(`${location.pathname}${location.search || ""}`);
    const params = new URLSearchParams(location.search);
    const ref = params.get("ref");
    if (ref) {
      localStorage.setItem("sd_agent_ref", ref.trim().toUpperCase());
    }
  }, [location]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ReferralTracker />
      <AdminAuthProvider>
        <AgentAuthProvider>
          <AuthProvider>
            <PurchaseProvider>
              <OtpAuthModal />
              <Toaster position="top-center" richColors />
              <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Storefront Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/products/:slug" element={<ProductDetail />} />
                  <Route path="/use-cases" element={<UseCases />} />
                  <Route path="/pricing" element={<Pricing />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/resources" element={<Resources />} />
                  <Route path="/blog" element={<BlogList />} />
                  <Route path="/blog/:slug" element={<BlogDetail />} />
                  <Route path="/contact" element={<Contact />} />
                  <Route path="/partner" element={<Partner agent />} />
                  <Route path="/faqs" element={<Faqs />} />
                  <Route path="/terms" element={<Legal type="terms" />} />
                  <Route path="/privacy" element={<Legal type="privacy" />} />
                  <Route path="/refund" element={<Legal type="refund" />} />
                  <Route path="/shipping" element={<Legal type="shipping" />} />
                  {Object.values(SEO_LANDING_PAGES).map((page) => (
                    <Route
                      key={page.slug}
                      path={page.slug}
                      element={<SeoLandingPage page={page} />}
                    />
                  ))}
                </Route>

                {/* Authentication Routes */}
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/agent/login" element={<AgentLogin />} />
                <Route path="/client/login" element={<ClientLogin />} />
                <Route path="/login" element={<Navigate to="/client/login" replace />} />

                {/* Protected Admin Routes: /admin and /admin/* */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute role="admin">
                      <AdminLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<AdminDashboard />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="orders" element={<AdminOrders />} />
                  <Route path="customers" element={<AdminCustomers />} />
                  <Route path="users" element={<AdminCustomers />} />
                  <Route path="documents" element={<AdminDocuments />} />
                  <Route path="dscs" element={<AdminDSCs />} />
                  <Route path="catalog" element={<AdminCatalog />} />
                  <Route path="products" element={<AdminCatalog />} />
                  <Route path="blogs" element={<AdminBlogs />} />
                  <Route path="leads" element={<AdminLeads />} />
                  <Route path="partners" element={<AdminPartners />} />
                  <Route path="agents" element={<AdminPartners />} />
                  <Route path="payments" element={<AdminPayments />} />
                  <Route path="support" element={<AdminSupport />} />
                  <Route path="notifications" element={<AdminNotifications />} />
                  <Route path="system" element={<AdminSystem />} />
                  <Route path="settings" element={<AdminSystem />} />
                </Route>

                {/* Protected Agent Routes: /agent and /agent/* */}
                <Route
                  path="/agent"
                  element={
                    <ProtectedRoute role="agent">
                      <AgentDashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/agent/*"
                  element={
                    <ProtectedRoute role="agent">
                      <AgentDashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Protected Client Routes: /client and /client/* */}
                <Route
                  path="/client"
                  element={
                    <ProtectedRoute role="client">
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/client/*"
                  element={
                    <ProtectedRoute role="client">
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Backwards Compatibility for Old Dashboard URLs */}
                <Route path="/dashboard" element={<RedirectPreserveQuery to="/client" />} />
                <Route path="/dashboard/*" element={<RedirectPreserveQuery to="/client" />} />

                {/* 404 Catch-All */}
                <Route path="*" element={<NotFound />} />
              </Routes>
              </Suspense>
            </PurchaseProvider>
          </AuthProvider>
        </AgentAuthProvider>
      </AdminAuthProvider>
    </BrowserRouter>
  );
}
