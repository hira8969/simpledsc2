import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { FileText, Download, Wrench, PlayCircle, ArrowRight, BookOpen } from "lucide-react";

const RES = [
  { icon: FileText, title: "DSC User Guide", desc: "Step-by-step guide to using your Digital Signature Certificate.", to: "/class-3-dsc" },
  { icon: Download, title: "Installation Guide", desc: "How to install token drivers (ePass2003 / ProxKey).", to: "/dsc-usb-token" },
  { icon: Wrench, title: "DSC Renewal & Troubleshooting", desc: "Renew expiring certificates and resolve common token/browser issues.", to: "/dsc-renewal" },
  { icon: PlayCircle, title: "Blog & Video Tutorials", desc: "Read walkthroughs for setup, GST, MCA, ITR, and PDF signing.", to: "/blog" },
];

const GUIDES = [
  { label: "Class 3 DSC Guide", to: "/class-3-dsc" },
  { label: "Individual DSC", to: "/individual-dsc" },
  { label: "Organization DSC", to: "/organization-dsc" },
  { label: "DGFT & ICEGATE DSC", to: "/dgft-dsc" },
  { label: "DSC Renewal", to: "/dsc-renewal" },
  { label: "DSC for GST", to: "/dsc-for-gst" },
  { label: "DSC for Income Tax", to: "/dsc-for-income-tax" },
  { label: "DSC for MCA / ROC", to: "/dsc-for-mca" },
  { label: "DSC for EPFO", to: "/dsc-for-epfo" },
  { label: "DSC for e-Tendering", to: "/dsc-for-e-tendering" },
  { label: "USB Crypto Tokens", to: "/dsc-usb-token" },
  { label: "DSC Price List", to: "/digital-signature-price" },
  { label: "Combo DSC (Sign + Enc)", to: "/combo-dsc" },
];

export default function Resources() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <Seo
        title="DSC Resources, Token Drivers & Setup Guides | SimplDSC"
        description="Access official setup guides, cryptographic token driver downloads (ePass2003, ProxKey, mToken), and troubleshooting resources for your Digital Signature Certificate."
        canonical="/resources"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Resources", url: "/resources" },
        ]}
      />
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="responsive-page-title font-display text-4xl lg:text-5xl font-extrabold text-navy-900">Resources</h1>
        <p className="mt-3 text-slate-500">Guides and help to get the most out of your DSC.</p>
      </div>
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-5">
        {RES.map((r) => (
          <Link key={r.title} to={r.to} className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-6 hover:border-purple-200 hover:shadow-md transition-all">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700"><r.icon className="h-5 w-5" /></div>
            <div className="flex-1">
              <h3 className="font-display text-lg font-bold text-navy-900 group-hover:text-purple-700 transition-colors">{r.title}</h3>
              <p className="mt-1 text-sm text-slate-500">{r.desc}</p>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-purple-700 shrink-0 mt-1" />
          </Link>
        ))}
      </div>

      <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-purple-700" /> Dedicated DSC Category &amp; Portal Guides
            </h2>
            <p className="mt-1 text-sm text-slate-500">Explore portal-specific DSC requirements, documents, and transparent pricing.</p>
          </div>
          <Link to="/blog" className="text-sm font-semibold text-purple-700 hover:underline inline-flex items-center gap-1">
            Visit SimplDSC Blog <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="flex flex-wrap gap-2">
          {GUIDES.map((g) => (
            <Link key={g.to} to={g.to} className="rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-navy-800 hover:border-purple-300 hover:text-purple-700 transition-colors">
              {g.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
