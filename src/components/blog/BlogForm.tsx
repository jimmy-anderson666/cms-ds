'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
import { Loader2, Save, Send, Eye, ArrowLeft, Pencil, Plus, Trash2 } from 'lucide-react';
import BlogEditor from './BlogEditor';
import { BannerImageUpload } from './BannerImageUpload';
import { BlogStatusBadge } from './BlogStatusBadge';
import { IBlog, IFaq } from '@/types';
import Link from 'next/link';
import Image from 'next/image';

interface BlogFormProps {
  initialData?: IBlog;
  isAdmin?: boolean;
}

export function BlogForm({ initialData, isAdmin }: BlogFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [previewMode, setPreviewMode] = useState(false);
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    content: initialData?.content || '',
    bannerImage: initialData?.bannerImage || '',
    ctaBlocks: initialData?.ctaBlocks || [],
    faqs: (initialData?.faqs || []) as IFaq[],
  });

  const isEdit = !!initialData;
  const status = initialData?.status || 'draft';
  const wordCount = formData.content.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length;
  const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200));

  const handleSave = async () => {
    if (!formData.title) { toast.error('Title is required'); return; }
    if (!formData.bannerImage) { toast.error('Banner image is required'); return; }

    setLoading(true);
    const url = isEdit ? `/api/blogs/${initialData._id}` : '/api/blogs';
    const method = isEdit ? 'PUT' : 'POST';

    try {
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, estimatedReadTime: Number(estimatedReadTime) }),
      });
      if (!res.ok) throw new Error((await res.json()).message || 'Failed to save blog');
      toast.success(isEdit ? 'Blog updated successfully' : 'Blog created successfully');
      router.push(isAdmin ? '/admin/blogs' : '/editor/blogs');
      router.refresh();
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const addFaq = () =>
    setFormData(p => ({ ...p, faqs: [...p.faqs, { question: '', answer: '' }] }));

  const updateFaq = (i: number, field: keyof IFaq, value: string) =>
    setFormData(p => {
      const faqs = [...p.faqs];
      faqs[i] = { ...faqs[i], [field]: value };
      return { ...p, faqs };
    });

  const removeFaq = (i: number) =>
    setFormData(p => ({ ...p, faqs: p.faqs.filter((_, idx) => idx !== i) }));

  const renderPreviewContent = (html: string) =>
    html.replace(/<cta-card([^>]*)><\/cta-card>/gi, (_match, attrs) => {
      const get = (name: string) => {
        const m = attrs.match(new RegExp(`${name}="([^"]*)"`));
        return m ? decodeURIComponent(m[1]) : '';
      };
      const ctaType = get('ctatype') || get('ctaType') || 'button';
      const inputPlaceholder = get('inputplaceholder') || get('inputPlaceholder') || 'Enter your email...';
      const buttonText = get('buttontext') || get('buttonText') || 'Start Your Project';
      const buttonLink = get('buttonlink') || get('buttonLink') || '#';
      const fontSize = parseInt(get('fontsize') || get('fontSize') || '18');
      const btnFontSize = Math.max(12, fontSize - 4);

      const actionHtml = ctaType === 'subscribe'
        ? `<div style="display:flex;align-items:center;justify-content:center;max-width:384px;margin:0 auto;border-radius:9999px;overflow:hidden;background:#ffffff;">
             <input type="text" placeholder="${inputPlaceholder}" style="flex:1;padding:12px 16px;font-size:0.875rem;outline:none;border:none;background:transparent;color:#666;" />
             <span style="padding:12px 20px;font-weight:600;font-size:${btnFontSize}px;white-space:nowrap;border-radius:9999px;background:#F15C20;color:#ffffff;">${buttonText}</span>
           </div>`
        : `<div style="display:flex;width:fit-content;margin:0 auto;align-items:center;">
             <a href="${buttonLink}" style="display:inline-flex;align-items:center;justify-content:center;padding:12px 24px;border-radius:9999px;font-weight:500;min-width:190px;height:52px;font-size:${btnFontSize}px;background:#ffffff;color:#F15C20;text-decoration:none;">${buttonText}</a>
             <div style="background:#ffffff;border-radius:9999px;padding:10px;display:inline-flex;">
               <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#F15C20" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
             </div>
           </div>`;

      return `
        <div style="background:#F15C20;border-radius:12px;padding:24px;margin:32px 0;text-align:center;">
          <h3 style="color:#ffffff;font-size:${fontSize + 4}px;font-weight:700;margin:0 0 8px 0;">${get('title')}</h3>
          <p style="color:#ffffff;opacity:0.85;font-size:${Math.max(14, fontSize - 2)}px;margin:0 0 20px 0;">${get('paragraph')}</p>
          ${actionHtml}
        </div>`;
    });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon">
            <Link href={isAdmin ? '/admin/blogs' : '/editor/blogs'}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {isEdit ? 'Edit Blog Post' : 'Create New Blog Post'}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <BlogStatusBadge status={status} />
              {isEdit && <span className="text-xs text-muted-foreground">Last updated: {new Date(initialData.updatedAt).toLocaleString()}</span>}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant={previewMode ? 'default' : 'outline'} size="sm" className="gap-2" onClick={() => setPreviewMode(!previewMode)}>
            {previewMode ? <><Pencil className="h-4 w-4" /> Edit</> : <><Eye className="h-4 w-4" /> Preview</>}
          </Button>
          {!isAdmin && status !== 'published' && (
            <Button variant="default" onClick={handleSave} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Save &amp; Submit
            </Button>
          )}
          {isAdmin && (
            <Button variant="default" onClick={handleSave} disabled={loading} className="gap-2">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save Changes
            </Button>
          )}
          {!isAdmin && status === 'draft' && isEdit && (
            <Button variant="outline" onClick={handleSave} disabled={loading}>Save Draft</Button>
          )}
          {!isEdit && (
            <Button variant="default" onClick={handleSave} disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Blog'}
            </Button>
          )}
        </div>
      </div>

      {previewMode ? (
        <div className="bg-white rounded-xl border shadow-sm overflow-hidden">
          <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center gap-2">
            <Eye className="h-4 w-4 text-amber-600" />
            <span className="text-xs font-medium text-amber-700">Preview — This is how readers will see your blog</span>
          </div>
          <div className="max-w-3xl mx-auto px-6 py-10">
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 mb-8">
              {formData.title || <span className="text-slate-300">Untitled Blog Post</span>}
            </h1>
            {formData.bannerImage && (
              <div className="relative w-full h-64 rounded-xl overflow-hidden mb-8 shadow">
                <Image src={formData.bannerImage} alt="Banner" fill className="object-cover" />
              </div>
            )}
            <div
              className="prose prose-lg max-w-none prose-headings:font-bold prose-a:text-blue-600 prose-img:rounded-xl prose-img:shadow-md"
              dangerouslySetInnerHTML={{ __html: renderPreviewContent(formData.content) }}
            />

          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Editor column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-xl bg-card ring-1 ring-foreground/10 shadow-sm overflow-hidden">
              <Input
                className="text-4xl font-bold border-none h-auto py-8 px-6 focus-visible:ring-0 placeholder:opacity-50 rounded-t-xl"
                placeholder="Enter blog title..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
              <BlogEditor
                content={formData.content}
                onChange={(html) => setFormData({ ...formData, content: html })}
              />
            </div>

            {/* FAQ Section */}
            <Card className="border-none shadow-sm">
              <CardHeader className="pb-3 border-b flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  FAQs
                </CardTitle>
                <Button type="button" variant="outline" size="sm" className="gap-1 h-7 text-xs" onClick={addFaq}>
                  <Plus className="h-3 w-3" /> Add FAQ
                </Button>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {formData.faqs.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-4">No FAQs yet. Click "Add FAQ" to add one.</p>
                )}
                {formData.faqs.map((faq, i) => (
                  <div key={i} className="space-y-2 p-3 border rounded-lg bg-slate-50 relative">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute top-2 right-2 h-6 w-6 text-muted-foreground hover:text-destructive"
                      onClick={() => removeFaq(i)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                    <Input
                      placeholder={`Question ${i + 1}`}
                      value={faq.question}
                      onChange={(e) => updateFaq(i, 'question', e.target.value)}
                      className="h-8 text-sm pr-8"
                    />
                    <Textarea
                      placeholder="Answer"
                      value={faq.answer}
                      onChange={(e) => updateFaq(i, 'answer', e.target.value)}
                      className="text-sm resize-none min-h-[80px]"
                    />
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="shadow-sm border-none">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Banner Image</CardTitle>
              </CardHeader>
              <CardContent className="pt-6">
                <BannerImageUpload
                  value={formData.bannerImage}
                  onChange={(url) => setFormData({ ...formData, bannerImage: url })}
                />
              </CardContent>
            </Card>

            <Card className="shadow-sm border-none">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Statistics</CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Word Count</span>
                  <span className="font-medium">{wordCount} words</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">Est. Read Time</span>
                  <span className="font-medium">{estimatedReadTime} min read</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">CTA Blocks</span>
                  <span className="font-medium">{formData.content.match(/<cta-card/g)?.length || 0} inserted</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-muted-foreground">FAQs</span>
                  <span className="font-medium">{formData.faqs.length}</span>
                </div>
              </CardContent>
            </Card>

            {isEdit && (
              <Card className="shadow-sm border-none bg-slate-900 text-white overflow-hidden">
                <CardHeader className="pb-3 border-b border-white/10">
                  <CardTitle className="text-xs font-semibold uppercase tracking-wider text-white/50">Post Info</CardTitle>
                </CardHeader>
                <CardContent className="pt-4 text-xs text-white/70 space-y-1.5">
                  {initialData?.authorName && <p>Author: {initialData.authorName}</p>}
                  <p>Published: {initialData?.publishedAt ? new Date(initialData.publishedAt).toLocaleDateString() : 'Not published yet'}</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
