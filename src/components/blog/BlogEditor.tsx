'use client';

import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { Underline } from '@tiptap/extension-underline';
import { TextAlign } from '@tiptap/extension-text-align';
import { Link } from '@tiptap/extension-link';
import { Image } from '@tiptap/extension-image';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Color } from '@tiptap/extension-color';
import { TextStyle } from '@tiptap/extension-text-style';
import { Extension } from '@tiptap/core';
import CtaCard from './extension-cta';

import { Button } from '@/components/ui/button';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  Heading4,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  List,
  ListOrdered,
  Link as LinkIcon,
  Image as ImageIcon,
  ImagePlus,
  Minus,
  Quote,
  Type,
  LayoutTemplate,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { CTACardForm } from './CTACardForm';
import { useState, useRef } from 'react';
import { toast } from 'sonner';

// Renders font-size as inline style
const FontSize = Extension.create({
  name: 'fontSize',
  addGlobalAttributes() {
    return [{
      types: ['textStyle'],
      attributes: {
        fontSize: {
          default: null,
          parseHTML: el => el.style.fontSize || null,
          renderHTML: attrs => attrs.fontSize ? { style: `font-size: ${attrs.fontSize}` } : {},
        },
      },
    }];
  },
});

// Renders text-align as inline style instead of a CSS class
const TextAlignStyle = TextAlign.extend({
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        textAlign: {
          default: this.options.defaultAlignment,
          parseHTML: el => el.style.textAlign || this.options.defaultAlignment,
          renderHTML: attrs => {
            if (!attrs.textAlign || attrs.textAlign === this.options.defaultAlignment) return {};
            return { style: `text-align: ${attrs.textAlign}` };
          },
        },
      },
    }];
  },
});

interface BlogEditorProps {
  content: string;
  onChange: (html: string) => void;
  onCtaAdd?: (cta: any) => void;
  onCtaUpdate?: (cta: any) => void;
  onCtaDelete?: (id: string) => void;
}

