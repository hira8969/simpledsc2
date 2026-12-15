import { useEffect, useState, useCallback, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Seo } from "@/components/Seo";
import api from "@/lib/api";
import { toast } from "sonner";
import { Logo } from "@/components/Logo";
import { CompanyAttribution } from "@/components/CompanyAttribution";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderTimeline } from "@/components/OrderTimeline";
import { InvoiceModal } from "@/components/InvoiceModal";
import { ProductImage } from "@/components/ProductImage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { usePurchase } from "@/context/PurchaseContext";
import { MANDATORY_DOCS, OPTIONAL_DOCS, cleanPan, validateCustomerProfile } from "@/lib/validators";
import { getLatestCheckoutDraft, clearCheckoutDraft } from "@/lib/checkoutDraftStorage";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import {
  LayoutDashboard,
  Package,
  FileText,
  ShieldCheck,
  Receipt,
  RefreshCw,
  LifeBuoy,
  User,
  Bell,
  LogOut,
  Upload,
  ChevronRight,
  Clock,
  AlertTriangle,
  Menu,
  Search,
  Copy,
  Check,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
  Phone,
} from "lucide-react";

export const getTokenImage = (nameOrCategory = "") => {
  const s = String(nameOrCategory || "").toLowerCase();
  if (s.includes("etender") || s.includes("proxkey")) return "/img/proxkey-token.png";
  if (s.includes("dgft") || s.includes("import") || s.includes("icegate")) return "/img/mtoken-blue.png";
  if (s.includes("mca") || s.includes("director") || s.includes("roc")) return "/img/mtoken-purple.png";
  if (s.includes("signer") || s.includes("document") || s.includes("innait")) return "/img/innait-token.png";
  if (s.includes("org") || s.includes("class 2") || s.includes("blue")) return "/img/blue-token.png";
  return "/img/epass2003-token.png";
};

const WORKFLOW_STAGES = [
  "Application Created",
  "Documents Submitted",
  "Payment Successful",
  "KYC Verification",
  "CA Submission",
  "CA Verification",
  "DSC Processing",
  "DSC Issued",
  "Token Dispatched",
  "Delivered",
  "Completed",
];

function getOrderProgressMeta(order) {
  const status = order?.orderStatus || "";
  const payStatus = order?.paymentStatus || "";
  const stage = order?.workflowStage || "";

  if (status === "Refunded" || payStatus === "Refunded" || stage === "Refunded") {
    return {
      pct: 100,
      label: "Refund Processed",
      barClass: "bg-slate-400",
      textClass: "text-slate-600",
      bucket: "closed",
      actionRequired: false,
    };
  }
  if (status === "Cancelled") {
    return {
      pct: 100,
      label: "Order Cancelled",
      barClass: "bg-slate-400",
      textClass: "text-slate-600",
      bucket: "closed",
      actionRequired: false,
    };
  }
  if (
    stage === "Re-upload Document Required" ||
    status === "Re-upload Required" ||
    status === "Documents Rejected" ||
    order?.documentStatus === "Rejected"
  ) {
    return {
      pct: 32,
      label: "Action Required: Re-upload Document",
      barClass: "bg-rose-500",
      textClass: "text-rose-600",
      bucket: "action",
      actionRequired: true,
    };
  }
  if (
    stage === "Payment Unsuccessful" ||
    status === "Payment Failed" ||
    payStatus === "Payment Failed" ||
    payStatus === "Failed"
  ) {
    return {
      pct: 18,
      label: "Payment Incomplete",
      barClass: "bg-rose-500",
      textClass: "text-rose-600",
      bucket: "action",
      actionRequired: true,
    };
  }
  if (status === "Documents Pending") {
    return {
      pct: 24,
      label: "Action Required: Upload KYC Documents",
      barClass: "bg-amber-500",
      textClass: "text-amber-700",
      bucket: "action",
      actionRequired: true,
    };
  }
  if (status === "Payment Pending" && payStatus !== "Payment Successful") {
    return {
      pct: 15,
      label: "Awaiting Payment Confirmation",
      barClass: "bg-amber-500",
      textClass: "text-amber-700",
      bucket: "action",
      actionRequired: true,
    };
  }
  if (status === "Completed" || stage === "Completed") {
    return {
      pct: 100,
      label: "Completed & Delivered",
      barClass: "bg-emerald-500",
      textClass: "text-emerald-700",
      bucket: "completed",
      actionRequired: false,
    };
  }
  if (stage === "Delivered") {
    return {
      pct: 95,
      label: "Delivered",
      barClass: "bg-emerald-500",
      textClass: "text-emerald-700",
      bucket: "completed",
      actionRequired: false,
    };
  }

  const stageIdx = WORKFLOW_STAGES.indexOf(stage);
  if (stageIdx >= 0) {
    const pct = Math.min(92, Math.max(18, Math.round(((stageIdx + 1) / WORKFLOW_STAGES.length) * 100)));
    return {
      pct,
      label: `Step ${stageIdx + 1} of ${WORKFLOW_STAGES.length} · ${stage}`,
      barClass: "bg-gradient-to-r from-purple-600 to-indigo-500",
      textClass: "text-purple-700",
      bucket: "progress",
      actionRequired: false,
    };
  }

  const fallbackMap = {
    "Payment Successful": { pct: 30, label: "Payment Confirmed · Preparing Verification" },
    "Documents Received": { pct: 38, label: "Documents Submitted · Queued for KYC" },
    "Under Verification": { pct: 50, label: "KYC Verification in Progress" },
    "Documents Verified": { pct: 64, label: "KYC Verified · CA Submission" },
    "DSC Processing": { pct: 76, label: "DSC Issuance in Progress" },
    "DSC Ready": { pct: 88, label: "DSC Ready for Dispatch" },
  };
  const fb = fallbackMap[status] || { pct: 25, label: status || "Application in Progress" };
  return {
    ...fb,
    barClass: "bg-gradient-to-r from-purple-600 to-indigo-500",
    textClass: "text-purple-700",
    bucket: "progress",
    actionRequired: false,
  };
}

