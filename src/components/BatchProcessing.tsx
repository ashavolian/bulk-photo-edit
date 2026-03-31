'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { Loader2, CheckCircle, XCircle, Clock } from 'lucide-react';
import ImagePreview from './ImagePreview';
import type { ImageFile, BatchJob } from '@/types';
import { POLL_INTERVAL_MS, MAX_POLL_ATTEMPTS } from '@/lib/constants';

export default function BatchProcessing({
  images,
  referenceBase64,
  onComplete,
}: {
  images: ImageFile[];
  referenceBase64: string;
  onComplete: (results: Array<{ name: string; url: string }>) => void;
}) {
  const [jobs, setJobs] = useState<BatchJob[]>(
    images.map((img) => ({
      imageId: img.id,
      imageName: img.name,
      runpodJobId: null,
      status: 'pending',
      resultBase64: null,
      error: null,
    }))
  );
  const [submitted, setSubmitted] = useState(false);
  const pollCount = useRef(0);
  const pollingRef = useRef(false);

  const submitBatch = useCallback(async () => {
    try {
      const res = await fetch('/api/batch/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          images: images.map((img) => ({ id: img.id, base64: img.base64 })),
          referenceBase64,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setJobs((prev) =>
        prev.map((job) => {
          const match = data.jobs.find((j: { imageId: string }) => j.imageId === job.imageId);
          if (!match) return job;
          return {
            ...job,
            runpodJobId: match.runpodJobId,
            status: match.error ? 'failed' : 'queued',
            error: match.error,
          };
        })
      );
      setSubmitted(true);
    } catch (err) {
      setJobs((prev) =>
        prev.map((job) => ({
          ...job,
          status: 'failed' as const,
          error: err instanceof Error ? err.message : 'Submission failed',
        }))
      );
    }
  }, [images, referenceBase64]);

  useEffect(() => {
    submitBatch();
  }, [submitBatch]);

  useEffect(() => {
    if (!submitted || pollingRef.current) return;

    pollingRef.current = true;

    const interval = setInterval(async () => {
      pollCount.current++;
      if (pollCount.current > MAX_POLL_ATTEMPTS) {
        clearInterval(interval);
        pollingRef.current = false;
        return;
      }

      setJobs((currentJobs) => {
        const incomplete = currentJobs.filter(
          (j) => j.runpodJobId && j.status !== 'completed' && j.status !== 'failed'
        );
        if (incomplete.length === 0) {
          clearInterval(interval);
          pollingRef.current = false;
          return currentJobs;
        }

        fetch('/api/batch/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            jobs: incomplete.map((j) => ({
              imageId: j.imageId,
              runpodJobId: j.runpodJobId,
            })),
          }),
        })
          .then((res) => res.json())
          .then((data) => {
            if (!data.statuses) return;
            setJobs((prev) =>
              prev.map((job) => {
                const s = data.statuses.find(
                  (st: { imageId: string }) => st.imageId === job.imageId
                );
                if (!s) return job;
                return {
                  ...job,
                  status:
                    s.status === 'COMPLETED'
                      ? 'completed'
                      : s.status === 'FAILED'
                        ? 'failed'
                        : s.status === 'IN_PROGRESS'
                          ? 'in-progress'
                          : job.status,
                  resultBase64: s.imageUrl ?? job.resultBase64,
                  error: s.error ?? job.error,
                };
              })
            );
          })
          .catch(() => {});

        return currentJobs;
      });
    }, POLL_INTERVAL_MS);

    return () => {
      clearInterval(interval);
      pollingRef.current = false;
    };
  }, [submitted]);

  const completed = jobs.filter((j) => j.status === 'completed').length;
  const failed = jobs.filter((j) => j.status === 'failed').length;
  const allDone = completed + failed === jobs.length;

  const statusIcon = (status: BatchJob['status']) => {
    switch (status) {
      case 'completed':
        return <CheckCircle size={14} className="text-green-400" />;
      case 'failed':
        return <XCircle size={14} className="text-red-400" />;
      case 'in-progress':
        return <Loader2 size={14} className="text-yellow-400 animate-spin" />;
      default:
        return <Clock size={14} className="text-zinc-500" />;
    }
  };

  const statusBadge = (status: BatchJob['status']) => {
    const map = {
      pending: { label: 'Pending', color: 'bg-zinc-700 text-zinc-300' },
      queued: { label: 'Queued', color: 'bg-blue-900 text-blue-300' },
      'in-progress': { label: 'Processing', color: 'bg-yellow-900 text-yellow-300' },
      completed: { label: 'Done', color: 'bg-green-900 text-green-300' },
      failed: { label: 'Failed', color: 'bg-red-900 text-red-300' },
    };
    return map[status];
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h2 className="text-xl font-semibold text-center text-zinc-300">Processing</h2>

      <div className="w-full bg-zinc-800 rounded-full h-2">
        <div
          className="bg-blue-500 h-2 rounded-full transition-all duration-500"
          style={{ width: `${((completed + failed) / jobs.length) * 100}%` }}
        />
      </div>
      <p className="text-sm text-zinc-400 text-center">
        {completed} of {jobs.length} completed{failed > 0 ? ` (${failed} failed)` : ''}
      </p>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
        {jobs.map((job) => {
          const img = images.find((i) => i.id === job.imageId);
          return (
            <div key={job.imageId} className="flex flex-col items-center gap-1">
              <ImagePreview
                src={job.resultBase64 ?? img?.previewUrl ?? ''}
                name={job.imageName}
                size="sm"
                badge={statusBadge(job.status)}
              />
              <div className="flex items-center gap-1">
                {statusIcon(job.status)}
              </div>
            </div>
          );
        })}
      </div>

      {allDone && (
        <button
          onClick={() => {
            const results = jobs
              .filter((j) => j.status === 'completed' && j.resultBase64)
              .map((j) => ({ name: j.imageName, url: j.resultBase64! }));
            onComplete(results);
          }}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 rounded-lg transition-colors"
        >
          View Results
        </button>
      )}
    </div>
  );
}
