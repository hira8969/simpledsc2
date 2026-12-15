import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "@/lib/api";
import { StatusBadge } from "@/components/StatusBadge";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import {
  Users,
  ShoppingCart,
  Clock,
  CreditCard,
  FileWarning,
  XCircle,
  Search,
  Cpu,
  PackageCheck,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Handshake,
  Mail,
  LifeBuoy,
  IndianRupee,
  TrendingUp,
  ArrowUpRight,
  Layers,
  Award,
  Activity,
} from "lucide-react";

const RANGE_OPTIONS = [
  { key: "7d", label: "7 Days", days: 7 },
  { key: "30d", label: "30 Days", days: 30 },
  { key: "90d", label: "90 Days", days: 90 },
  { key: "180d", label: "6 Months", days: 180 },
];

const PIPELINE_META = [
  { key: "paymentPending", label: "Payment Pending", short: "Pay Pending", icon: CreditCard, color: "#F59E0B", badge: "bg-amber-100 text-amber-700", to: "/admin/orders" },
  { key: "documentsPending", label: "Documents Pending", short: "Docs Queue", icon: FileWarning, color: "#3B82F6", badge: "bg-blue-100 text-blue-700", to: "/admin/documents" },
  { key: "underVerification", label: "Under Verification", short: "KYC Verify", icon: Search, color: "#6366F1", badge: "bg-indigo-100 text-indigo-700", to: "/admin/documents" },
  { key: "documentsRejected", label: "Docs Rejected", short: "Re-upload", icon: XCircle, color: "#F43F5E", badge: "bg-rose-100 text-rose-700", to: "/admin/documents" },
  { key: "dscProcessing", label: "DSC Processing", short: "Processing", icon: Cpu, color: "#8545D4", badge: "bg-purple-100 text-purple-700", to: "/admin/orders" },
  { key: "dscReady", label: "DSC Ready", short: "DSC Ready", icon: PackageCheck, color: "#14B8A6", badge: "bg-teal-100 text-teal-700", to: "/admin/orders" },
  { key: "completedOrders", label: "Completed", short: "Completed", icon: CheckCircle2, color: "#10B981", badge: "bg-emerald-100 text-emerald-700", to: "/admin/orders" },
];

const SERVICE_QUEUES = [
  { key: "expiringDscs", label: "Expiring DSCs (15d)", icon: AlertTriangle, badge: "bg-amber-100 text-amber-700", to: "/admin/dscs" },
  { key: "renewalPending", label: "Renewal Pending", icon: RefreshCw, badge: "bg-purple-100 text-purple-700", to: "/admin/dscs" },
  { key: "supportTickets", label: "Open Support Tickets", icon: LifeBuoy, badge: "bg-rose-100 text-rose-700", to: "/admin/leads" },
  { key: "partnershipLeads", label: "Partner Applications", icon: Handshake, badge: "bg-indigo-100 text-indigo-700", to: "/admin/partners" },
  { key: "contactEnquiries", label: "Contact Enquiries", icon: Mail, badge: "bg-sky-100 text-sky-700", to: "/admin/leads" },
];

function formatCompactINR(val) {
  const num = Number(val) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `₹${(num / 1000).toFixed(num >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(num)}`;
}

