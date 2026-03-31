import { NextResponse } from 'next/server';
import { pollStatus } from '@/lib/runpod';

export async function POST(request: Request) {
  try {
    const { jobs } = await request.json();

    if (!jobs?.length) {
      return NextResponse.json(
        { error: 'jobs array is required' },
        { status: 400 }
      );
    }

    const results = await Promise.allSettled(
      jobs.map(async (job: { imageId: string; runpodJobId: string }) => {
        const status = await pollStatus(job.runpodJobId);
        return {
          imageId: job.imageId,
          runpodJobId: job.runpodJobId,
          status: status.status,
          imageUrl: status.output?.result ?? null,
          error: status.error ?? null,
        };
      })
    );

    const statuses = results.map((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      return {
        imageId: jobs[i].imageId,
        runpodJobId: jobs[i].runpodJobId,
        status: 'FAILED',
        imageUrl: null,
        error: r.reason instanceof Error ? r.reason.message : 'Status check failed',
      };
    });

    return NextResponse.json({ statuses });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Status check failed' },
      { status: 500 }
    );
  }
}
