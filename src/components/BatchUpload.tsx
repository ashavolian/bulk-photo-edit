'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Loader2, Plus } from 'lucide-react';
import { v4 as uuid } from 'uuid';
import { fileToBase64 } from '@/lib/image-utils';
import ImagePreview from './ImagePreview';
import type { ImageFile } from '@/types';

export default function BatchUpload({
  onComplete,
}: {
  onComplete: (images: ImageFile[]) => void;
}) {
  const [images, setImages] = useState<ImageFile[]>([]);
  const [compressing, setCompressing] = useState(false);
  const [compressProgress, setCompressProgress] = useState({ current: 0, total: 0 });

  const onDrop = useCallback(async (files: File[]) => {
    const newImages: ImageFile[] = [];
    for (const file of files) {
      const base64 = await fileToBase64(file);
      newImages.push({
        id: uuid(),
        name: file.name,
        base64,
        previewUrl: base64,
      });
    }
    setImages((prev) => [...prev, ...newImages]);
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    noClick: images.length > 0,
    noKeyboard: images.length > 0,
  });

  const removeImage = (id: string) => {
    setImages((prev) => prev.filter((img) => img.id !== id));
  };

  const handleStartProcessing = async () => {
    setCompressing(true);
    setCompressProgress({ current: 0, total: images.length });

    const compressed: ImageFile[] = [];
    for (let i = 0; i < images.length; i++) {
      setCompressProgress({ current: i + 1, total: images.length });
      try {
        const res = await fetch('/api/compress', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ base64: images[i].base64 }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        compressed.push({ ...images[i], base64: data.base64, previewUrl: data.base64 });
      } catch {
        compressed.push(images[i]);
      }
    }

    setCompressing(false);
    onComplete(compressed);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-center text-zinc-300">Upload Photos</h2>
      <p className="text-sm text-zinc-400 text-center">
        Upload all the photos you want to apply the reference style to.
      </p>

      {images.length === 0 ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-700 hover:border-zinc-500'
          }`}
        >
          <input {...getInputProps()} />
          <Upload className="mx-auto text-zinc-500 mb-3" size={32} />
          <p className="text-sm text-zinc-400">Drag & drop images or click to browse</p>
        </div>
      ) : (
        <div {...getRootProps()} className="space-y-4">
          <input {...getInputProps()} />
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
            {images.map((img) => (
              <ImagePreview
                key={img.id}
                src={img.previewUrl}
                name={img.name}
                size="sm"
                onRemove={() => removeImage(img.id)}
              />
            ))}
          </div>
          <div className="flex items-center justify-between text-sm text-zinc-400">
            <span>{images.length} photo{images.length !== 1 ? 's' : ''} selected</span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                open();
              }}
              className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
            >
              <Plus size={14} /> Add more
            </button>
          </div>
        </div>
      )}

      {images.length > 0 && (
        <button
          onClick={handleStartProcessing}
          disabled={compressing}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {compressing ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Compressing {compressProgress.current} / {compressProgress.total}...
            </>
          ) : (
            'Start Processing'
          )}
        </button>
      )}
    </div>
  );
}
