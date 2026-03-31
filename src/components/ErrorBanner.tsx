'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';

export default function ErrorBanner({
  message,
  onDismiss,
}: {
  message: string | null;
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(onDismiss, 10000);
    return () => clearTimeout(t);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 max-w-xl w-full bg-red-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center gap-3">
      <span className="flex-1 text-sm">{message}</span>
      <button onClick={onDismiss} className="shrink-0 hover:bg-red-700 rounded p-1">
        <X size={16} />
      </button>
    </div>
  );
}
