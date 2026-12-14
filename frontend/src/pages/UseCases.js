import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { Building2, FileText, Landmark, Gavel, Ship, PenLine, ArrowRight } from "lucide-react";

const CASES = [
  { icon: Building2, title: "Company Registration", desc: "Incorporate private limited, LLP and OPC entities and sign MCA-21 SPICe+ forms.", to: "/dsc-for-mca" },
  { icon: FileText, title: "GST Filing", desc: "Register for GST and file returns securely with a legally valid Class 3 DSC.", to: "/dsc-for-gst" },
  { icon: Landmark, title: "Income Tax e-Filing", desc: "Digitally sign and submit income tax returns for individuals and organizations.", to: "/dsc-for-income-tax" },
  { icon: Gavel, title: "MCA Filings", desc: "File ROC forms, DIN applications and annual compliance with ease.", to: "/dsc-for-mca" },
  { icon: Ship, title: "eTender Participation", desc: "Bid on government tenders, GeM and e-procurement portals.", to: "/dsc-for-e-tendering" },
  { icon: PenLine, title: "Document Signing", desc: "Legally sign PDFs, agreements and invoices — individually or in bulk.", to: "/class-3-dsc" },
];

export default function UseCases() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <Seo
        title="Digital Signature Certificate Use Cases & Applications | SimplDSC"
        description="Explore verified use cases for Digital Signature Certificates (DSC) in India: Company Registration, MCA-21, GST Filing, Income Tax e-Filing, GeM eTendering, and Document Signing."
        canonical="/use-cases"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Use Cases", url: "/use-cases" },
        ]}
      />
      <div className="text-center max-w-2xl mx-auto">
        <h1 className="responsive-page-title font-display text-4xl lg:text-5xl font-extrabold text-navy-900">One DSC. Multiple Possibilities.</h1>
        <p className="mt-3 text-slate-500">A single Digital Signature Certificate unlocks dozens of compliance and signing use cases.</p>
      </div>
      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CASES.map((c) => (
          <Link key={c.title} to={c.to} className="group rounded-2xl border border-slate-200 bg-white p-6 hover:shadow-lg hover:border-purple-200 transition-all">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-700"><c.icon className="h-5 w-5" /></div>
            <h3 className="mt-4 font-display text-lg font-bold text-navy-900 group-hover:text-purple-700 transition-colors">{c.title}</h3>
            <p className="mt-1.5 text-sm text-slate-500">{c.desc}</p>
            <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-purple-700">Explore Guide <ArrowRight className="h-3.5 w-3.5" /></span>
          </Link>
        ))}
      </div>
    </div>
  );
}
