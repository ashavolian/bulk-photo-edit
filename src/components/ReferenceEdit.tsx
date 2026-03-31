'use client';

import { useState } from 'react';
import { Loader2, RotateCcw } from 'lucide-react';
import ImagePreview from './ImagePreview';

export default function ReferenceEdit({
  originalBase64,
  onComplete,
}: {
  originalBase64: string;
  onComplete: (finalBase64: string) => void;
}) {
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [editedUrl, setEditedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleEdit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/edit-reference', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base64: originalBase64, prompt }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setEditedUrl(data.imageUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Edit failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-center text-zinc-300">Edit Reference Image</h2>

      <div className="flex gap-6 justify-center">
        <div className="text-center">
          <p className="text-xs text-zinc-500 mb-2">Original</p>
          <ImagePreview src={originalBase64} name="Original" size="lg" />
        </div>
        {editedUrl && (
          <div className="text-center">
            <p className="text-xs text-zinc-500 mb-2">Edited</p>
            <ImagePreview src={editedUrl} name="Edited" size="lg" />
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-400 text-center">{error}</p>}

      {!editedUrl ? (
        <div className="space-y-3">
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe how to edit this image, e.g. 'increase warmth, add golden tones, boost saturation slightly'"
            className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 h-24 resize-none"
          />
          <button
            onClick={handleEdit}
            disabled={loading || !prompt.trim()}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-700 disabled:text-zinc-500 text-white font-medium py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Processing...
              </>
            ) : (
              'Apply Edit'
            )}
          </button>
        </div>
      ) : (
        <div className="flex gap-3">
          <button
            onClick={() => {
              setEditedUrl(null);
              setPrompt('');
            }}
            className="flex-1 bg-zinc-700 hover:bg-zinc-600 text-white py-2 rounded-lg text-sm transition-colors flex items-center justify-center gap-2"
          >
            <RotateCcw size={14} /> Try Again
          </button>
          <button
            onClick={() => onComplete(editedUrl)}
            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg text-sm transition-colors"
          >
            Accept & Continue
          </button>
        </div>
      )}

      <button
        onClick={() => onComplete(originalBase64)}
        className="w-full text-xs text-zinc-500 hover:text-zinc-300"
      >
        Skip editing — use original instead
      </button>
    </div>
  );
}
