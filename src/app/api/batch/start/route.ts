import { NextResponse } from 'next/server';
import { runAsync } from '@/lib/runpod';
import { BATCH_EDIT_PROMPT } from '@/lib/constants';

export async function POST(request: Request) {
  try {
    const { images, referenceBase64 } = await request.json();

    if (!images?.length || !referenceBase64) {
      return NextResponse.json(
        { error: 'images and referenceBase64 are required' },
        { status: 400 }
      );
    }

    const results = await Promise.allSettled(
      images.map(async (img: { id: string; base64: string }) => {
        const result = await runAsync({
          prompt: BATCH_EDIT_PROMPT,
          images: [img.base64, referenceBase64],
          resolution: '1k',
          output_format: 'png',
          enable_safety_checker: true,
        });
        return { imageId: img.id, runpodJobId: result.id, error: null };
      })
    );

    const jobs = results.map((r, i) => {
      if (r.status === 'fulfilled') return r.value;
      return {
        imageId: images[i].id,
        runpodJobId: null,
        error: r.reason instanceof Error ? r.reason.message : 'Submission failed',
      };
    });

    return NextResponse.json({ jobs });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Batch start failed' },
      { status: 500 }
    );
  }
}
