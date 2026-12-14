import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { usePurchase } from "@/context/PurchaseContext";
import api from "@/lib/api";
import { trackAddToCart } from "@/lib/analytics";
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  ArrowRight,
  ChevronRight,
  Phone,
  HelpCircle,
} from "lucide-react";
import { SITE } from "@/lib/site";

export default function SeoLandingPage({ page }) {
  const [products, setProducts] = useState([]);
  const { startPurchase } = usePurchase();

  useEffect(() => {
    api.get("/products").then((r) => setProducts(r.data || [])).catch(() => {});
  }, []);

  if (!page) return null;

  const primaryProduct = products.find((p) => p.slug === page.primaryProductSlug) || products[0] || null;
  const relatedProducts = products.filter((p) => (page.relatedProductSlugs || []).includes(p.slug));

  const faqSchema = page.faqs?.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: { "@type": "Answer", text: f.a },
        })),
      }
    : null;

  return (
    <div className="bg-white">
      <Seo
        title={page.title}
        description={page.description}
        canonical={page.slug}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: page.h1, url: page.slug },
        ]}
        schema={faqSchema}
      />

      {/* Breadcrumb & Hero */}
      <section className="brand-mesh border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-slate-500">
            <Link to="/" className="hover:text-purple-700 font-medium">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/products" className="hover:text-purple-700 font-medium">Products</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="text-navy-900 font-semibold truncate">{page.h1}</span>
          </nav>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-200 bg-white/80 px-3 py-1 text-xs font-semibold text-purple-700">
                <ShieldCheck className="h-3.5 w-3.5" /> {page.badge}
              </span>
              <h1 className="mt-4 font-display text-3xl sm:text-4xl lg:text-5xl font-extrabold text-navy-900 leading-tight">
                {page.h1}
              </h1>
              <p className="mt-4 text-base sm:text-lg text-slate-600 leading-relaxed max-w-3xl">
                {page.intro}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {primaryProduct ? (
                  <Button
                    onClick={() => {
                      trackAddToCart(primaryProduct);
                      startPurchase(primaryProduct);
                    }}
                    className="bg-gradient-to-r from-purple-700 to-navy-800 hover:opacity-95 text-white rounded-xl px-7 py-6 text-base font-semibold shadow-lg shadow-purple-700/20"
                  >
                    Buy {primaryProduct.name} — ₹{Number(primaryProduct.price).toLocaleString("en-IN")} <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                ) : (
                  <Link to="/products">
                    <Button className="bg-gradient-to-r from-purple-700 to-navy-800 text-white rounded-xl px-7 py-6 text-base font-semibold">
                      View DSC Products <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                )}
                <Link to="/contact">
                  <Button variant="outline" className="rounded-xl px-6 py-6 text-base border-purple-200 text-purple-800 hover:bg-purple-50">
                    <Phone className="mr-2 h-4 w-4" /> Talk to Support
                  </Button>
                </Link>
              </div>
            </div>

            {primaryProduct && (
              <div className="lg:col-span-4 rounded-2xl border border-purple-100 bg-white p-6 shadow-md">
                <p className="text-xs font-bold uppercase tracking-wider text-purple-700">Recommended Plan</p>
                <h2 className="mt-1 font-display text-xl font-bold text-navy-900">{primaryProduct.name}</h2>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="font-display text-3xl font-extrabold text-navy-900">
                    ₹{Number(primaryProduct.price).toLocaleString("en-IN")}
                  </span>
                  <span className="text-xs text-slate-500">incl. GST · {primaryProduct.validity}</span>
                </div>
                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  {(primaryProduct.features || []).slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  onClick={() => {
                    trackAddToCart(primaryProduct);
                    startPurchase(primaryProduct);
                  }}
                  className="mt-5 w-full bg-purple-700 hover:bg-purple-800 text-white rounded-xl"
                >
                  Apply Online Now
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Use Cases & Documents */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-navy-900">Key Use Cases &amp; Portals</h2>
            <ul className="mt-5 space-y-3">
              {page.useCases.map((item) => (
                <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                  <CheckCircle2 className="h-5 w-5 text-purple-700 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-navy-900 flex items-center gap-2">
              <FileText className="h-5 w-5 text-purple-700" /> Documents Required
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Keep clear digital copies ready for fast CCA-compliant eKYC verification:
            </p>
            <ul className="mt-4 space-y-2.5">
              {page.documents.map((doc) => (
                <li key={doc} className="flex items-center gap-2.5 rounded-xl bg-white border border-slate-200 px-4 py-2.5 text-sm font-medium text-navy-900">
                  <span className="h-2 w-2 rounded-full bg-purple-600 shrink-0" />
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Step-by-Step Application Process */}
      <section className="bg-slate-50 border-y border-slate-100 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 text-center">
            How to Apply Online with SimplDSC
          </h2>
          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {page.process.map((p, idx) => (
              <div key={p.step} className="rounded-2xl border border-slate-200 bg-white p-6">
                <div className="h-9 w-9 rounded-xl bg-purple-100 text-purple-700 font-display font-bold flex items-center justify-center">
                  {idx + 1}
                </div>
                <h3 className="mt-4 font-display text-base font-bold text-navy-900">{p.step}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{p.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Live Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900">Available DSC Plans &amp; Pricing</h2>
              <p className="mt-1 text-sm text-slate-500">Live INR pricing inclusive of GST and certified USB crypto token.</p>
            </div>
            <Link to="/products" className="text-sm font-semibold text-purple-700 hover:underline">
              View all products
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onBuy={(prod) => { trackAddToCart(prod); startPurchase(prod); }} />
            ))}
          </div>
        </section>
      )}

      {/* FAQs */}
      {page.faqs?.length > 0 && (
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-navy-900 text-center flex items-center justify-center gap-2">
            <HelpCircle className="h-6 w-6 text-purple-700" /> Frequently Asked Questions
          </h2>
          <div className="mt-7 space-y-4">
            {page.faqs.map((f) => (
              <div key={f.q} className="rounded-2xl border border-slate-200 bg-white p-5">
                <h3 className="font-display text-base font-bold text-navy-900">{f.q}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.a}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Internal Links & Support */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-navy-900">Explore Related DSC Categories</h3>
            <div className="mt-2 flex flex-wrap gap-2">
              {(page.relatedLinks || []).map((rl) => (
                <Link
                  key={rl.to}
                  to={rl.to}
                  className="rounded-full bg-white border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-purple-700 hover:border-purple-300 hover:bg-purple-50"
                >
                  {rl.label}
                </Link>
              ))}
            </div>
          </div>
          <div className="text-xs text-slate-500">
            Need help? Call <strong>{SITE.phone}</strong> / <strong>{SITE.phone2}</strong> ({SITE.hoursNote})
          </div>
        </div>
      </section>
    </div>
  );
}

