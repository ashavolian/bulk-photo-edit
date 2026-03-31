'use client';

import { useState, useCallback } from 'react';
import type { AppStep, ImageFile } from '@/types';
import StepIndicator from '@/components/StepIndicator';
import ErrorBanner from '@/components/ErrorBanner';
import ReferenceUpload from '@/components/ReferenceUpload';
import ReferenceEdit from '@/components/ReferenceEdit';
import BatchUpload from '@/components/BatchUpload';
import BatchProcessing from '@/components/BatchProcessing';
import ResultsDownload from '@/components/ResultsDownload';

export default function Home() {
  const [step, setStep] = useState<AppStep>('reference-upload');
  const [error, setError] = useState<string | null>(null);
  const [referenceBase64, setReferenceBase64] = useState('');
  const [batchImages, setBatchImages] = useState<ImageFile[]>([]);
  const [results, setResults] = useState<Array<{ name: string; url: string }>>([]);

  const handleStartOver = useCallback(() => {
    setStep('reference-upload');
    setReferenceBase64('');
    setBatchImages([]);
    setResults([]);
  }, []);

  return (
    <div className="flex-1 flex flex-col">
      <header className="border-b border-zinc-800 px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <h1 className="text-lg font-bold text-white">Bulk Photo Edit</h1>
        </div>
      </header>

      <main className="flex-1 px-6 py-8">
        <div className="max-w-3xl mx-auto">
          <StepIndicator currentStep={step} />
          <ErrorBanner message={error} onDismiss={() => setError(null)} />

          {step === 'reference-upload' && (
            <ReferenceUpload
              onComplete={(base64, skipEdit) => {
                setReferenceBase64(base64);
                setStep(skipEdit ? 'batch-upload' : 'reference-edit');
              }}
            />
          )}

          {step === 'reference-edit' && (
            <ReferenceEdit
              originalBase64={referenceBase64}
              onComplete={(finalBase64) => {
                setReferenceBase64(finalBase64);
                setStep('batch-upload');
              }}
            />
          )}

          {step === 'batch-upload' && (
            <BatchUpload
              onComplete={(images) => {
                setBatchImages(images);
                setStep('batch-processing');
              }}
            />
          )}

          {step === 'batch-processing' && (
            <BatchProcessing
              images={batchImages}
              referenceBase64={referenceBase64}
              onComplete={(res) => {
                setResults(res);
                setStep('results');
              }}
            />
          )}

          {step === 'results' && (
            <ResultsDownload
              results={results}
              totalCount={batchImages.length}
              onStartOver={handleStartOver}
            />
          )}
        </div>
      </main>
    </div>
  );
}
