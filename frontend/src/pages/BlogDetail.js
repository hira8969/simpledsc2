import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Seo } from "@/components/Seo";
import { ProductCard } from "@/components/ProductCard";
import { usePurchase } from "@/context/PurchaseContext";
import api from "@/lib/api";
import { trackAddToCart } from "@/lib/analytics";
import { ArrowLeft, Calendar, User, ChevronRight } from "lucide-react";

export default function BlogDetail() {
  const { slug } = useParams();
  const nav = useNavigate();
  const { startPurchase } = usePurchase();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get(`/blogs/${slug}`)
      .then((r) => setData(r.data))
      .catch(() => nav("/blog"))
      .finally(() => setLoading(false));
  }, [slug, nav]);

  if (loading || !data?.blog) {
    return <div className="max-w-4xl mx-auto px-6 py-24 text-center text-slate-400">Loading article…</div>;
  }

  const { blog, relatedArticles = [], relatedProducts = [] } = data;
  const fullImage = blog.featuredImage
    ? blog.featuredImage.startsWith("http")
      ? blog.featuredImage
      : `https://www.simpldsc.com${blog.featuredImage.startsWith("/") ? blog.featuredImage : `/${blog.featuredImage}`}`
    : "https://www.simpldsc.com/logo.png";

  const blogSchema = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.seoTitle || blog.title,
    description: blog.metaDescription || blog.excerpt,
    image: fullImage,
    datePublished: blog.publishedAt || blog.createdAt,
    dateModified: blog.updatedAt || blog.publishedAt || blog.createdAt,
    author: { "@type": "Organization", name: blog.author || "SimplDSC Editorial Team" },
    publisher: { "@id": "https://www.simpldsc.com/#organization" },
    mainEntityOfPage: `https://www.simpldsc.com/blog/${blog.slug}`,
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Seo
        title={blog.seoTitle || `${blog.title} | SimplDSC`}
        description={blog.metaDescription || blog.excerpt}
        image={blog.featuredImage}
        canonical={`/blog/${blog.slug}`}
        type="article"
        articleMeta={{
          publishedTime: blog.publishedAt || blog.createdAt,
          modifiedTime: blog.updatedAt,
          author: blog.author,
        }}
        breadcrumbs={[
          { name: "Home", url: "/" },
          { name: "Blog", url: "/blog" },
          { name: blog.title, url: `/blog/${blog.slug}` },
        ]}
        schema={blogSchema}
      />

      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1.5 text-xs text-slate-500">
        <Link to="/" className="hover:text-purple-700 font-medium">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to="/blog" className="hover:text-purple-700 font-medium">Blog</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="text-navy-900 font-semibold truncate">{blog.title}</span>
      </nav>

      <Link to="/blog" className="inline-flex items-center gap-1 text-sm font-semibold text-purple-700 mb-6">
        <ArrowLeft className="h-4 w-4" /> All Articles
      </Link>

      <article className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-10 shadow-sm">
        <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
          <span className="rounded-full bg-purple-50 text-purple-700 font-semibold px-3 py-1">{blog.category}</span>
          {blog.publishedAt && (
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" /> {blog.publishedAt.slice(0, 10)}
            </span>
          )}
          <span className="inline-flex items-center gap-1">
            <User className="h-3.5 w-3.5" /> {blog.author || "SimplDSC Editorial Team"}
          </span>
        </div>

        <h1 className="mt-4 font-display text-3xl sm:text-4xl font-extrabold text-navy-900 leading-tight">
          {blog.title}
        </h1>
        {blog.excerpt && <p className="mt-3 text-base text-slate-600 leading-relaxed">{blog.excerpt}</p>}

        {blog.featuredImage && (
          <div className="mt-6 rounded-2xl bg-slate-50 border border-slate-100 p-6 flex justify-center">
            <img src={blog.featuredImage} alt={blog.title} className="max-h-72 object-contain" />
          </div>
        )}

        <div
          className="mt-8 prose prose-slate max-w-none prose-headings:font-display prose-headings:text-navy-900 prose-a:text-purple-700"
          dangerouslySetInnerHTML={{ __html: blog.content || "" }}
        />
      </article>

      {relatedProducts.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900 mb-5">Related DSC Products</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} onBuy={(prod) => { trackAddToCart(prod); startPurchase(prod); }} />
            ))}
          </div>
        </section>
      )}

      {relatedArticles.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold text-navy-900 mb-5">Related Articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {relatedArticles.map((ra) => (
              <Link
                key={ra.slug}
                to={`/blog/${ra.slug}`}
                className="rounded-2xl border border-slate-200 bg-white p-5 hover:border-purple-300 transition-all"
              >
                <span className="text-[11px] font-semibold text-purple-700">{ra.category}</span>
                <h3 className="mt-1 font-display text-sm font-bold text-navy-900">{ra.title}</h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

