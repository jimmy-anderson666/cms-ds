'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { ImageIcon, Upload, X, Loader2 } from 'lucide-react';
import Image from 'next/image';
import { toast } from 'sonner';

interface BannerImageUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export function BannerImageUpload({ value, onChange }: BannerImageUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('File size exceeds 5MB');
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.url) {
        onChange(data.url);
        toast.success('Banner uploaded');
      }
    } catch (error) {
      toast.error('Failed to upload banner');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div 
        className={`relative aspect-video rounded-lg border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all duration-300 ${
          value ? 'border-primary/50' : 'border-slate-200 hover:border-primary/50 bg-slate-50/50'
        }`}
      >
        {value ? (
          <>
            <Image
              src={value}
              alt="Banner"
              fill
              className="object-cover"
            />
            <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
              >
                Change Image
              </Button>
              <Button 
                variant="destructive" 
                size="sm" 
                onClick={() => onChange('')}
                disabled={isUploading}
              >
                Remove
              </Button>
            </div>
          </>
        ) : (
          <div className="flex flex-col items-center text-center p-6 space-y-2">
            <div className="p-3 bg-white rounded-full shadow-sm">
              <ImageIcon className="h-6 w-6 text-slate-400" />
            </div>
            <div>
              <p className="text-sm font-medium">Click to upload banner image</p>
              <p className="text-xs text-muted-foreground">Recommended ratio 16:9 (Max 5MB)</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className="mt-2"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 mr-2" />}
              Upload Image
            </Button>
          </div>
        )}
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*"
          onChange={handleUpload}
        />
      </div>
    </div>
  );
}
