import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Seo } from "@/components/Seo";
import api from "@/lib/api";
import { BookOpen, Search, ArrowRight, Calendar } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function BlogList() {
  const [blogs, setBlogs] = useState([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/blogs", { params: { category: category === "All" ? "" : category, search } })
      .then((r) => setBlogs(r.data || []))
      .catch(() => setBlogs([]))
      .finally(() => setLoading(false));
  }, [category, search]);

  const categories = ["All", "DSC Basics", "Application Guide", "Pricing & Plans", "Renewal", "GST & Tax", "Technical Guides"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
      <Seo
        title="DSC Guides, Tutorials & Digital Signature Blog | SimplDSC"
        description="Read expert guides on Class 3 Digital Signature Certificates, GST/ITR/MCA filings, e-tendering, DSC renewal, required documents, and USB token setup in India."
        canonical="/blog"
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
        ]}
      />

      <div className="text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-50 border border-purple-100 px-3 py-1 text-xs font-semibold text-purple-700">
          <BookOpen className="h-3.5 w-3.5" /> Knowledge Center
        </span>
        <h1 className="mt-3 font-display text-4xl lg:text-5xl font-extrabold text-navy-900">
          SimplDSC Blog &amp; Guides
        </h1>
        <p className="mt-3 text-slate-600">
          Practical guides on Digital Signature Certificates, CCA eKYC, GST, Income Tax, MCA, and e-tendering in India.
        </p>
      </div>

      {/* Filters */}
      <div className="mt-10 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                category === cat
                  ? "bg-purple-700 text-white shadow-sm"
                  : "bg-slate-100 text-slate-600 hover:bg-purple-50 hover:text-purple-700"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-72">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search DSC articles..."
            className="pl-9 rounded-xl"
          />
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <div className="py-20 text-center text-slate-400">Loading articles…</div>
      ) : blogs.length === 0 ? (
        <div className="mt-12 rounded-2xl border border-slate-200 bg-slate-50 p-10 text-center">
          <p className="text-slate-600 font-medium">No published articles match your filter yet.</p>
          <p className="mt-1 text-xs text-slate-400">
            Explore our <Link to="/products" className="text-purple-700 font-semibold hover:underline">DSC Products</Link> or <Link to="/resources" className="text-purple-700 font-semibold hover:underline">Resources</Link>.
          </p>
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {blogs.map((b) => (
            <Link
              key={b.id || b.slug}
              to={`/blog/${b.slug}`}
              className="group flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden hover:border-purple-300 hover:shadow-lg transition-all"
            >
              {b.featuredImage && (
                <div className="aspect-[16/9] bg-slate-50 overflow-hidden flex items-center justify-center p-4">
                  <img
                    src={b.featuredImage}
                    alt={b.title}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              )}
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-semibold text-purple-700 bg-purple-50 px-2.5 py-0.5 rounded-full">{b.category}</span>
                  {b.publishedAt && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {b.publishedAt.slice(0, 10)}
                    </span>
                  )}
                </div>
                <h2 className="mt-3 font-display text-lg font-bold text-navy-900 group-hover:text-purple-700 transition-colors">
                  {b.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 line-clamp-3 flex-1">{b.excerpt}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-purple-700">
                  Read Article <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

