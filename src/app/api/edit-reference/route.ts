import { NextResponse } from 'next/server';
import { runSync } from '@/lib/runpod';

export async function POST(request: Request) {
  try {
    const { base64, prompt } = await request.json();

    if (!base64 || !prompt) {
      return NextResponse.json(
        { error: 'base64 and prompt are required' },
        { status: 400 }
      );
    }

    const result = await runSync({
      prompt,
      images: [base64],
      resolution: '1k',
      output_format: 'png',
      enable_safety_checker: true,
    });

    const imageUrl = result?.output?.result;
    if (!imageUrl) {
      return NextResponse.json(
        { error: 'No image returned from RunPod' },
        { status: 502 }
      );
    }

    return NextResponse.json({ imageUrl });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Edit failed';
    const status = message.includes('401') ? 401 : 502;
    return NextResponse.json({ error: message }, { status });
  }
}
