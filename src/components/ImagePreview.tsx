'use client';

import { X } from 'lucide-react';

export default function ImagePreview({
  src,
  name,
  onRemove,
  badge,
  size = 'md',
}: {
  src: string;
  name: string;
  onRemove?: () => void;
  badge?: { label: string; color: string };
  size?: 'sm' | 'md' | 'lg';
}) {
  const dims = { sm: 'w-20 h-20', md: 'w-32 h-32', lg: 'w-48 h-48' }[size];

  return (
    <div className="relative group flex flex-col items-center">
      <div className={`${dims} relative rounded-lg overflow-hidden bg-zinc-800`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} className="w-full h-full object-cover" />
        {onRemove && (
          <button
            onClick={onRemove}
            className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X size={12} className="text-white" />
          </button>
        )}
        {badge && (
          <span
            className={`absolute bottom-1 left-1 text-[9px] font-medium px-1.5 py-0.5 rounded ${badge.color}`}
          >
            {badge.label}
          </span>
        )}
      </div>
      <span className="text-[10px] text-zinc-400 mt-1 max-w-full truncate">{name}</span>
    </div>
  );
}
