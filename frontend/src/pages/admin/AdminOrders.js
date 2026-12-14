import { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import api from "@/lib/api";
import { toast } from "sonner";
import { StatusBadge } from "@/components/StatusBadge";
import { OrderTimeline } from "@/components/OrderTimeline";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search, Eye } from "lucide-react";

const ORDER_STATUSES = ["Payment Pending", "Payment Successful", "Payment Failed", "Documents Pending", "Documents Received", "Under Verification", "Documents Verified", "Documents Rejected", "Re-upload Required", "DSC Processing", "DSC Ready", "Completed", "Cancelled", "Refunded"];
const STAGES = [
  "Application Created",
  "Documents Submitted",
  "Payment Successful",
  "Payment Unsuccessful",
  "Re-upload Document Required",
  "KYC Verification",
  "CA Submission",
  "CA Verification",
  "DSC Processing",
  "DSC Issued",
  "Token Dispatched",
  "Delivered",
  "Completed",
  "Refunded",
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("");
  const [focus, setFocus] = useState(null);
  const [params] = useSearchParams();

  const load = useCallback(async () => {
    const { data } = await api.get("/admin/orders", { params: { search, orderStatus: filter } });
    setOrders(data);
  }, [search, filter]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => { const f = params.get("focus"); if (f) setFocus(f); }, [params]);

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-navy-900 mb-4">Orders</h1>
      <div className="flex flex-wrap gap-3 mb-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input data-testid="orders-search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Order ID, SimplDSC ID, name, mobile" className="pl-9 bg-white" />
        </div>
        <Select value={filter || "all"} onValueChange={(v) => setFilter(v === "all" ? "" : v)}>
          <SelectTrigger data-testid="orders-filter" className="w-52 bg-white"><SelectValue placeholder="All statuses" /></SelectTrigger>
          <SelectContent><SelectItem value="all">All statuses</SelectItem>{ORDER_STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-400">
            <tr>{["SimplDSC ID", "Order ID", "Customer", "Product", "Amount", "Payment", "Order Status", ""].map((h) => <th key={h} className="px-4 py-3 whitespace-nowrap">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {orders.map((o) => (
              <tr key={o.orderId} data-testid={`order-row-${o.orderId}`} className="hover:bg-slate-50">
                <td className="px-4 py-3 font-mono text-xs text-purple-700 whitespace-nowrap">{o.simplDscId}</td>
                <td className="px-4 py-3 font-mono text-xs text-navy-900">{o.orderId}<div className="text-[10px] text-slate-400">{o.invoiceNo || "No invoice"}</div></td>
                <td className="px-4 py-3"><p className="font-medium text-navy-900">{o.customerName}</p><p className="text-xs text-slate-400">{o.mobile}</p></td>
                <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{o.productName}</td>
                <td className="px-4 py-3 font-semibold text-navy-900">₹{o.totalAmount}</td>
                <td className="px-4 py-3"><StatusBadge status={o.paymentStatus} /></td>
                <td className="px-4 py-3"><StatusBadge status={o.orderStatus} /></td>
                <td className="px-4 py-3"><Button size="sm" variant="outline" data-testid={`view-order-${o.orderId}`} onClick={() => setFocus(o.orderId)} className="rounded-lg"><Eye className="h-4 w-4" /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {orders.length === 0 && <p className="p-10 text-center text-slate-400">No orders found.</p>}
      </div>
      <OrderDetail orderId={focus} onClose={() => setFocus(null)} onReload={load} />
    </div>
  );
}

function OrderDetail({ orderId, onClose, onReload }) {
  const [d, setD] = useState(null);
  const [issuedDate, setIssuedDate] = useState("");
  const [caId, setCaId] = useState("");
  const load = useCallback(async () => {
    if (!orderId) { setD(null); return; }
    const { data } = await api.get(`/admin/orders/${orderId}`); setD(data);
    setCaId(data.order.caId || "");
    setIssuedDate(data.dsc?.issuedDate ? String(data.dsc.issuedDate).slice(0, 10) : "");
  }, [orderId]);
  useEffect(() => { load(); }, [load]);
  if (!orderId || !d) return null;
  const o = d.order;
  const isRefunded =
    o.orderStatus === "Refunded" ||
    o.paymentStatus === "Refunded" ||
    o.workflowStage === "Refunded";
  const isLockedAfterDelivery =
    isRefunded ||
    ["Delivered", "Completed"].includes(o.workflowStage) ||
    o.orderStatus === "Completed";

  const setWorkflowStage = async (workflowStage) => {
    if (isLockedAfterDelivery) {
      toast.error(isRefunded ? "Order is already Refunded and cannot be updated." : "Order is already Delivered and cannot be updated again.");
      return;
    }
    try {
      await api.put(`/admin/orders/${orderId}/status`, { workflowStage });
      toast.success("Workflow stage updated"); load(); onReload();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not update workflow stage");
    }
  };
  const setCA = async (nextCaId) => {
    if (isLockedAfterDelivery) return toast.error(isRefunded ? "Order is already Refunded." : "Order is already Delivered.");
    try {
      await api.put(`/admin/orders/${orderId}/ca`, { caId: nextCaId }); toast.success("CA assigned"); load(); onReload();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not assign CA");
    }
  };
  const issueDsc = async () => {
    if (isLockedAfterDelivery) return toast.error(isRefunded ? "Order is already Refunded." : "Order is already Delivered.");
    if (!issuedDate) return toast.error("Set issue date");
    try {
      await api.post(`/admin/orders/${orderId}/issue-dsc`, { issuedDate, caId: caId || o.caId });
      toast.success("DSC issued"); load(); onReload();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not issue DSC");
    }
  };
  const refund = async () => {
    if (isLockedAfterDelivery) return toast.error(isRefunded ? "Order is already Refunded." : "Order is already Delivered.");
    try {
      await api.post(`/admin/orders/${orderId}/refund`, { reason: "Admin refund" }); toast.success("Refunded"); load(); onReload();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not process refund");
    }
  };
  const genInvoice = async () => { const { data } = await api.post(`/admin/orders/${orderId}/manual-invoice`); toast.success(`Invoice ${data.invoiceNo} ready`); load(); onReload(); };

  return (
    <Dialog open={!!orderId} onOpenChange={(x) => !x && onClose()}>
      <DialogContent className="sm:max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl" data-testid="admin-order-detail">
        <DialogHeader><DialogTitle className="font-mono flex items-center gap-3">{o.orderId} <StatusBadge status={o.orderStatus} /></DialogTitle></DialogHeader>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Box title="Customer">
              <KV k="Name" v={o.customerName} /><KV k="Mobile" v={o.mobile} /><KV k="SimplDSC ID" v={o.simplDscId} mono /><KV k="Email" v={o.email || "—"} />
            </Box>
            <Box title="Order & Payment">
              <KV k="Product" v={o.productName} /><KV k="Amount" v={`₹${o.totalAmount}`} /><KV k="Payment" v={o.paymentStatus} /><KV k="Invoice" v={o.invoiceNo || "—"} mono />
              <KV k="Payment ID" v={o.cashfreePaymentId || o.paymentId || o.razorpayPaymentId || "—"} mono />
              {!o.invoiceNo && <Button size="sm" data-testid="gen-invoice-btn" onClick={genInvoice} className="mt-2 w-full rounded-lg bg-gradient-to-r from-purple-700 to-navy-800 text-white h-8">Generate Manual Invoice</Button>}
            </Box>
            <Box title="Certifying Authority">
              <Select value={o.caId || ""} onValueChange={setCA} disabled={isLockedAfterDelivery}>
                <SelectTrigger data-testid="assign-ca" className="mt-1"><SelectValue placeholder="Assign CA" /></SelectTrigger>
                <SelectContent>{d.cas.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
            </Box>
            <Box title="Documents">
              {d.documents.length === 0 && <p className="text-sm text-slate-400">No documents uploaded.</p>}
              {d.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between border-b border-slate-100 py-2 text-sm">
                  <div>
                    <p className="font-medium text-navy-800">{doc.documentType}</p>
                    <StatusBadge status={doc.verificationStatus} />
                  </div>
                  <a
                    href={`${api.defaults.baseURL}/admin/documents/${doc.id}/file?token=${encodeURIComponent(localStorage.getItem("sd_admin_token") || "")}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-purple-600 font-semibold px-2 hover:underline"
                  >
                    View
                  </a>
                </div>
              ))}
            </Box>
          </div>
          <div className="space-y-4">
            <Box title="Update Status">
              <Select value={isRefunded ? "Refunded" : (o.workflowStage || "")} onValueChange={setWorkflowStage} disabled={isLockedAfterDelivery}>
                <SelectTrigger data-testid="set-workflow-stage" className="text-xs"><SelectValue placeholder="Workflow stage" /></SelectTrigger>
                <SelectContent>{STAGES.filter((s) => s !== "Refunded" || isRefunded).map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
              </Select>
              {isLockedAfterDelivery && (
                <p className={`mt-1.5 text-[11px] font-medium rounded-lg px-2.5 py-1.5 border ${
                  isRefunded
                    ? "text-rose-700 bg-rose-50 border-rose-200"
                    : "text-emerald-700 bg-emerald-50 border-emerald-200"
                }`}>
                  {isRefunded
                    ? "Order refunded — dropdown is locked and cannot be updated again."
                    : "Order delivered — dropdown is locked and cannot be updated again."}
                </p>
              )}
            </Box>
            <Box title="Issue DSC">
              <FieldS label="Issue Date" type="date" v={issuedDate} on={setIssuedDate} disabled={isLockedAfterDelivery} testId="issue-date" />
              <Button data-testid="issue-dsc-btn" disabled={isLockedAfterDelivery} onClick={issueDsc} className="mt-2 w-full bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl">Issue DSC</Button>
            </Box>
            <Box title="Timeline"><OrderTimeline currentStage={o.workflowStage} orderStatus={o.orderStatus} paymentStatus={o.paymentStatus} /></Box>
            {o.refundRequested && o.orderStatus !== "Refunded" && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                <p className="font-semibold">Client Refund Requested</p>
                <p className="mt-0.5 text-amber-800">{o.refundRequestReason || "Customer requested a refund."}</p>
              </div>
            )}
            {!isLockedAfterDelivery && o.paymentStatus === "Payment Successful" && <Button data-testid="refund-btn" variant="outline" onClick={refund} className="w-full text-rose-600 rounded-xl">Process Refund</Button>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
const Box = ({ title, children }) => (<div className="rounded-xl border border-slate-200 p-4"><h4 className="font-semibold text-navy-900 text-sm mb-2">{title}</h4><div className="space-y-1 text-sm">{children}</div></div>);
const KV = ({ k, v, mono }) => (<div className="flex justify-between"><span className="text-slate-400">{k}</span><span className={`font-medium text-navy-800 ${mono ? "font-mono text-xs" : ""}`}>{v}</span></div>);
const FieldS = ({ label, v, on, disabled, type = "text", testId }) => (<div><Label className="text-[11px]">{label}</Label><Input data-testid={testId} type={type} value={v} disabled={disabled} onChange={(e) => on(e.target.value)} className="mt-0.5 h-9 text-xs" /></div>);