export default function BlogEditor({ content, onChange }: BlogEditorProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const savedSelection = useRef<{ from: number; to: number } | null>(null);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
      TextAlignStyle.configure({
        types: ['heading', 'paragraph'],
        alignments: ['left', 'center', 'right', 'justify'],
        defaultAlignment: 'left',
      }),
      Link.configure({ openOnClick: false }),
      Image.configure({ allowBase64: true }),
      Placeholder.configure({ placeholder: 'Start writing your blog content...' }),
      TextStyle,
      FontSize,
      Color,
      CtaCard,
    ],
    immediatelyRender: false,
    content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-lg max-w-none focus:outline-none min-h-[500px] p-4 bg-white border rounded-b-md shadow-inner overflow-x-hidden',
      },
    },
  });

  if (!editor) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('File size exceeds 5MB'); return; }
    const formData = new FormData();
    formData.append('image', file);
    try {
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        editor.chain().focus().setImage({ src: data.url }).run();
        toast.success('Image uploaded');
      }
    } catch {
      toast.error('Failed to upload image');
    }
  };

  const addLink = () => {
    const url = window.prompt('URL');
    if (url) editor.chain().focus().setLink({ href: url }).run();
  };

  const addImageFromUrl = () => {
    const url = window.prompt('Image URL (https://...)');
    if (url) editor.chain().focus().setImage({ src: url }).run();
  };

  return (
    <div className="w-full flex flex-col max-h-[600px]">
      <TooltipProvider>
        <div className="sticky top-0 z-20 flex flex-wrap items-center gap-1 p-2 bg-slate-50 border border-b-0 rounded-t-md shadow-sm">
          {/* Group 1: Text Style */}
          <div className="flex items-center gap-1 pr-2 border-r border-slate-200">
            <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} tooltip="Bold">
              <Bold className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} tooltip="Italic">
              <Italic className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} tooltip="Underline">
              <UnderlineIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} tooltip="Strike">
              <Strikethrough className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Group 2: Headings */}
          <div className="flex items-center gap-1 px-2 border-r border-slate-200">
            <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} tooltip="H1">
              <Heading1 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} tooltip="H2">
              <Heading2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} tooltip="H3">
              <Heading3 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()} active={editor.isActive('heading', { level: 4 })} tooltip="H4">
              <Heading4 className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Group 3: Alignment */}
          <div className="flex items-center gap-1 px-2 border-r border-slate-200">
            <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} tooltip="Align Left">
              <AlignLeft className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} tooltip="Align Center">
              <AlignCenter className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} tooltip="Align Right">
              <AlignRight className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('justify').run()} active={editor.isActive({ textAlign: 'justify' })} tooltip="Justify">
              <AlignJustify className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Group 4: Lists */}
          <div className="flex items-center gap-1 px-2 border-r border-slate-200">
            <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} tooltip="Bullet List">
              <List className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} tooltip="Ordered List">
              <ListOrdered className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Group 5: Insert */}
          <div className="flex items-center gap-1 px-2 border-r border-slate-200">
            <ToolbarButton onClick={addLink} tooltip="Insert Link">
              <LinkIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => fileInputRef.current?.click()} tooltip="Insert Image">
              <ImageIcon className="h-4 w-4" />
              <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            </ToolbarButton>
            <ToolbarButton onClick={addImageFromUrl} tooltip="Insert Image from URL">
              <ImagePlus className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} tooltip="Horizontal Rule">
              <Minus className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} tooltip="Blockquote">
              <Quote className="h-4 w-4" />
            </ToolbarButton>
          </div>

          {/* Group 6: Color, Size & CTA */}
          <div className="flex items-center gap-2 pl-2">
            <div className="flex items-center gap-1 border border-slate-300 rounded p-1 bg-white">
              <Type className="h-3 w-3 text-slate-500" />
              <input
                type="color"
                onInput={(e) => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()}
                value={editor.getAttributes('textStyle').color || '#000000'}
                className="h-4 w-4 p-0 border-none cursor-pointer"
              />
            </div>
            <div className="flex items-center gap-1 border border-slate-300 rounded p-1 bg-white">
              <span className="text-[10px] text-slate-500">Size</span>
              <select
                value={editor.getAttributes('textStyle').fontSize || ''}
                onMouseDown={() => {
                  const { from, to } = editor.state.selection;
                  savedSelection.current = { from, to };
                }}
                onChange={(e) => {
                  const size = e.target.value;
                  const sel = savedSelection.current;
                  const chain = sel ? editor.chain().focus().setTextSelection(sel) : editor.chain().focus();
                  if (!size) chain.unsetMark('textStyle').run();
                  else chain.setMark('textStyle', { fontSize: size }).run();
                }}
                className="h-6 text-[10px] rounded border border-slate-200 bg-white px-1"
              >
                <option value="">Default</option>
                {['10px','11px','12px','13px','14px','15px','16px','17px','18px','20px','22px','24px','26px','28px','32px','36px','40px','48px','56px','64px'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger>
                <Button variant="outline" size="sm" className="gap-2 text-xs h-8">
                  <LayoutTemplate className="h-3 w-3" />
                  Insert CTA Card
                </Button>
              </DialogTrigger>
              <DialogContent className="md:max-h-[90vh] overflow-y-auto md:max-w-[70vw]">
                <DialogHeader>
                  <DialogTitle>Insert CTA Card</DialogTitle>
                </DialogHeader>
                <CTACardForm
                  onSubmit={(data) => {
                    editor.chain().focus().insertContent({ type: 'ctaCard', attrs: data }).run();
                    setIsDialogOpen(false);
                  }}
                  onCancel={() => setIsDialogOpen(false)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>
      </TooltipProvider>

      <div className="overflow-x-auto [&::-webkit-scrollbar]:hidden" style={{ scrollbarWidth: 'none' }}>
        <EditorContent editor={editor} />
      </div>

      <div className="p-2 bg-slate-50 border border-t-0 rounded-b-md flex justify-between items-center text-[10px] text-slate-400 font-mono">
        <span>Tiptap Editor Active</span>
        <span>{editor.storage.characterCount?.words?.() || 0} words</span>
      </div>
    </div>
  );
}

function ToolbarButton({
  children, onClick, active = false, tooltip,
}: {
  children: React.ReactNode;
  onClick: () => void;
  active?: boolean;
  tooltip: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger>
        <Button
          variant="ghost"
          size="sm"
          className={`h-8 w-8 p-0 ${active ? 'bg-slate-200 text-slate-900' : 'text-slate-500 hover:bg-slate-100'}`}
          onClick={onClick}
          type="button"
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-[10px]">{tooltip}</TooltipContent>
    </Tooltip>
  );
}
