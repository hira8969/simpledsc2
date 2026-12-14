import { useEffect, useState } from "react";
import api from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Eye, CheckCircle2, FileText } from "lucide-react";

const EMPTY_FORM = {
  title: "",
  slug: "",
  category: "DSC Guides",
  author: "SimplDSC Editorial Team",
  featuredImage: "/products/product-class-3-dsc-card.webp",
  excerpt: "",
  content: "",
  seoTitle: "",
  metaDescription: "",
  status: "draft",
  relatedProductSlugs: "class-3-dsc",
};

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get("/admin/blogs");
      setBlogs(res.data || []);
    } catch {
      toast.error("Failed to load blog posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditingId(b.id);
    setForm({
      title: b.title || "",
      slug: b.slug || "",
      category: b.category || "DSC Guides",
      author: b.author || "SimplDSC Editorial Team",
      featuredImage: b.featuredImage || "/products/product-class-3-dsc-card.webp",
      excerpt: b.excerpt || "",
      content: b.content || "",
      seoTitle: b.seoTitle || "",
      metaDescription: b.metaDescription || "",
      status: b.status || "draft",
      relatedProductSlugs: (b.relatedProductSlugs || []).join(", "),
    });
    setModalOpen(true);
  };

  const save = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Title and HTML content are required");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        ...form,
        relatedProductSlugs: form.relatedProductSlugs
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      if (editingId) {
        await api.put(`/admin/blogs/${editingId}`, payload);
        toast.success("Article updated");
      } else {
        await api.post("/admin/blogs", payload);
        toast.success("Article created");
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save article");
    } finally {
      setSaving(false);
    }
  };

  const togglePublish = async (b) => {
    const nextStatus = b.status === "published" ? "draft" : "published";
    try {
      await api.put(`/admin/blogs/${b.id}`, { status: nextStatus });
      toast.success(nextStatus === "published" ? "Article published" : "Moved to draft");
      await load();
    } catch {
      toast.error("Failed to update status");
    }
  };

  const remove = async (b) => {
    if (!window.confirm(`Delete "${b.title}"?`)) return;
    try {
      await api.delete(`/admin/blogs/${b.id}`);
      toast.success("Article deleted");
      await load();
    } catch {
      toast.error("Failed to delete article");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-navy-900">Blog &amp; SEO Content</h1>
          <p className="text-sm text-slate-500">
            Manage draft and published articles. Published posts automatically appear in <code>/sitemap.xml</code>.
          </p>
        </div>
        <Button onClick={openCreate} className="bg-purple-700 hover:bg-purple-800 text-white rounded-xl">
          <Plus className="h-4 w-4 mr-1.5" /> New Article
        </Button>
      </div>

      {loading ? (
        <div className="py-12 text-center text-slate-400">Loading articles…</div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="divide-y divide-slate-100">
            {blogs.map((b) => (
              <div key={b.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                        b.status === "published"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {b.status}
                    </span>
                    <span className="text-xs text-slate-400">{b.category}</span>
                  </div>
                  <h3 className="mt-1 font-display text-base font-bold text-navy-900 truncate">{b.title}</h3>
                  <p className="text-xs text-slate-400 truncate">/blog/{b.slug}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Button size="sm" variant="outline" onClick={() => togglePublish(b)} className="rounded-lg text-xs">
                    {b.status === "published" ? (
                      <>
                        <FileText className="h-3.5 w-3.5 mr-1" /> Set Draft
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 mr-1 text-emerald-600" /> Publish
                      </>
                    )}
                  </Button>
                  {b.status === "published" && (
                    <a href={`/blog/${b.slug}`} target="_blank" rel="noreferrer">
                      <Button size="sm" variant="ghost" className="rounded-lg text-xs">
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </a>
                  )}
                  <Button size="sm" variant="outline" onClick={() => openEdit(b)} className="rounded-lg text-xs">
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => remove(b)} className="rounded-lg text-rose-600 hover:bg-rose-50">
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Blog Article" : "Create Blog Article"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={save} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Title</Label>
                <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div>
                <Label>URL Slug</Label>
                <Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto-generated-from-title" />
              </div>
              <div>
                <Label>Category</Label>
                <Input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
              </div>
              <div>
                <Label>Status</Label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
                >
                  <option value="draft">Draft (Hidden from public)</option>
                  <option value="published">Published (Live &amp; Indexed)</option>
                </select>
              </div>
              <div>
                <Label>SEO Title</Label>
                <Input value={form.seoTitle} onChange={(e) => setForm({ ...form, seoTitle: e.target.value })} />
              </div>
              <div>
                <Label>Featured Image URL</Label>
                <Input value={form.featuredImage} onChange={(e) => setForm({ ...form, featuredImage: e.target.value })} />
              </div>
            </div>
            <div>
              <Label>Meta Description</Label>
              <Input value={form.metaDescription} onChange={(e) => setForm({ ...form, metaDescription: e.target.value })} />
            </div>
            <div>
              <Label>Excerpt</Label>
              <Textarea rows={2} value={form.excerpt} onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
            </div>
            <div>
              <Label>Article Content (HTML)</Label>
              <Textarea rows={7} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required />
            </div>
            <div>
              <Label>Related Product Slugs (comma separated)</Label>
              <Input value={form.relatedProductSlugs} onChange={(e) => setForm({ ...form, relatedProductSlugs: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving} className="bg-purple-700 text-white">
                {saving ? "Saving…" : "Save Article"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

