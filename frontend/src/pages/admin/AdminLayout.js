import { useState, useEffect } from "react";
import { Outlet, useNavigate, useLocation, Navigate, Link } from "react-router-dom";
import { useAdminAuth } from "@/context/AdminAuthContext";
import { Logo } from "@/components/Logo";
import { CompanyAttribution } from "@/components/CompanyAttribution";
import { Input } from "@/components/ui/input";
import api from "@/lib/api";
import {
  LayoutDashboard, ShoppingCart, Users, FileCheck2, ShieldCheck, Package,
  MessageSquare, Settings2, LogOut, Search, Menu, Bell, Handshake, CreditCard, BookOpen,
} from "lucide-react";

const NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { to: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/documents", label: "Documents", icon: FileCheck2 },
  { to: "/admin/dscs", label: "DSC & Expiry", icon: ShieldCheck },
  { to: "/admin/catalog", label: "Catalog", icon: Package },
  { to: "/admin/blogs", label: "Blog & SEO", icon: BookOpen },
  { to: "/admin/leads", label: "Leads & Support", icon: MessageSquare },
  { to: "/admin/partners", label: "Partners", icon: Handshake },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/system", label: "System", icon: Settings2 },
];

export default function AdminLayout() {
  const { admin, loading, logout } = useAdminAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [notifs, setNotifs] = useState([]);

  useEffect(() => { if (admin) api.get("/admin/notifications").then((r) => setNotifs(r.data)); }, [admin, loc.pathname]);

  useEffect(() => {
    if (!q || q.length < 2) { setResults(null); return; }
    const t = setTimeout(async () => {
      try { const { data } = await api.get("/admin/search", { params: { q } }); setResults(data); } catch (e) {}
    }, 300);
    return () => clearTimeout(t);
  }, [q]);

  const handleLogout = () => {
    logout();
    nav("/admin/login");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading…</div>;
  if (!admin) return <Navigate to="/admin/login" replace />;

  const active = (n) =>
    n.exact
      ? loc.pathname === n.to || loc.pathname === `${n.to}/dashboard`
      : loc.pathname.startsWith(n.to);

  const roleLabel = (admin.role || "admin").replace(/_/g, " ");
  const adminInitial = (admin.name || admin.email || "A").trim().charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="flex">
        {open && (
          <div
            aria-hidden="true"
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-20 bg-navy-950/60 backdrop-blur-[2px] lg:hidden"
          />
        )}

        <aside
          className={`fixed lg:sticky top-0 z-30 flex h-screen supports-[height:100dvh]:h-[100dvh] w-64 shrink-0 flex-col overflow-hidden dark-mesh text-slate-300 p-4 transition-transform duration-200 ${
            open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
          }`}
        >
          <div className="px-2 pt-2 pb-1 shrink-0">
            <Link to="/" data-testid="admin-logo-link" className="inline-block transition-opacity hover:opacity-90">
              <Logo dark />
            </Link>
            <CompanyAttribution variant="sidebar" className="mt-2.5 !border-white/10 text-left text-slate-400" />
          </div>

          <nav className="mt-3 flex-1 min-h-0 space-y-1 overflow-y-auto dark-scrollbar pr-1">
            {NAV.map((n) => (
              <button
                key={n.to}
                data-testid={`admin-nav-${n.label.toLowerCase().replace(/\s+|&/g, "-")}`}
                onClick={() => {
                  nav(n.to);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                  active(n)
                    ? "bg-purple-600 text-white shadow-sm shadow-purple-950/40"
                    : "text-slate-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                <n.icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{n.label}</span>
              </button>
            ))}
          </nav>

          <div className="mt-3 pt-3 border-t border-white/10 space-y-2.5 shrink-0">
            <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-purple-400/25 bg-purple-500/20 text-xs font-bold text-lavender-200">
                {adminInitial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-white" title={admin.email}>
                  {admin.email}
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-[11px] font-medium capitalize text-lavender-200">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                  <span className="truncate">{roleLabel}</span>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              data-testid="admin-logout"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 transition-colors hover:border-rose-500/35 hover:bg-rose-500/20 hover:text-rose-200"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </aside>

        <div className="flex-1 min-w-0">
          <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b bg-white px-4 sm:px-6">
            <button aria-label="Toggle admin navigation" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-purple-50 lg:hidden" onClick={() => setOpen(!open)}><Menu className="h-5 w-5" /></button>
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <Input data-testid="admin-global-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search SimplDSC ID, order, customer…" className="pl-9 h-10 bg-slate-50" />
              {results && (
                <div className="absolute top-12 left-0 right-0 z-40 rounded-xl border bg-white shadow-xl p-2 max-h-96 overflow-y-auto">
                  <SearchGroup title="Orders" items={results.orders} render={(o) => o.orderId + " · " + o.customerName} onClick={(o) => { nav(`/admin/orders?focus=${o.orderId}`); setQ(""); }} />
                  <SearchGroup title="Customers" items={results.customers} render={(c) => c.name + " · " + c.simplDscId} onClick={(c) => { nav(`/admin/customers?focus=${c.id}`); setQ(""); }} />
                  <SearchGroup title="DSCs" items={results.dscs} render={(d) => d.simplDscId + " · " + d.dscType} onClick={() => { nav("/admin/dscs"); setQ(""); }} />
                  {results.orders.length + results.customers.length + results.dscs.length === 0 && <p className="p-3 text-sm text-slate-400">No results</p>}
                </div>
              )}
            </div>
            <CompanyAttribution variant="badge" className="hidden lg:inline-flex shrink-0" />
            <button className="relative p-2" data-testid="admin-notif-bell"><Bell className="h-5 w-5 text-navy-700" />{notifs.length > 0 && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-rose-500" />}</button>
          </header>
          <main className="p-4 sm:p-6"><Outlet /></main>
        </div>
      </div>
    </div>
  );
}
const SearchGroup = ({ title, items, render, onClick }) => items.length ? (
  <div className="mb-1">
    <p className="px-2 py-1 text-[11px] font-semibold uppercase text-slate-400">{title}</p>
    {items.map((it, i) => <button key={i} onClick={() => onClick(it)} className="block w-full text-left rounded-lg px-2 py-1.5 text-sm hover:bg-purple-50 text-navy-800">{render(it)}</button>)}
  </div>
) : null;
