'use client';

import { useState } from 'react';
import { NodeViewWrapper, NodeViewProps } from '@tiptap/react';
import { ArrowUpRight, Edit2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { CTACardForm } from './CTACardForm';

const BG = '#F15C20';
const TEXT = '#ffffff';
const BTN_BG = '#ffffff';
const BTN_TEXT = '#F15C20';

export function CTACardBlock({ node, deleteNode, updateAttributes }: NodeViewProps) {
  const [editOpen, setEditOpen] = useState(false);
  const { title, paragraph, buttonText, buttonLink, fontSize, ctaType, inputPlaceholder } = node.attrs;
  const baseFontSize = typeof fontSize === 'number' ? fontSize : 18;
  const isSubscribe = ctaType === 'subscribe';

  return (
    <NodeViewWrapper className="cta-card-node my-8 mx-auto max-w-2xl">
      <div className="rounded-xl border-2 shadow-md overflow-hidden animate-in zoom-in-95 duration-300"
        style={{ backgroundColor: BG, borderColor: BTN_BG + '44' }}>
        <div className="p-5 text-center">

          {/* Controls */}
          <div className="flex justify-between items-start mb-3" contentEditable={false}>
            <h3 className="font-bold text-left" style={{ color: TEXT, fontSize: `${baseFontSize + 4}px` }}>
              {title}
            </h3>
            <div className="flex gap-1 no-drag">
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white/70 hover:text-white" type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); setEditOpen(true); }}>
                <Edit2 className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-7 w-7 text-white/70 hover:text-red-300" type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={(e) => { e.preventDefault(); e.stopPropagation(); deleteNode(); }}>
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <p className="mb-5 leading-relaxed opacity-80" style={{ color: TEXT, fontSize: `${Math.max(14, baseFontSize - 2)}px` }}>
            {paragraph}
          </p>

          {isSubscribe ? (
            <div className="flex items-center justify-center max-w-sm mx-auto rounded-full overflow-hidden pointer-events-none" style={{ backgroundColor: BTN_BG }}>
              <input type="text" readOnly placeholder={inputPlaceholder || 'Enter your email...'}
                className="flex-1 px-4 py-3 text-sm outline-none border-none bg-transparent"
                style={{ color: '#666' }} />
              <span className="px-5 py-3 font-semibold text-sm whitespace-nowrap rounded-full"
                style={{ backgroundColor: BG, color: BTN_BG, fontSize: `${Math.max(12, baseFontSize - 4)}px` }}>
                {buttonText || 'Subscribe'}
              </span>
            </div>
          ) : (
            <div className="flex w-fit mx-auto items-center pointer-events-none">
              <div className="inline-flex items-center justify-center px-6 py-3 rounded-full font-medium"
                style={{ backgroundColor: BTN_BG, color: BTN_TEXT, minWidth: '190px', height: '52px', fontSize: `${Math.max(12, baseFontSize - 4)}px` }}>
                {buttonText || 'Start Your Project'}
              </div>
              <div className="rounded-full p-3" style={{ backgroundColor: BTN_BG, color: BTN_TEXT }}>
                <ArrowUpRight />
              </div>
            </div>
          )}
        </div>
      </div>

      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="md:max-h-[90vh] overflow-y-auto md:max-w-[70vw]">
          <DialogHeader><DialogTitle>Edit CTA Card</DialogTitle></DialogHeader>
          <CTACardForm
            initialData={node.attrs as any}
            onSubmit={(data) => { updateAttributes(data); setEditOpen(false); }}
            onCancel={() => setEditOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </NodeViewWrapper>
  );
}
