'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { ICTABlock } from '@/types';

const BG = '#F15C20';
const TEXT = '#ffffff';
const BTN_BG = '#ffffff';
const BTN_TEXT = '#F15C20';

interface CTACardFormProps {
  initialData?: Partial<ICTABlock>;
  onSubmit: (data: Omit<ICTABlock, 'position'>) => void;
  onCancel: () => void;
}

export function CTACardForm({ initialData, onSubmit, onCancel }: CTACardFormProps) {
  const [formData, setFormData] = useState({
    title: initialData?.title || '',
    paragraph: initialData?.paragraph || '',
    buttonText: initialData?.buttonText || '',
    buttonLink: initialData?.buttonLink || '',
    fontSize: initialData?.fontSize ?? 18,
    ctaType: initialData?.ctaType || 'button',
    inputPlaceholder: initialData?.inputPlaceholder || 'Enter your email...',
  });

  const set = (key: string, value: any) => setFormData(prev => ({ ...prev, [key]: value }));
  const isSubscribe = formData.ctaType === 'subscribe';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      id: initialData?.id || Math.random().toString(36).substr(2, 9),
      ...formData,
      bgColor: BG,
      buttonColor: BTN_BG,
      textColor: TEXT,
      textAlign: 'center',
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Type Toggle */}
      <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg w-fit">
        <button type="button" onClick={() => set('ctaType', 'button')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${!isSubscribe ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
          Button
        </button>
        <button type="button" onClick={() => set('ctaType', 'subscribe')}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all ${isSubscribe ? 'bg-white shadow text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}>
          Subscribe
        </button>
      </div>

      <div className="space-y-2">
        <Label htmlFor="cta-title">Title</Label>
        <Input id="cta-title" required value={formData.title} onChange={(e) => set('title', e.target.value)} placeholder="e.g. Join our newsletter" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cta-paragraph">Paragraph</Label>
        <Textarea id="cta-paragraph" required value={formData.paragraph} onChange={(e) => set('paragraph', e.target.value)} placeholder="Describe why readers should click" />
      </div>

      <div className="flex gap-4">
        <div className="space-y-2 flex-1">
          <Label htmlFor="cta-btn-text">Button Text</Label>
          <Input id="cta-btn-text" required value={formData.buttonText} onChange={(e) => set('buttonText', e.target.value)} placeholder={isSubscribe ? 'e.g. Subscribe' : 'e.g. Learn More'} />
        </div>
        {isSubscribe ? (
          <div className="space-y-2 flex-1">
            <Label htmlFor="cta-placeholder">Input Placeholder</Label>
            <Input id="cta-placeholder" value={formData.inputPlaceholder} onChange={(e) => set('inputPlaceholder', e.target.value)} placeholder="e.g. Enter your email..." />
          </div>
        ) : (
          <div className="space-y-2 flex-1">
            <Label htmlFor="cta-btn-link">Button Link</Label>
            <Input id="cta-btn-link" required value={formData.buttonLink} onChange={(e) => set('buttonLink', e.target.value)} placeholder="e.g. https://..." />
          </div>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="cta-font-size">Font Size — {formData.fontSize}px</Label>
        <input id="cta-font-size" type="range" min={14} max={32} value={formData.fontSize} onChange={(e) => set('fontSize', Number(e.target.value))} className="w-full" />
      </div>

      {/* Live Preview */}
      <div className="rounded-xl p-6 text-center" style={{ backgroundColor: BG }}>
        <p className="font-bold mb-2" style={{ color: TEXT, fontSize: `${formData.fontSize + 4}px` }}>
          {formData.title || 'CTA Title Preview'}
        </p>
        <p className="mb-5 opacity-80" style={{ color: TEXT, fontSize: `${formData.fontSize}px` }}>
          {formData.paragraph || 'Your paragraph text will appear here...'}
        </p>
        {isSubscribe ? (
          <div className="flex items-center justify-center max-w-sm mx-auto rounded-full overflow-hidden" style={{ backgroundColor: BTN_BG }}>
            <input
              type="text"
              readOnly
              placeholder={formData.inputPlaceholder}
              className="flex-1 px-4 py-3 text-sm outline-none border-none bg-transparent"
              style={{ color: '#666' }}
            />
            <span className="px-5 py-3 font-semibold text-sm whitespace-nowrap rounded-full" style={{ backgroundColor: BG, color: BTN_BG, fontSize: `${Math.max(12, formData.fontSize - 4)}px` }}>
              {formData.buttonText || 'Subscribe'}
            </span>
          </div>
        ) : (
          <div className="flex w-fit mx-auto items-center">
            <span className="inline-flex items-center justify-center px-6 py-3 rounded-full font-medium"
              style={{ backgroundColor: BTN_BG, color: BTN_TEXT, minWidth: '190px', height: '52px', fontSize: `${Math.max(12, formData.fontSize - 4)}px` }}>
              {formData.buttonText || 'Start Your Project'}
            </span>
            <div className="bg-white rounded-full p-3" style={{ color: BTN_TEXT }}>
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit">{initialData?.id ? 'Update CTA Card' : 'Insert CTA Card'}</Button>
      </div>
    </form>
  );
}
