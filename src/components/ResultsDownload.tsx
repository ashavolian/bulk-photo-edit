'use client';

import { useState } from 'react';
import { Download, Loader2, RotateCcw } from 'lucide-react';

export default function ResultsDownload({
  results,
  totalCount,
  onStartOver,
}: {
  results: Array<{ name: string; url: string }>;
  totalCount: number;
  onStartOver: () => void;
}) {
  const [downloading, setDownloading] = useState(false);

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const res = await fetch('/api/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ images: results }),
      });

      if (!res.ok) throw new Error('Download failed');

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'bulk-edited-photos.zip';
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert('Failed to generate zip. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  const failed = totalCount - results.length;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-center text-zinc-300">Results</h2>
      <p className="text-sm text-zinc-400 text-center">
        {results.length} of {totalCount} images edited successfully
        {failed > 0 ? ` (${failed} failed)` : ''}
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {results.map((img, i) => (
          <div key={i} className="rounded-lg overflow-hidden bg-zinc-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={img.url} alt={img.name} className="w-full aspect-square object-cover" />
            <p className="text-[10px] text-zinc-400 p-1 truncate">{img.name}</p>
          </div>
        ))}
      </div>

      <div className="flex gap-3">
        <button
          onClick={onStartOver}
          className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
        >
          <RotateCcw size={14} /> Start Over
        </button>
        <button
          onClick={handleDownload}
          disabled={downloading || results.length === 0}
          className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
        >
          {downloading ? (
            <>
              <Loader2 size={16} className="animate-spin" /> Generating ZIP...
            </>
          ) : (
            <>
              <Download size={16} /> Download ZIP
            </>
          )}
        </button>
      </div>
    </div>
  );
}
