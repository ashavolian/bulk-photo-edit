'use client';

import { Check } from 'lucide-react';
import type { AppStep } from '@/types';

const STEPS: { key: AppStep; label: string }[] = [
  { key: 'reference-upload', label: 'Reference' },
  { key: 'reference-edit', label: 'Edit' },
  { key: 'batch-upload', label: 'Upload' },
  { key: 'batch-processing', label: 'Process' },
  { key: 'results', label: 'Results' },
];

export default function StepIndicator({ currentStep }: { currentStep: AppStep }) {
  const currentIdx = STEPS.findIndex((s) => s.key === currentStep);

  return (
    <div className="flex items-center justify-center gap-1 mb-8">
      {STEPS.map((step, i) => {
        const isCompleted = i < currentIdx;
        const isCurrent = i === currentIdx;

        return (
          <div key={step.key} className="flex items-center">
            <div className="flex flex-col items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium border-2 transition-colors ${
                  isCompleted
                    ? 'bg-green-500 border-green-500 text-white'
                    : isCurrent
                      ? 'bg-white border-blue-500 text-blue-500'
                      : 'bg-zinc-800 border-zinc-600 text-zinc-500'
                }`}
              >
                {isCompleted ? <Check size={14} /> : i + 1}
              </div>
              <span
                className={`text-[10px] mt-1 ${
                  isCurrent ? 'text-blue-400' : isCompleted ? 'text-green-400' : 'text-zinc-500'
                }`}
              >
                {step.label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div
                className={`w-8 h-0.5 mx-1 mb-4 ${
                  i < currentIdx ? 'bg-green-500' : 'bg-zinc-700'
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