function formatINR(val) {
  return `₹${(Number(val) || 0).toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
}

function toLocalDayKey(dateInput) {
  if (!dateInput) return null;
  const d = new Date(dateInput);
  if (Number.isNaN(d.getTime())) return null;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatShortDate(dayKey) {
  const [y, m, d] = dayKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
}

function TrendTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  const row = payload[0]?.payload;
  if (!row) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-navy-950/95 px-3.5 py-2.5 text-xs text-white shadow-xl">
      <p className="font-semibold text-lavender-200 mb-1.5">{row.fullLabel || label}</p>
      <div className="space-y-1">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-purple-400" />
            Revenue
          </span>
          <span className="font-mono font-semibold text-white">{formatINR(row.revenue)}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-sky-400" />
            Total Orders
          </span>
          <span className="font-mono font-semibold text-white">{row.orders}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5 text-slate-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400" />
            Paid Orders
          </span>
          <span className="font-mono font-semibold text-emerald-300">{row.paidOrders}</span>
        </div>
      </div>
    </div>
  );
}

function PipelineTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const item = payload[0]?.payload;
  if (!item) return null;
  return (
    <div className="rounded-xl border border-slate-200 bg-navy-950/95 px-3.5 py-2 text-xs text-white shadow-xl">
      <p className="font-semibold text-white">{item.label}</p>
      <p className="mt-0.5 text-slate-300">
        Orders in stage: <span className="font-mono font-bold text-lavender-200">{item.count}</span>
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [payments, setPayments] = useState([]);
  const [analyticsData, setAnalyticsData] = useState(null);
  const [expiryBuckets, setExpiryBuckets] = useState({ in15: [], in30: [], in60: [], expired: [] });
  const [range, setRange] = useState("30d");
  const [trendMode, setTrendMode] = useState("revenue");
  const [expiryTab, setExpiryTab] = useState("in15");
  const [refreshing, setRefreshing] = useState(false);

  const nav = useNavigate();

  const loadDashboard = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const [dashRes, expRes, ordRes, payRes, anaRes] = await Promise.allSettled([
        api.get("/admin/dashboard"),
        api.get("/admin/expiry-dashboard"),
        api.get("/admin/orders"),
        api.get("/admin/payments"),
        api.get("/admin/analytics"),
      ]);

      if (dashRes.status === "fulfilled") setStats(dashRes.value.data);
      if (expRes.status === "fulfilled") {
        const d = expRes.value.data || {};
        setExpiryBuckets({
          in15: d.in15 || [],
          in30: d.in30 || [],
          in60: d.in60 || [],
          expired: d.expired || [],
        });
      }
      if (ordRes.status === "fulfilled" && Array.isArray(ordRes.value.data)) {
        setOrders(ordRes.value.data);
      }
      if (payRes.status === "fulfilled" && Array.isArray(payRes.value.data)) {
        setPayments(payRes.value.data);
      }
      if (anaRes.status === "fulfilled") {
        setAnalyticsData(anaRes.value.data);
      }
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard(false);
  }, [loadDashboard]);

  // Build time-series trend data for selected range
  const { trendSeries, periodRevenue, periodOrders, periodPaidOrders } = useMemo(() => {
    const selected = RANGE_OPTIONS.find((r) => r.key === range) || RANGE_OPTIONS[1];
    const totalDays = selected.days;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Group daily for <= 30d, or weekly buckets for 90d / 180d so chart stays clean & readable
    const bucketSize = totalDays <= 30 ? 1 : totalDays <= 90 ? 3 : 7;
    const buckets = [];
    const dayToBucketIdx = new Map();

    const startDay = new Date(today);
    startDay.setDate(today.getDate() - (totalDays - 1));

    let cur = new Date(startDay);
    while (cur <= today) {
      const bStart = new Date(cur);
      const bEnd = new Date(cur);
      bEnd.setDate(bEnd.getDate() + bucketSize - 1);
      if (bEnd > today) bEnd.setTime(today.getTime());

      const startKey = toLocalDayKey(bStart);
      const endKey = toLocalDayKey(bEnd);
      const idx = buckets.length;

      const dIter = new Date(bStart);
      while (dIter <= bEnd) {
        dayToBucketIdx.set(toLocalDayKey(dIter), idx);
        dIter.setDate(dIter.getDate() + 1);
      }

      const shortLabel = formatShortDate(startKey);
      const fullLabel =
        bucketSize === 1
          ? bStart.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
          : `${formatShortDate(startKey)} – ${formatShortDate(endKey)}`;

      buckets.push({
        label: shortLabel,
        fullLabel,
        revenue: 0,
        orders: 0,
        paidOrders: 0,
      });

      cur.setDate(cur.getDate() + bucketSize);
    }

    let revSum = 0;
    let ordSum = 0;
    let paidSum = 0;

    // Prefer actual successful payment timestamps for revenue; fall back to paid orders if payments list is empty
    const hasSuccessfulPayments = payments.some((p) => p.status === "Successful");

    if (hasSuccessfulPayments) {
      for (const p of payments) {
        if (p.status !== "Successful") continue;
        const key = toLocalDayKey(p.createdAt);
        if (key && dayToBucketIdx.has(key)) {
          const amt = Number(p.amount) || 0;
          buckets[dayToBucketIdx.get(key)].revenue += amt;
          revSum += amt;
        }
      }
    }

    for (const o of orders) {
      const key = toLocalDayKey(o.createdAt);
      if (key && dayToBucketIdx.has(key)) {
        const idx = dayToBucketIdx.get(key);
        buckets[idx].orders += 1;
        ordSum += 1;
        const isPaid = o.paymentStatus === "Payment Successful";
        if (isPaid) {
          buckets[idx].paidOrders += 1;
          paidSum += 1;
          if (!hasSuccessfulPayments) {
            const amt = Number(o.totalAmount) || 0;
            buckets[idx].revenue += amt;
            revSum += amt;
          }
        }
      }
    }

    return {
      trendSeries: buckets.map((b) => ({ ...b, revenue: Math.round(b.revenue) })),
      periodRevenue: Math.round(revSum),
      periodOrders: ordSum,
      periodPaidOrders: paidSum,
    };
  }, [orders, payments, range]);

  // Fulfillment pipeline bar data
  const pipelineSeries = useMemo(() => {
    if (!stats) return [];
    return PIPELINE_META.map((m) => ({
      ...m,
      count: Number(stats[m.key]) || 0,
    }));
  }, [stats]);

  // Payment & order health donut breakdown
  const paymentDonut = useMemo(() => {
    if (!stats) return { data: [], paidCount: 0, paidRate: 0, aov: 0 };
    const total = Number(stats.totalOrders) || orders.length || 0;
    const payPending = Number(stats.paymentPending) || 0;

    let paidCount = 0;
    let cancelledOrFailed = 0;

    if (orders.length > 0) {
      for (const o of orders) {
        if (o.paymentStatus === "Payment Successful" && o.orderStatus !== "Refunded" && o.orderStatus !== "Cancelled") {
          paidCount += 1;
        } else if (
          o.paymentStatus === "Failed" ||
          o.paymentStatus === "Payment Failed" ||
          o.orderStatus === "Cancelled" ||
          o.orderStatus === "Refunded"
        ) {
          cancelledOrFailed += 1;
        }
      }
    } else if (analyticsData) {
      paidCount = Number(analyticsData.paidOrders) || 0;
      cancelledOrFailed = Math.max(0, total - paidCount - payPending);
    } else {
      paidCount = Math.max(0, total - payPending);
    }

    const pendingCount = orders.length > 0
      ? Math.max(0, orders.length - paidCount - cancelledOrFailed)
      : payPending;

    const denom = paidCount + pendingCount + cancelledOrFailed;
    const paidRate = denom > 0 ? Math.round((paidCount / denom) * 100) : 0;
    const aov = paidCount > 0 ? Math.round((Number(stats.totalRevenue) || 0) / paidCount) : 0;

    const data = [
      { name: "Paid & Active", value: paidCount, color: "#10B981" },
      { name: "Payment Pending", value: pendingCount, color: "#F59E0B" },
      { name: "Failed / Refunded", value: cancelledOrFailed, color: "#F43F5E" },
    ].filter((d) => d.value > 0);

    return { data, paidCount, pendingCount, cancelledOrFailed, paidRate, aov };
  }, [stats, orders, analyticsData]);

  // Top DSC products breakdown
  const topProducts = useMemo(() => {
    const map = new Map();
    for (const o of orders) {
      const name = o.productName || "DSC Certificate";
      const cur = map.get(name) || { name, count: 0, revenue: 0 };
      cur.count += 1;
      if (o.paymentStatus === "Payment Successful" && o.orderStatus !== "Refunded") {
        cur.revenue += Number(o.totalAmount) || 0;
      }
      map.set(name, cur);
    }
    let list = Array.from(map.values()).sort((a, b) => b.count - a.count).slice(0, 5);
    if (list.length === 0 && analyticsData?.topProducts?.length) {
      list = analyticsData.topProducts.slice(0, 5).map((p) => ({
        name: p.name,
        count: p.count,
        revenue: 0,
      }));
    }
    const maxCount = list.reduce((m, x) => Math.max(m, x.count), 1);
    return list.map((item) => ({
      ...item,
      pct: Math.max(8, Math.round((item.count / maxCount) * 100)),
    }));
  }, [orders, analyticsData]);

  if (!stats) {
    return (
      <div className="space-y-5 animate-pulse">
        <div className="h-8 w-56 rounded-xl bg-slate-200" />
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-32 rounded-2xl bg-slate-200/80" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-8 h-80 rounded-2xl bg-slate-200/80" />
          <div className="lg:col-span-4 h-80 rounded-2xl bg-slate-200/80" />
        </div>
      </div>
    );
  }

  const actionNeeded =
    (Number(stats.documentsPending) || 0) +
    (Number(stats.underVerification) || 0) +
    (Number(stats.dscProcessing) || 0) +
    (Number(stats.supportTickets) || 0);

  const selectedRangeLabel = RANGE_OPTIONS.find((r) => r.key === range)?.label || "30 Days";
  const activeExpiryList = expiryBuckets[expiryTab] || [];

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-900">Analytics Dashboard</h1>
          <p className="text-sm text-slate-500">
            Visual summary of revenue, order fulfilment pipeline, products, and DSC renewals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {RANGE_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setRange(opt.key)}
                className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  range === opt.key
                    ? "bg-purple-600 text-white shadow-sm"
                    : "text-slate-600 hover:bg-slate-100 hover:text-navy-900"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => loadDashboard(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-navy-800 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? "animate-spin text-purple-600" : "text-slate-500"}`} />
            Refresh
          </button>
        </div>
      </div>

      {/* Top Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Total Revenue Hero Card */}
        <button
          type="button"
          onClick={() => nav("/admin/payments")}
          className="group relative overflow-hidden rounded-2xl dark-mesh p-5 text-left text-white shadow-md transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-lavender-200">
              Total Revenue
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-lavender-200">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-2.5 font-display text-3xl font-extrabold tracking-tight text-white">
            {formatINR(stats.totalRevenue)}
          </p>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-300">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-300">
              <TrendingUp className="h-3 w-3" />
              {formatINR(periodRevenue)} ({selectedRangeLabel})
            </span>
            {paymentDonut.aov > 0 && (
              <span className="text-[11px] text-lavender-200">AOV {formatINR(paymentDonut.aov)}</span>
            )}
          </div>
        </button>

        {/* Total Orders */}
        <button
          type="button"
          data-testid="stat-totalOrders"
          onClick={() => nav("/admin/orders")}
          className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-purple-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Orders
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShoppingCart className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <p className="font-display text-3xl font-extrabold text-navy-900">{stats.totalOrders}</p>
            <span className="text-xs font-semibold text-emerald-600">
              +{periodOrders} in {selectedRangeLabel}
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              <strong className="text-navy-800">{stats.completedOrders}</strong> completed
            </span>
            <span className="inline-flex items-center gap-0.5 font-semibold text-purple-600 group-hover:translate-x-0.5 transition-transform">
              View all <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>

        {/* Active / Pending Pipeline */}
        <button
          type="button"
          data-testid="stat-pendingOrders"
          onClick={() => nav("/admin/orders")}
          className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-amber-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              In-Progress Orders
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <p className="font-display text-3xl font-extrabold text-navy-900">{stats.pendingOrders}</p>
            <span className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-semibold text-amber-700">
              {actionNeeded} need action
            </span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              <strong className="text-navy-800">{stats.dscReady}</strong> DSC ready
            </span>
            <span>
              <strong className="text-navy-800">{stats.underVerification}</strong> in KYC
            </span>
          </div>
        </button>

        {/* Total Customers */}
        <button
          type="button"
          data-testid="stat-totalCustomers"
          onClick={() => nav("/admin/customers")}
          className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition-all hover:border-purple-300 hover:shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Customers
            </span>
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2.5 flex items-baseline gap-2.5">
            <p className="font-display text-3xl font-extrabold text-navy-900">{stats.totalCustomers}</p>
            <span className="text-xs font-medium text-slate-500">registered accounts</span>
          </div>
          <div className="mt-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              <strong className="text-amber-600">{stats.expiringDscs}</strong> DSCs expiring soon
            </span>
            <span className="inline-flex items-center gap-0.5 font-semibold text-purple-600 group-hover:translate-x-0.5 transition-transform">
              Directory <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </div>
        </button>
      </div>

      {/* Primary Charts Row: Revenue/Order Trend + Payment Conversion Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Revenue & Orders Trend Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900 flex items-center gap-2">
                <Activity className="h-4 w-4 text-purple-600" />
                {trendMode === "revenue" ? "Revenue Trend" : "Order Volume Trend"} ({selectedRangeLabel})
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {trendMode === "revenue"
                  ? `${formatINR(periodRevenue)} collected across ${periodPaidOrders} paid orders in this period`
                  : `${periodOrders} total orders (${periodPaidOrders} paid) placed in this period`}
              </p>
            </div>

            <div className="inline-flex items-center rounded-xl bg-slate-100 p-1 self-start">
              <button
                type="button"
                onClick={() => setTrendMode("revenue")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  trendMode === "revenue" ? "bg-white text-purple-700 shadow-sm" : "text-slate-600 hover:text-navy-900"
                }`}
              >
                Revenue (₹)
              </button>
              <button
                type="button"
                onClick={() => setTrendMode("orders")}
                className={`rounded-lg px-3 py-1 text-xs font-semibold transition-colors ${
                  trendMode === "orders" ? "bg-white text-sky-700 shadow-sm" : "text-slate-600 hover:text-navy-900"
                }`}
              >
                Orders (#)
              </button>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendSeries} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6F32B5" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#6F32B5" stopOpacity={0.01} />
                  </linearGradient>
                  <linearGradient id="ordGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284C7" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#0284C7" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={22}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                  width={52}
                  allowDecimals={false}
                  tickFormatter={(v) => (trendMode === "revenue" ? formatCompactINR(v) : v)}
                />
                <Tooltip content={<TrendTooltip />} />
                {trendMode === "revenue" ? (
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#6F32B5"
                    strokeWidth={2.5}
                    fill="url(#revGrad)"
                    activeDot={{ r: 5, fill: "#6F32B5", stroke: "#FFFFFF", strokeWidth: 2 }}
                  />
                ) : (
                  <>
                    <Area
                      type="monotone"
                      dataKey="orders"
                      stroke="#0284C7"
                      strokeWidth={2.5}
                      fill="url(#ordGrad)"
                      activeDot={{ r: 5, fill: "#0284C7", stroke: "#FFFFFF", strokeWidth: 2 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="paidOrders"
                      stroke="#10B981"
                      strokeWidth={2}
                      fillOpacity={0}
                      strokeDasharray="4 4"
                    />
                  </>
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Payment & Order Health Donut */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="font-display text-base font-bold text-navy-900">Payment Conversion</h2>
            <p className="text-xs text-slate-500 mt-0.5">Share of paid vs pending & dropped orders</p>
          </div>

          {paymentDonut.data.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-12">
              No order payment data yet.
            </div>
          ) : (
            <>
              <div className="relative h-52 w-full my-2">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={paymentDonut.data}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={80}
                      paddingAngle={3}
                      strokeWidth={0}
                    >
                      {paymentDonut.data.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} orders`, name]}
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
                    {paymentDonut.paidRate}%
                  </span>
                  <span className="text-[11px] font-medium text-slate-500">Paid Rate</span>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-slate-100">
                {[
                  { label: "Paid & Active", count: paymentDonut.paidCount, color: "bg-emerald-500" },
                  { label: "Payment Pending", count: paymentDonut.pendingCount, color: "bg-amber-500" },
                  { label: "Failed / Refunded", count: paymentDonut.cancelledOrFailed, color: "bg-rose-500" },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-600">
                      <span className={`h-2.5 w-2.5 rounded-full ${row.color}`} />
                      {row.label}
                    </span>
                    <span className="font-mono font-bold text-navy-900">{row.count}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Secondary Charts Row: Order Fulfillment Stage BarChart + Top Products */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Order Fulfillment Pipeline Bar Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900 flex items-center gap-2">
                <Layers className="h-4 w-4 text-purple-600" />
                Order Fulfilment Pipeline
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Current order count at each DSC processing stage — spot bottlenecks instantly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => nav("/admin/orders")}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 shrink-0"
            >
              Manage Orders →
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineSeries} margin={{ top: 8, right: 8, left: -16, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                <XAxis
                  dataKey="short"
                  tick={{ fontSize: 11, fill: "#475569", fontWeight: 500 }}
                  axisLine={false}
                  tickLine={false}
                  interval={0}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: "#64748B" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<PipelineTooltip />} cursor={{ fill: "#F8FAFC" }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={42}>
                  {pipelineSeries.map((entry) => (
                    <Cell key={entry.key} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Selling DSC Products */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900 flex items-center gap-2">
                <Award className="h-4 w-4 text-purple-600" />
                Top DSC Products
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Most ordered certificates by volume & revenue</p>
            </div>
            <button
              type="button"
              onClick={() => nav("/admin/catalog")}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 shrink-0"
            >
              Catalog →
            </button>
          </div>

          {topProducts.length === 0 ? (
            <div className="flex-1 flex items-center justify-center text-sm text-slate-400 py-10">
              No product orders recorded yet.
            </div>
          ) : (
            <div className="space-y-3.5 flex-1 flex flex-col justify-center">
              {topProducts.map((prod, idx) => (
                <div key={prod.name} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-navy-900 truncate" title={prod.name}>
                      <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-purple-50 text-[11px] font-bold text-purple-700 mr-2">
                        {idx + 1}
                      </span>
                      {prod.name}
                    </span>
                    <span className="shrink-0 font-mono text-slate-600">
                      <strong className="text-navy-900">{prod.count}</strong> orders
                      {prod.revenue > 0 ? ` · ${formatCompactINR(prod.revenue)}` : ""}
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-600 to-indigo-500 transition-all duration-500"
                      style={{ width: `${prod.pct}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Clickable Stage & Service Queue Pills (preserves all stat-* testids) */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <h2 className="font-display text-base font-bold text-navy-900">Quick Operational Queues</h2>
            <p className="text-xs text-slate-500">Click any queue to jump directly to its management view.</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PIPELINE_META.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`stat-${item.key}`}
                onClick={() => nav(item.to)}
                className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-3 text-left transition-all hover:border-purple-300 hover:bg-white hover:shadow-sm"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.badge}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold leading-tight text-navy-900">
                    {stats[item.key]}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-500" title={item.label}>
                    {item.label}
                  </p>
                </div>
              </button>
            );
          })}

          {SERVICE_QUEUES.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.key}
                type="button"
                data-testid={`stat-${item.key}`}
                onClick={() => nav(item.to)}
                className="flex items-center gap-3 rounded-xl border border-slate-200/90 bg-slate-50/60 p-3 text-left transition-all hover:border-purple-300 hover:bg-white hover:shadow-sm"
              >
                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.badge}`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-lg font-extrabold leading-tight text-navy-900">
                    {stats[item.key]}
                  </p>
                  <p className="truncate text-[11px] font-medium text-slate-500" title={item.label}>
                    {item.label}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Row: Recent Orders + DSC Expiry Radar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Orders */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-navy-900">Recent Orders</h2>
              <p className="text-xs text-slate-500">Latest customer applications and live status</p>
            </div>
            <button
              type="button"
              onClick={() => nav("/admin/orders")}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800"
            >
              View All →
            </button>
          </div>

          {orders.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">No orders placed yet.</p>
          ) : (
            <div className="divide-y divide-slate-100">
              {orders.slice(0, 6).map((o) => (
                <button
                  key={o.orderId}
                  type="button"
                  onClick={() => nav(`/admin/orders?focus=${o.orderId}`)}
                  className="flex w-full flex-wrap sm:flex-nowrap items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-xl text-left transition-colors hover:bg-slate-50"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-semibold text-purple-700">{o.orderId}</span>
                      <span className="text-xs font-semibold text-navy-900 truncate">{o.customerName}</span>
                    </div>
                    <p className="text-xs text-slate-500 truncate mt-0.5">
                      {o.productName} · {o.createdAt?.slice(0, 10)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="font-mono text-xs font-bold text-navy-900">
                      {formatINR(o.totalAmount)}
                    </span>
                    <StatusBadge status={o.orderStatus} />
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* DSC Expiry Radar */}
        <div className="lg:col-span-5 rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5 shadow-sm flex flex-col">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="font-display text-base font-bold text-navy-900 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
              DSC Expiry Radar
            </h2>
            <button
              type="button"
              onClick={() => nav("/admin/dscs")}
              className="text-xs font-semibold text-purple-600 hover:text-purple-800 shrink-0"
            >
              Manage →
            </button>
          </div>

          <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-white p-1 border border-amber-200/70 mb-3.5">
            {[
              { key: "in15", label: "15 Days", count: expiryBuckets.in15.length },
              { key: "in30", label: "30 Days", count: expiryBuckets.in30.length },
              { key: "in60", label: "60 Days", count: expiryBuckets.in60.length },
              { key: "expired", label: "Expired", count: expiryBuckets.expired.length },
            ].map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setExpiryTab(tab.key)}
                className={`rounded-lg py-1.5 px-1 text-center transition-colors ${
                  expiryTab === tab.key
                    ? "bg-amber-500 text-white font-bold shadow-sm"
                    : "text-slate-600 hover:bg-amber-50"
                }`}
              >
                <span className="block font-display text-sm font-extrabold leading-none">{tab.count}</span>
                <span className="block text-[10px] mt-0.5">{tab.label}</span>
              </button>
            ))}
          </div>

          {activeExpiryList.length === 0 ? (
            <div className="flex-1 flex items-center justify-center rounded-xl border border-dashed border-amber-200 bg-white/70 p-6 text-center text-xs text-slate-500">
              No certificates in this expiry window.
            </div>
          ) : (
            <div className="space-y-2 flex-1">
              {activeExpiryList.slice(0, 5).map((d) => (
                <div
                  key={d.id || `${d.simplDscId}-${d.expiryDate}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-amber-100 bg-white px-3 py-2.5 text-xs shadow-sm"
                >
                  <div className="min-w-0">
                    <p className="font-mono font-semibold text-purple-700 truncate">{d.simplDscId}</p>
                    <p className="text-slate-600 truncate">{d.dscType}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-amber-50 border border-amber-200 px-2 py-1 font-mono text-[11px] font-semibold text-amber-800">
                    {d.expiryDate?.slice(0, 10) || "—"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
