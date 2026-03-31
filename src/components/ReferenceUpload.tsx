'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Loader2 } from 'lucide-react';
import { fileToBase64 } from '@/lib/image-utils';
import ImagePreview from './ImagePreview';

export default function ReferenceUpload({
  onComplete,
}: {
  onComplete: (base64: string, skipEdit: boolean) => void;
}) {
  const [preview, setPreview] = useState<string | null>(null);
  const [compressed, setCompressed] = useState<string | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [sizeInfo, setSizeInfo] = useState<{ original: number; compressed: number } | null>(null);

  const onDrop = useCallback(async (files: File[]) => {
    const file = files[0];
    if (!file) return;

    setCompressing(true);
    try {
      const base64 = await fileToBase64(file);
      setPreview(base64);

      const res = await fetch('/api/compress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64 }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setCompressed(data.base64);
      setSizeInfo({ original: data.originalSize, compressed: data.compressedSize });
    } catch {
      setPreview(null);
    } finally {
      setCompressing(false);
    }
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [] },
    maxFiles: 1,
  });

  const formatSize = (bytes: number) =>
    bytes > 1024 * 1024
      ? `${(bytes / 1024 / 1024).toFixed(1)} MB`
      : `${(bytes / 1024).toFixed(0)} KB`;

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-center text-zinc-300">Upload Reference Image</h2>
      <p className="text-sm text-zinc-400 text-center">
        This image will be used as the style reference for color correction across all your photos.
      </p>

      {!compressed ? (
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors ${
            isDragActive ? 'border-blue-500 bg-blue-500/10' : 'border-zinc-700 hover:border-zinc-500'
          }`}
        >
          <input {...getInputProps()} />
          {compressing ? (
            <Loader2 className="mx-auto animate-spin text-zinc-400" size={32} />
          ) : (
            <>
              <Upload className="mx-auto text-zinc-500 mb-3" size={32} />
              <p className="text-sm text-zinc-400">
                Drag & drop an image or click to browse
              </p>
            </>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex justify-center">
            <ImagePreview src={compressed} name="Reference" size="lg" />
          </div>
          {sizeInfo && (
            <p className="text-xs text-zinc-500 text-center">
              {formatSize(sizeInfo.original)} → {formatSize(sizeInfo.compressed)}
            </p>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => onComplete(compressed, false)}
              className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white py-2 rounded-lg text-sm transition-colors"
            >
              Edit Reference First
            </button>
            <button
              onClick={() => onComplete(compressed, true)}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm transition-colors"
            >
              Use As-Is
            </button>
          </div>
          <button
            onClick={() => {
              setPreview(null);
              setCompressed(null);
              setSizeInfo(null);
            }}
            className="w-full text-xs text-zinc-500 hover:text-zinc-300"
          >
            Choose a different image
          </button>
        </div>
      )}
    </div>
  );
}