function formatINR(val) {
  return `₹${(Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

const NAV = [
  { key: "overview", label: "Overview", icon: LayoutDashboard },
  { key: "orders", label: "My Orders", icon: Package },
  { key: "invoices", label: "Invoices", icon: Receipt },
  { key: "support", label: "Support", icon: LifeBuoy },
  { key: "profile", label: "Profile", icon: User },
  { key: "notifications", label: "Notifications", icon: Bell },
];

export default function Dashboard() {
  const { user, logout, loading } = useAuth();
  const { startPurchase } = usePurchase();
  const nav = useNavigate();
  const loc = useLocation();
  const [pendingDraft, setPendingDraft] = useState(() => getLatestCheckoutDraft());

  useEffect(() => {
    const syncDraft = () => setPendingDraft(getLatestCheckoutDraft());
    window.addEventListener("focus", syncDraft);
    const id = setInterval(syncDraft, 1500);
    return () => {
      window.removeEventListener("focus", syncDraft);
      clearInterval(id);
    };
  }, []);

  const getTabFromPath = (pathname) => {
    const sub = pathname.replace(/^\/client\/?/, "").replace(/^\/dashboard\/?/, "").split("/")[0];
    const validTabs = ["overview", "orders", "invoices", "support", "profile", "notifications"];
    const aliases = {
      applications: "orders",
      settings: "profile",
      dashboard: "overview",
    };
    if (aliases[sub]) return aliases[sub];
    if (validTabs.includes(sub)) return sub;
    return "overview";
  };

  const [tab, setTab] = useState(() => getTabFromPath(loc.pathname));

  useEffect(() => {
    setTab(getTabFromPath(loc.pathname));
  }, [loc.pathname]);

  const switchTab = (newTab) => {
    setTab(newTab);
    const targetUrl = newTab === "overview" ? "/client" : `/client/${newTab}`;
    if (loc.pathname !== targetUrl) {
      nav(targetUrl);
    }
  };

  const [orders, setOrders] = useState([]);
  const [dscs, setDscs] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [notifs, setNotifs] = useState([]);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [openOrder, setOpenOrder] = useState(null);
  const [invoiceView, setInvoiceView] = useState(null);
  const [copiedId, setCopiedId] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [orderFilter, setOrderFilter] = useState("all");
  const [orderSearch, setOrderSearch] = useState("");

  const load = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [o, d, i, t, n] = await Promise.allSettled([
        api.get("/customer/orders"),
        api.get("/customer/dscs"),
        api.get("/customer/invoices"),
        api.get("/customer/tickets"),
        api.get("/customer/notifications"),
      ]);
      if (o.status === "fulfilled") setOrders(o.value?.data || []);
      if (d.status === "fulfilled") setDscs(d.value?.data || []);
      if (i.status === "fulfilled") setInvoices(i.value?.data || []);
      if (t.status === "fulfilled") setTickets(t.value?.data || []);
      if (n.status === "fulfilled") setNotifs(n.value?.data || []);
    } catch (e) {
      console.warn("[Dashboard load notice]:", e);
    } finally {
      setRefreshing(false);
    }
  }, []);

  const handleLogout = () => {
    logout();
    nav("/client/login");
  };

  const copySimplDscId = () => {
    if (!user?.simplDscId) return;
    navigator.clipboard?.writeText(user.simplDscId);
    setCopiedId(true);
    toast.success("SimplDSC ID copied");
    setTimeout(() => setCopiedId(false), 2000);
  };

  useEffect(() => {
    if (!loading && !user) {
      nav("/client/login");
      return;
    }
    if (user) load();
  }, [user, loading, load, nav]);

  // Verify Cashfree redirect return_url (?order_id=...)
  useEffect(() => {
    if (!user) return;
    const params = new URLSearchParams(loc.search);
    const returnOrderId = params.get("order_id");
    if (!returnOrderId) return;

    (async () => {
      try {
        const res = await api.get(`/payment/verify/${encodeURIComponent(returnOrderId)}`);
        if (res.data?.ok) {
          toast.success("Payment verified! Your order is confirmed.");
          setTab("orders");
          await load();
        } else if (res.data?.status === "PENDING") {
          toast.info("Payment is pending confirmation from your bank / UPI app.");
          setTab("orders");
        } else {
          toast.error(res.data?.message || "Payment was not completed.");
        }
      } catch (e) {
        console.warn("[Return URL verify notice]:", e?.response?.data || e.message);
      } finally {
        nav(loc.pathname, { replace: true });
      }
    })();
  }, [user, loc.search, loc.pathname, load, nav]);

  const metrics = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let actionNeeded = 0;
    let closed = 0;
    const urgentDocOrders = [];

    for (const o of orders) {
      const meta = getOrderProgressMeta(o);
      if (meta.bucket === "completed") completed += 1;
      else if (meta.bucket === "action") actionNeeded += 1;
      else if (meta.bucket === "closed") closed += 1;
      else inProgress += 1;

      if (
        ["Documents Pending", "Re-upload Required", "Documents Rejected"].includes(o.orderStatus) ||
        o.workflowStage === "Re-upload Document Required"
      ) {
        urgentDocOrders.push(o);
      }
    }

    const totalInvoiceValue = invoices.reduce((sum, inv) => sum + (Number(inv.totalAmount) || 0), 0);
    const paidOrdersValue = orders
      .filter((o) => o.paymentStatus === "Payment Successful" && o.orderStatus !== "Refunded")
      .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);

    const chartData = [
      { name: "Completed", value: completed, color: "#10B981" },
      { name: "In Progress", value: inProgress, color: "#6F32B5" },
      { name: "Action Needed", value: actionNeeded, color: "#F59E0B" },
      { name: "Refunded / Closed", value: closed, color: "#94A3B8" },
    ].filter((d) => d.value > 0);

    return {
      completed,
      inProgress,
      actionNeeded,
      closed,
      urgentDocOrders,
      totalSpend: totalInvoiceValue || paidOrdersValue,
      chartData,
    };
  }, [orders, invoices]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const meta = getOrderProgressMeta(o);
      if (orderFilter === "progress" && meta.bucket !== "progress") return false;
      if (orderFilter === "action" && meta.bucket !== "action") return false;
      if (orderFilter === "completed" && meta.bucket !== "completed") return false;

      if (orderSearch.trim()) {
        const q = orderSearch.trim().toLowerCase();
        const hay = `${o.orderId || ""} ${o.productName || ""} ${o.orderStatus || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, orderFilter, orderSearch]);

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>;
  }

  const unread = notifs.filter((n) => !n.read).length;
  const openTicketsCount = tickets.filter((t) => t.status !== "Closed" && t.status !== "Resolved").length;
  const activeDscs = dscs.filter((d) => d.computedStatus === "Active").length;
  const expiring = dscs.filter((d) => d.computedStatus === "Expiring Soon").length;
  const firstName = user.name?.trim()?.split(" ")[0] || "Customer";
  const userInitial = firstName.charAt(0).toUpperCase();

  const getNavBadge = (key) => {
    if (key === "notifications" && unread > 0) return { count: unread, tone: "rose" };
    if (key === "orders" && orders.length > 0) return { count: orders.length, tone: "slate" };
    if (key === "invoices" && invoices.length > 0) return { count: invoices.length, tone: "slate" };
    if (key === "support" && openTicketsCount > 0) return { count: openTicketsCount, tone: "amber" };
    return null;
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Seo title="My Dashboard | SimpleDSC" index={false} />

      {/* Top Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="flex h-16 items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl hover:bg-purple-50 lg:hidden"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              data-testid="dash-menu-toggle"
            >
              <Menu className="h-5 w-5 text-navy-800" />
            </button>
            <button type="button" onClick={() => nav("/")} className="shrink-0">
              <Logo className="[&_img]:h-7 sm:[&_img]:h-9" />
            </button>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Button
              onClick={() => nav("/products")}
              className="bg-gradient-to-r from-purple-700 to-navy-800 hover:from-purple-800 hover:to-navy-900 text-white rounded-xl text-xs sm:text-sm font-semibold shadow-sm flex items-center gap-1.5"
            >
              <span>+</span>
              <span className="hidden sm:inline">Buy New DSC</span>
              <span className="sm:hidden">DSC</span>
            </Button>

            <div className="hidden sm:flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3 py-1.5">
              <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-purple-100 text-xs font-bold text-purple-700">
                {userInitial}
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-xs font-bold text-navy-900 max-w-[130px] truncate">{user.name}</span>
                <span className="font-mono text-[10px] font-semibold text-purple-600">{user.simplDscId}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => switchTab("notifications")}
              className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200/80 bg-white hover:bg-purple-50 transition-colors"
              data-testid="dash-bell"
            >
              <Bell className="h-4 w-4 text-navy-700" />
              {unread > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[1rem] px-1 rounded-full bg-rose-500 text-[10px] font-bold text-white flex items-center justify-center">
                  {unread}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Mobile Drawer Backdrop */}
        {sidebarOpen && (
          <div
            aria-hidden="true"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-20 bg-navy-950/50 backdrop-blur-[2px] lg:hidden"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:sticky top-16 z-20 flex h-[calc(100vh-4rem)] supports-[height:100dvh]:h-[calc(100dvh-4rem)] w-64 shrink-0 flex-col overflow-hidden border-r border-slate-200/80 bg-white p-4 transition-transform duration-200 ${
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="mb-3 shrink-0">
            <Button
              onClick={() => nav("/products")}
              className="w-full bg-gradient-to-r from-purple-700 to-navy-800 hover:from-purple-800 hover:to-navy-900 text-white rounded-xl py-2.5 font-semibold shadow-sm flex items-center justify-center gap-2"
            >
              <span>+</span> Buy New DSC
            </Button>
          </div>

          <nav className="flex-1 min-h-0 space-y-1 overflow-y-auto pr-0.5">
            {NAV.map((n) => {
              const isActive = tab === n.key;
              const badge = getNavBadge(n.key);
              return (
                <button
                  key={n.key}
                  type="button"
                  data-testid={`dash-nav-${n.key}`}
                  onClick={() => {
                    switchTab(n.key);
                    setSidebarOpen(false);
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-gradient-to-r from-purple-700 to-navy-800 text-white shadow-sm"
                      : "text-navy-700 hover:bg-purple-50"
                  }`}
                >
                  <n.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{n.label}</span>
                  {badge && (
                    <span
                      className={`ml-auto rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isActive
                          ? "bg-white/20 text-white"
                          : badge.tone === "rose"
                          ? "bg-rose-500 text-white"
                          : badge.tone === "amber"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {badge.count}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Pinned Sidebar Footer */}
          <div className="mt-3 pt-3 border-t border-slate-100 space-y-2.5 shrink-0">
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-purple-100 text-xs font-bold text-purple-700">
                {userInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-bold text-navy-900" title={user.name}>
                  {user.name || "Customer"}
                </p>
                <p className="truncate font-mono text-[10px] font-semibold text-purple-600">
                  {user.simplDscId}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              data-testid="dash-logout"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200/80 bg-rose-50/70 px-3 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-100/80 hover:text-rose-700"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Logout</span>
            </button>

            <CompanyAttribution variant="sidebar" className="!pt-2" />
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 max-w-7xl mx-auto">
          {tab === "overview" && (
            <div className="space-y-6">
              {/* Executive Welcome Hero Card */}
              <div className="relative overflow-hidden rounded-2xl dark-mesh p-5 sm:p-6 text-white shadow-md">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="space-y-2">
                    <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-lavender-200">
                      <Sparkles className="h-3 w-3" />
                      Client Portal
                    </div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">
                      Welcome back, {firstName} 👋
                    </h1>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                      <button
                        type="button"
                        onClick={copySimplDscId}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 font-mono text-xs font-semibold text-white hover:bg-white/15 transition-colors"
                        title="Click to copy SimplDSC ID"
                      >
                        <span>ID: {user.simplDscId}</span>
                        {copiedId ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5 text-lavender-200" />
                        )}
                      </button>
                      {user.mobile && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-slate-300">
                          <Phone className="h-3 w-3 text-emerald-400" />
                          +91 {user.mobile}
                        </span>
                      )}
                      {activeDscs > 0 && (
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/30 bg-emerald-500/15 px-2.5 py-1 font-semibold text-emerald-300">
                          <ShieldCheck className="h-3.5 w-3.5" />
                          {activeDscs} Active DSC{activeDscs > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => load(true)}
                      disabled={refreshing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors disabled:opacity-60"
                    >
                      <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`} />
                      Refresh
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab("support")}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
                    >
                      <LifeBuoy className="h-3.5 w-3.5" />
                      Get Support
                    </button>
                    <button
                      type="button"
                      onClick={() => nav("/products")}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-navy-950 shadow-sm hover:bg-lavender-50 transition-colors"
                    >
                      + Apply New DSC
                    </button>
                  </div>
                </div>
              </div>

              {/* Contextual Action Alerts */}
              {pendingDraft && (
                <PendingCheckoutBanner
                  draft={pendingDraft}
                  onResume={() => startPurchase(pendingDraft.product)}
                  onDiscard={() => {
                    clearCheckoutDraft(pendingDraft.product);
                    setPendingDraft(null);
                  }}
                />
              )}

              {metrics.urgentDocOrders.length > 0 && (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50/80 p-4 shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 mt-0.5">
                      <FileText className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-rose-700">
                        Action Required · Document Upload
                      </p>
                      <p className="text-sm font-semibold text-navy-900 mt-0.5">
                        {metrics.urgentDocOrders.length === 1
                          ? `Order ${metrics.urgentDocOrders[0].orderId} (${metrics.urgentDocOrders[0].productName}) needs KYC document upload.`
                          : `${metrics.urgentDocOrders.length} DSC applications need KYC document upload or re-upload.`}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => setOpenOrder(metrics.urgentDocOrders[0])}
                    className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold shrink-0"
                  >
                    <Upload className="h-3.5 w-3.5 mr-1.5" />
                    Upload Now
                  </Button>
                </div>
              )}

              {/* 4 Interactive KPI Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                  label="Total Applications"
                  value={orders.length}
                  sub={`${metrics.completed} completed`}
                  icon={Package}
                  color="purple"
                  onClick={() => switchTab("orders")}
                />
                <StatCard
                  label="In Progress"
                  value={metrics.inProgress}
                  sub={metrics.inProgress > 0 ? "Track live timeline" : "No active queue"}
                  icon={Clock}
                  color="indigo"
                  onClick={() => {
                    setOrderFilter("progress");
                    switchTab("orders");
                  }}
                />
                <StatCard
                  label="Action Needed"
                  value={metrics.actionNeeded}
                  sub={metrics.actionNeeded > 0 ? "Needs your attention" : "All clear ✓"}
                  icon={metrics.actionNeeded > 0 ? AlertTriangle : CheckCircle2}
                  color={metrics.actionNeeded > 0 ? "rose" : "emerald"}
                  onClick={() => {
                    setOrderFilter(metrics.actionNeeded > 0 ? "action" : "all");
                    switchTab("orders");
                  }}
                />
                <StatCard
                  label="Tax Invoices"
                  value={invoices.length}
                  sub={
                    expiring > 0
                      ? `${expiring} DSC expiring soon`
                      : metrics.totalSpend > 0
                      ? `${formatINR(metrics.totalSpend)} total paid`
                      : "Download GST bills"
                  }
                  icon={Receipt}
                  color={expiring > 0 ? "amber" : "emerald"}
                  onClick={() => switchTab("invoices")}
                />
              </div>

              {/* Main 2-Column Section: Recent Applications with Progress Bars + Visual Summary & Shortcuts */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Live Order Progress Cards */}
                <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h2 className="font-display text-base font-bold text-navy-900">
                        Your DSC Applications
                      </h2>
                      <p className="text-xs text-slate-500">
                        Click any application to view step-by-step timeline or upload KYC documents.
                      </p>
                    </div>
                    {orders.length > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setOrderFilter("all");
                          switchTab("orders");
                        }}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-800 shrink-0"
                      >
                        View all ({orders.length}) →
                      </button>
                    )}
                  </div>

                  {orders.length === 0 ? (
                    <Empty
                      text="You haven't placed any DSC applications yet."
                      cta="Browse DSC Certificates"
                      onCta={() => nav("/products")}
                    />
                  ) : (
                    <div className="space-y-3">
                      {orders.slice(0, 4).map((o) => (
                        <OrderProgressCard
                          key={o.orderId}
                          order={o}
                          onClick={() => setOpenOrder(o)}
                          testId={`overview-order-${o.orderId}`}
                        />
                      ))}
                    </div>
                  )}
                </div>

                {/* Right Column: Visual Application Breakdown + Quick Shortcuts + Recent Updates */}
                <div className="lg:col-span-4 space-y-5">
                  {/* Visual Status Donut Chart (shown when customer has orders) */}
                  {metrics.chartData.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h3 className="font-display text-base font-bold text-navy-900">
                        Application Summary
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">Visual status of your DSC orders</p>

                      <div className="relative h-44 w-full my-2">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={metrics.chartData}
                              dataKey="value"
                              nameKey="name"
                              cx="50%"
                              cy="50%"
                              innerRadius={48}
                              outerRadius={68}
                              paddingAngle={3}
                              strokeWidth={0}
                            >
                              {metrics.chartData.map((entry) => (
                                <Cell key={entry.name} fill={entry.color} />
                              ))}
                            </Pie>
                            <Tooltip
                              formatter={(val, name) => [`${val} order${val > 1 ? "s" : ""}`, name]}
                              contentStyle={{
                                borderRadius: "0.75rem",
                                border: "1px solid #E2E8F0",
                                fontSize: "12px",
                              }}
                            />
                          </PieChart>
                        </ResponsiveContainer>
                        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-display text-2xl font-extrabold text-navy-900">
                            {orders.length}
                          </span>
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Orders
                          </span>
                        </div>
                      </div>

                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        {metrics.chartData.map((item) => (
                          <div key={item.name} className="flex items-center justify-between text-xs">
                            <span className="flex items-center gap-2 text-slate-600">
                              <span
                                className="h-2.5 w-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: item.color }}
                              />
                              {item.name}
                            </span>
                            <span className="font-mono font-bold text-navy-900">{item.value}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Actions */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <h3 className="font-display text-base font-bold text-navy-900 mb-3">
                      Quick Actions
                    </h3>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: "Track Orders", icon: Package, tabKey: "orders", tone: "bg-purple-50 text-purple-700" },
                        { label: "GST Invoices", icon: Receipt, tabKey: "invoices", tone: "bg-emerald-50 text-emerald-700" },
                        { label: "Raise Ticket", icon: LifeBuoy, tabKey: "support", tone: "bg-amber-50 text-amber-700" },
                        { label: "Edit Profile", icon: User, tabKey: "profile", tone: "bg-indigo-50 text-indigo-700" },
                      ].map((q) => (
                        <button
                          key={q.label}
                          type="button"
                          onClick={() => switchTab(q.tabKey)}
                          className="flex flex-col items-start gap-2 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-left transition-all hover:border-purple-300 hover:bg-white hover:shadow-sm"
                        >
                          <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${q.tone}`}>
                            <q.icon className="h-4 w-4" />
                          </span>
                          <span className="text-xs font-semibold text-navy-900">{q.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Latest Notifications Preview */}
                  <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-display text-base font-bold text-navy-900">
                        Recent Updates
                      </h3>
                      <button
                        type="button"
                        onClick={() => switchTab("notifications")}
                        className="text-xs font-semibold text-purple-600 hover:text-purple-800"
                      >
                        View all
                      </button>
                    </div>
                    {notifs.length === 0 ? (
                      <p className="text-xs text-slate-400 py-3">No recent updates.</p>
                    ) : (
                      <div className="space-y-2.5">
                        {notifs.slice(0, 3).map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => switchTab("notifications")}
                            className={`w-full rounded-xl border p-3 text-left transition-colors ${
                              n.read
                                ? "border-slate-100 bg-slate-50/70 hover:bg-slate-100/70"
                                : "border-purple-200 bg-purple-50/60 hover:bg-purple-50"
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="flex items-center gap-1.5 text-xs font-semibold text-navy-900 truncate">
                                {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-purple-600" />}
                                <span className="truncate">{n.title}</span>
                              </span>
                              <span className="text-[10px] text-slate-400 shrink-0">
                                {n.createdAt?.slice(0, 10)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs text-slate-500 line-clamp-2">{n.message}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <Section
              title="My Orders"
              subtitle="Track verification milestones, upload documents, and view order details."
              action={
                <Button
                  onClick={() => nav("/products")}
                  className="bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl text-xs sm:text-sm font-semibold"
                >
                  + Buy New DSC
                </Button>
              }
            >
              {pendingDraft && (
                <PendingCheckoutBanner
                  draft={pendingDraft}
                  onResume={() => startPurchase(pendingDraft.product)}
                  onDiscard={() => {
                    clearCheckoutDraft(pendingDraft.product);
                    setPendingDraft(null);
                  }}
                />
              )}

              {orders.length > 0 && (
                <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
                    {[
                      { key: "all", label: `All (${orders.length})` },
                      { key: "progress", label: `In Progress (${metrics.inProgress})` },
                      { key: "action", label: `Action Needed (${metrics.actionNeeded})` },
                      { key: "completed", label: `Completed (${metrics.completed})` },
                    ].map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => setOrderFilter(f.key)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                          orderFilter === f.key
                            ? "bg-purple-600 text-white shadow-sm"
                            : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="relative w-full sm:w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      value={orderSearch}
                      onChange={(e) => setOrderSearch(e.target.value)}
                      placeholder="Search Order ID or DSC…"
                      className="pl-9 h-9 bg-white text-xs rounded-xl"
                    />
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {filteredOrders.map((o) => (
                  <OrderProgressCard
                    key={o.orderId}
                    order={o}
                    onClick={() => setOpenOrder(o)}
                    testId={`order-item-${o.orderId}`}
                  />
                ))}
                {orders.length === 0 && (
                  <Empty
                    text="No orders yet."
                    cta="Browse products"
                    onCta={() => nav("/products")}
                  />
                )}
                {orders.length > 0 && filteredOrders.length === 0 && (
                  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-8 text-center">
                    <p className="text-sm text-slate-500">No orders match this filter.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setOrderFilter("all");
                        setOrderSearch("");
                      }}
                      className="mt-2 text-xs font-semibold text-purple-600 hover:underline"
                    >
                      Clear filters
                    </button>
                  </div>
                )}
              </div>
            </Section>
          )}

          {tab === "invoices" && (
            <Section
              title="My Invoices"
              subtitle="View and print official GST tax invoices for your confirmed DSC orders."
            >
              {invoices.length > 0 && (
                <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Total Tax Invoices</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-navy-900">
                      {invoices.length}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                    <p className="text-xs font-medium text-slate-500">Total Billed Amount</p>
                    <p className="mt-1 font-display text-2xl font-extrabold text-emerald-700">
                      {formatINR(invoices.reduce((s, x) => s + (Number(x.totalAmount) || 0), 0))}
                    </p>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {invoices.map((inv) => (
                  <div
                    key={inv.invoiceNo}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-purple-200 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-purple-700">
                        <Receipt className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-mono text-sm font-bold text-navy-900">{inv.invoiceNo}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {inv.productName}
                          {inv.orderId ? ` · Order ${inv.orderId}` : ""}
                          {inv.createdAt ? ` · ${inv.createdAt.slice(0, 10)}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span className="font-mono text-sm font-bold text-navy-900">
                        {formatINR(inv.totalAmount)}
                      </span>
                      <Button
                        size="sm"
                        variant="outline"
                        data-testid={`view-invoice-${inv.invoiceNo}`}
                        onClick={() => setInvoiceView(inv)}
                        className="rounded-xl border-purple-200 text-purple-700 hover:bg-purple-50"
                      >
                        View Invoice
                      </Button>
                    </div>
                  </div>
                ))}
                {invoices.length === 0 && <Empty text="No invoices generated yet." />}
              </div>
            </Section>
          )}

          {tab === "support" && <SupportTab tickets={tickets} orders={orders} onReload={load} />}
          {tab === "profile" && <ProfileTab user={user} />}
          {tab === "notifications" && <NotificationsTab notifs={notifs} onReload={load} />}
        </main>
      </div>

      <OrderDetailDialog order={openOrder} onOpenChange={(o) => !o && setOpenOrder(null)} onReload={load} />
      <InvoiceModal open={!!invoiceView} onOpenChange={(o) => !o && setInvoiceView(null)} invoice={invoiceView} />
    </div>
  );
}

/* ---------- Sub Components ---------- */
const COLORS = {
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  rose: "bg-rose-100 text-rose-700",
  purple: "bg-purple-100 text-purple-700",
  indigo: "bg-indigo-100 text-indigo-700",
};

const StatCard = ({ label, value, sub, icon: Icon, color, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="group rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 text-left shadow-sm transition-all hover:border-purple-300 hover:shadow-md"
  >
    <div className="flex items-center justify-between">
      <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${COLORS[color]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <ArrowUpRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-purple-600" />
    </div>
    <p className="mt-3 font-display text-2xl sm:text-3xl font-extrabold text-navy-900">{value}</p>
    <p className="text-xs font-semibold text-navy-800 mt-0.5">{label}</p>
    {sub && <p className="text-[11px] text-slate-500 mt-0.5 truncate">{sub}</p>}
  </button>
);

function OrderProgressCard({ order, onClick, testId }) {
  const progress = getOrderProgressMeta(order);
  return (
    <div
      data-testid={testId}
      onClick={onClick}
      className="group rounded-2xl border border-slate-200 bg-white p-4 cursor-pointer shadow-sm transition-all hover:border-purple-300 hover:shadow-md"
    >
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0 flex-1">
          <ProductImage
            src={order.productImageUrl || getTokenImage(order.productName || order.productCategory)}
            alt={order.productName}
            variant="thumbnail"
            className="h-12 w-12 shrink-0 rounded-xl border border-slate-100 bg-slate-50 p-1 mix-blend-multiply"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs sm:text-sm font-bold text-purple-700">
                {order.orderId}
              </span>
              <span className="text-xs text-slate-400">· {order.createdAt?.slice(0, 10)}</span>
            </div>
            <p className="text-sm font-semibold text-navy-900 truncate mt-0.5">{order.productName}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              {formatINR(order.totalAmount)}
              {order.paymentStatus ? ` · ${order.paymentStatus}` : ""}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <StatusBadge status={order.orderStatus} />
          <ChevronRight className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-0.5 group-hover:text-purple-600" />
        </div>
      </div>

      {/* Live Visual Progress Bar */}
      <div className="mt-3.5 pt-3 border-t border-slate-100">
        <div className="flex items-center justify-between gap-2 text-[11px] mb-1.5">
          <span className={`font-semibold truncate ${progress.textClass}`}>{progress.label}</span>
          <span className="font-mono font-bold text-slate-500 shrink-0">{progress.pct}%</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ${progress.barClass}`}
            style={{ width: `${progress.pct}%` }}
          />
        </div>
      </div>
    </div>
  );
}

const Section = ({ title, subtitle, children, action }) => (
  <div>
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
    {children}
  </div>
);

const Empty = ({ text, cta, onCta }) => (
  <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center">
    <p className="text-sm text-slate-400">{text}</p>
    {cta && (
      <Button
        onClick={onCta}
        className="mt-3 bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl"
      >
        {cta}
      </Button>
    )}
  </div>
);

function PendingCheckoutBanner({ draft, onResume, onDiscard }) {
  if (!draft?.product) return null;
  const completedLabel =
    draft.step >= 2
      ? "Application Created ✓ · Documents Uploaded ✓ · Next: Payment"
      : "Application Created ✓ · Next: Upload Documents";
  return (
    <div
      data-testid="resume-checkout-banner"
      className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-200 bg-gradient-to-r from-purple-50 to-indigo-50 p-4 shadow-sm"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-purple-700">
          Incomplete DSC Application
        </p>
        <p className="text-sm font-bold text-navy-900 mt-0.5">{draft.product.name}</p>
        <p className="text-xs text-emerald-700 font-semibold mt-0.5">{completedLabel}</p>
      </div>
      <div className="flex items-center gap-2">
        <Button type="button" size="sm" variant="ghost" onClick={onDiscard} className="text-xs text-slate-500">
          Discard
        </Button>
        <Button
          type="button"
          size="sm"
          onClick={onResume}
          className="bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl text-xs font-semibold"
        >
          Resume Where You Left Off
        </Button>
      </div>
    </div>
  );
}

function OrderDetailDialog({ order, onOpenChange, onReload }) {
  const [detail, setDetail] = useState(null);
  useEffect(() => {
    if (order) api.get(`/customer/orders/${order.orderId}`).then((r) => setDetail(r.data));
    else setDetail(null);
  }, [order]);

  const upload = async (docType, file) => {
    const fd = new FormData();
    fd.append("documentType", docType);
    fd.append("file", file);
    try {
      await api.post(`/customer/orders/${order.orderId}/documents`, fd);
      toast.success(`${docType} uploaded`);
      const r = await api.get(`/customer/orders/${order.orderId}`);
      setDetail(r.data);
      onReload();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Upload failed");
    }
  };

  if (!order) return null;
  const o = detail?.order || order;
  const existingDocs = detail?.documents || [];
  const docTypes = Array.from(
    new Set([
      ...MANDATORY_DOCS,
      ...existingDocs.map((d) => d.documentType).filter(Boolean),
      ...OPTIONAL_DOCS,
    ])
  );
  const orderNeedsReupload =
    ["Re-upload Required", "Documents Rejected"].includes(o.orderStatus) ||
    o.workflowStage === "Re-upload Document Required" ||
    o.documentStatus === "Rejected";
  const isDeliveredOrCompleted =
    ["Delivered", "Completed", "Refunded"].includes(o.workflowStage) ||
    ["Completed", "Refunded"].includes(o.orderStatus) ||
    o.paymentStatus === "Refunded";

  return (
    <Dialog open={!!order} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl" data-testid="order-detail-dialog">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <ProductImage
              src={o.productImageUrl || getTokenImage(o.productName || o.productCategory)}
              alt={o.productName}
              variant="thumbnail"
              className="h-11 w-11 shrink-0 mix-blend-multiply"
            />
            <div>
              <DialogTitle className="font-mono text-lg">{o.orderId}</DialogTitle>
              <p className="text-xs text-slate-500 font-medium">{o.productName}</p>
            </div>
          </div>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <div className="flex flex-wrap gap-2 mb-4">
              <StatusBadge status={o.paymentStatus} />
              <StatusBadge status={o.orderStatus} />
            </div>
            <div className="rounded-xl border border-slate-200 p-4 space-y-2 text-sm">
              <KV k="Product" v={o.productName} />
              <KV k="Amount" v={formatINR(o.totalAmount)} />
              <KV k="SimplDSC ID" v={o.simplDscId} mono />
              {o.invoiceNo && <KV k="Invoice" v={o.invoiceNo} mono />}
            </div>

            {/* Documents */}
            <div className="mt-4">
              <h4 className="font-semibold text-navy-900 mb-2 text-sm">Documents</h4>
              {orderNeedsReupload && (
                <div className="mb-2.5 rounded-lg border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                  <p className="font-semibold">Re-upload Document Required</p>
                  <p>
                    Please re-upload the document(s) below. Once uploaded, your verification workflow will restart from the beginning.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                {docTypes.map((dt) => {
                  const doc = existingDocs.find((d) => d.documentType === dt);
                  const isOptional = OPTIONAL_DOCS.includes(dt);
                  const canUploadOrReupload =
                    !isDeliveredOrCompleted && (!doc || doc.verificationStatus !== "Verified" || orderNeedsReupload);
                  return (
                    <div
                      key={dt}
                      className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 p-2.5 text-sm"
                    >
                      <div className="min-w-0">
                        <span className="font-medium text-navy-800">{dt}</span>
                        {isOptional && (
                          <span className="ml-1.5 text-[10px] font-semibold text-slate-400">(Not Mandatory)</span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {doc && <StatusBadge status={doc.verificationStatus} />}
                        {canUploadOrReupload && (
                          <label className="cursor-pointer rounded-md border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-700 hover:bg-purple-100">
                            <span className="inline-flex items-center gap-1">
                              <Upload className="h-3.5 w-3.5" /> {doc ? "Re-upload" : "Upload"}
                            </span>
                            <input
                              type="file"
                              accept=".pdf,.jpg,.jpeg,.png"
                              className="hidden"
                              data-testid={`order-upload-${dt.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                              onChange={(e) => e.target.files[0] && upload(dt, e.target.files[0])}
                            />
                          </label>
                        )}
                      </div>
                    </div>
                  );
                })}
                {existingDocs
                  .filter((d) => d.verificationStatus === "Rejected")
                  .map((d) => (
                    <div key={d.id} className="rounded-lg bg-rose-50 border border-rose-200 p-2.5 text-xs text-rose-700">
                      <p className="font-semibold">{d.documentType} rejected</p>
                      <p>{d.rejectionReason || "Please re-upload."}</p>
                      <label className="mt-1 inline-block cursor-pointer font-semibold text-purple-700 underline">
                        Re-upload {d.documentType}
                        <input
                          type="file"
                          accept=".pdf,.jpg,.jpeg,.png"
                          className="hidden"
                          onChange={(e) => e.target.files[0] && upload(d.documentType, e.target.files[0])}
                        />
                      </label>
                    </div>
                  ))}
              </div>
              <ul
                className="mt-3 list-disc pl-5 space-y-1 rounded-xl border border-slate-200/80 bg-slate-50 py-2.5 pr-3 text-xs text-slate-600"
                data-testid="doc-retention-notice"
              >
                <li>
                  Documents uploaded for DSC verification are automatically removed after{" "}
                  <span className="font-semibold text-navy-900">180 days</span>.
                </li>
              </ul>
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-navy-900 mb-3 text-sm">Order Timeline</h4>
            <OrderTimeline currentStage={o.workflowStage} orderStatus={o.orderStatus} paymentStatus={o.paymentStatus} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

const KV = ({ k, v, mono }) => (
  <div className="flex justify-between gap-2">
    <span className="text-slate-400">{k}</span>
    <span className={`font-medium text-navy-800 text-right ${mono ? "font-mono text-xs" : ""}`}>{v}</span>
  </div>
);

function SupportTab({ tickets, orders, onReload }) {
  const [form, setForm] = useState({ category: "General", subject: "", message: "", orderId: "" });
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!form.subject || !form.message) return toast.error("Fill subject and message");
    setBusy(true);
    try {
      await api.post("/customer/tickets", form);
      toast.success("Ticket created");
      setForm({ category: "General", subject: "", message: "", orderId: "" });
      onReload();
    } catch (e) {
      toast.error("Could not create ticket");
    }
    setBusy(false);
  };
  return (
    <Section title="Support" subtitle="Raise a support ticket or check replies from our DSC helpdesk team.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="font-display font-bold text-navy-900 mb-4">Raise a Ticket</h3>
          <div className="space-y-3">
            <div>
              <Label className="text-xs">Category</Label>
              <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
                <SelectTrigger data-testid="ticket-category" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {["General", "Payment", "Documents", "Token / Driver", "Renewal", "Other"].map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {orders?.length > 0 && (
              <div>
                <Label className="text-xs">Related Order (Optional)</Label>
                <Select
                  value={form.orderId || "none"}
                  onValueChange={(v) => setForm({ ...form, orderId: v === "none" ? "" : v })}
                >
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select order" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No specific order</SelectItem>
                    {orders.map((o) => (
                      <SelectItem key={o.orderId} value={o.orderId}>
                        {o.orderId} · {o.productName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label className="text-xs">Subject</Label>
              <Input
                data-testid="ticket-subject"
                placeholder="Brief summary of your issue"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label className="text-xs">Message</Label>
              <Textarea
                data-testid="ticket-message"
                placeholder="Describe how we can help you…"
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                rows={4}
                className="mt-1"
              />
            </div>
            <Button
              data-testid="ticket-submit"
              onClick={submit}
              disabled={busy}
              className="w-full bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl"
            >
              {busy ? "Submitting…" : "Raise Ticket"}
            </Button>
          </div>
        </div>
        <div className="space-y-3">
          {tickets.map((t) => (
            <div key={t.ticketId} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <p className="font-mono text-sm font-bold text-purple-700">{t.ticketId}</p>
                  {t.category && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      {t.category}
                    </span>
                  )}
                </div>
                <StatusBadge status={t.status} />
              </div>
              <p className="mt-1.5 text-sm font-semibold text-navy-900">{t.subject}</p>
              <p className="mt-0.5 text-xs text-slate-500">{t.message}</p>
              {(t.replies || [])
                .filter((r) => !r.internal)
                .map((r, i) => (
                  <div key={i} className="mt-2.5 rounded-xl border border-purple-100 bg-purple-50/70 p-2.5 text-xs text-purple-900">
                    <span className="font-bold">Support Team:</span> {r.message}
                  </div>
                ))}
            </div>
          ))}
          {tickets.length === 0 && <Empty text="No support tickets raised yet." />}
        </div>
      </div>
    </Section>
  );
}

function ProfileTab({ user }) {
  const { setUser } = useAuth();
  const [p, setP] = useState({
    name: user?.name || "",
    email: user?.email || "",
    profile: user?.profile || {},
    billing: user?.billing || {},
  });
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (user) {
      setP({
        name: user.name || "",
        email: user.email || "",
        profile: user.profile || {},
        billing: user.billing || {},
      });
    }
  }, [user]);

  const save = async () => {
    const check = validateCustomerProfile(p);
    setErrors(check.errors);
    if (!check.valid) {
      toast.error(Object.values(check.errors)[0] || "Please fix highlighted profile fields");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        ...p,
        mobile: user?.mobile,
      };
      const { data } = await api.put("/customer/profile", payload);
      if (data?.user) {
        setUser(data.user);
        localStorage.setItem("sd_cached_user", JSON.stringify(data.user));
      }
      if (data?.token) {
        localStorage.setItem("sd_token", data.token);
      }
      toast.success("Profile updated successfully");
    } catch (e) {
      console.warn("[Profile Update Warning, applying local fallback]:", e);
      const updatedUser = {
        ...user,
        name: p.name || user?.name || "",
        email: p.email || user?.email || "",
        mobile: user?.mobile || "",
        profile: { ...(user?.profile || {}), ...(p.profile || {}) },
        billing: { ...(user?.billing || {}), ...(p.billing || {}) },
        updatedAt: new Date().toISOString(),
      };
      setUser(updatedUser);
      localStorage.setItem("sd_cached_user", JSON.stringify(updatedUser));
      toast.success("Profile saved");
    } finally {
      setBusy(false);
    }
  };
  const sf = (k) => (e) => setP({ ...p, profile: { ...p.profile, [k]: e.target.value } });
  const bf = (k) => (e) => setP({ ...p, billing: { ...p.billing, [k]: e.target.value } });
  return (
    <Section title="Profile & Billing" subtitle="Manage your personal contact information and GST billing details.">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <h3 className="font-display font-bold text-navy-900">Personal Details</h3>
          <div className="rounded-xl border border-purple-100 bg-lavender-50 p-3 text-sm flex items-center justify-between">
            <span className="text-slate-500 text-xs font-medium">SimplDSC Customer ID</span>
            <span className="font-mono font-bold text-purple-700 text-xs">{user.simplDscId}</span>
          </div>
          <PF label="Full Name" v={p.name} on={(e) => setP({ ...p, name: e.target.value })} error={errors.name} testId="pf-name" />
          <PF label="Mobile" v={`+91 ${user.mobile}`} disabled />
          <PF label="Email" v={p.email} on={(e) => setP({ ...p, email: e.target.value })} error={errors.email} testId="pf-email" />
          <PF
            label="PAN"
            v={p.profile.pan || ""}
            on={(e) => setP({ ...p, profile: { ...p.profile, pan: cleanPan(e.target.value) } })}
            error={errors.pan}
            testId="pf-pan"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <PF label="City" v={p.profile.city || ""} on={sf("city")} error={errors.city} testId="pf-city" />
            <PF label="State" v={p.profile.state || ""} on={sf("state")} error={errors.state} testId="pf-state" />
          </div>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 space-y-3 shadow-sm">
          <h3 className="font-display font-bold text-navy-900">GST & Billing Details</h3>
          <PF label="Business / Company Name" v={p.billing.businessName || ""} on={bf("businessName")} testId="pf-biz" />
          <PF
            label="GSTIN"
            v={p.billing.gstin || ""}
            on={(e) => setP({ ...p, billing: { ...p.billing, gstin: e.target.value.toUpperCase().slice(0, 15) } })}
            error={errors.gstin}
            testId="pf-gstin"
          />
          <PF label="Billing Address" v={p.billing.address || ""} on={bf("address")} testId="pf-billaddr" />
          <PF label="State" v={p.billing.state || ""} on={bf("state")} testId="pf-billstate" />
          <Button
            data-testid="pf-save"
            onClick={save}
            disabled={busy}
            className="w-full bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl mt-2"
          >
            {busy ? "Saving…" : "Save Changes"}
          </Button>
        </div>
      </div>
    </Section>
  );
}

const PF = ({ label, v, on, disabled, error, testId }) => (
  <div>
    <Label className="text-xs">{label}</Label>
    <Input
      data-testid={testId}
      value={v}
      onChange={on}
      disabled={disabled}
      className={`mt-1 ${disabled ? "bg-slate-50" : ""} ${error ? "border-rose-400" : ""}`}
    />
    {error && <p className="mt-1 text-[11px] text-rose-600 font-medium">{error}</p>}
  </div>
);

function NotificationsTab({ notifs, onReload }) {
  const [markingAll, setMarkingAll] = useState(false);
  const unreadItems = notifs.filter((n) => !n.read);

  const read = async (id) => {
    await api.post(`/customer/notifications/${id}/read`);
    onReload();
  };

  const markAllRead = async () => {
    if (!unreadItems.length || markingAll) return;
    setMarkingAll(true);
    try {
      await Promise.allSettled(unreadItems.map((n) => api.post(`/customer/notifications/${n.id}/read`)));
      toast.success("All notifications marked as read");
      onReload();
    } finally {
      setMarkingAll(false);
    }
  };

  return (
    <Section
      title="Notifications"
      subtitle="Updates about your order status, KYC verification, and invoices."
      action={
        unreadItems.length > 0 && (
          <Button
            size="sm"
            variant="outline"
            disabled={markingAll}
            onClick={markAllRead}
            className="rounded-xl text-xs"
          >
            {markingAll ? "Updating…" : `Mark all read (${unreadItems.length})`}
          </Button>
        )
      }
    >
      <div className="space-y-2.5">
        {notifs.map((n) => (
          <div
            key={n.id}
            onClick={() => !n.read && read(n.id)}
            data-testid={`notif-${n.id}`}
            className={`rounded-2xl border p-4 transition-colors ${
              n.read
                ? "border-slate-200 bg-white"
                : "border-purple-200 bg-purple-50/60 cursor-pointer hover:bg-purple-50"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                {!n.read && <span className="h-2 w-2 shrink-0 rounded-full bg-purple-600" />}
                <p className="font-semibold text-sm text-navy-900 truncate">{n.title}</p>
              </div>
              <span className="text-[11px] text-slate-400 shrink-0">{n.createdAt?.slice(0, 10)}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{n.message}</p>
          </div>
        ))}
        {notifs.length === 0 && <Empty text="No notifications yet." />}
      </div>
    </Section>
  );
}
