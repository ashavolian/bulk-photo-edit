import { NextResponse } from 'next/server';
import { compressImage } from '@/lib/compress';
import { base64ToBuffer, bufferToBase64 } from '@/lib/image-utils';

export async function POST(request: Request) {
  try {
    const { base64 } = await request.json();
    if (!base64) {
      return NextResponse.json({ error: 'base64 is required' }, { status: 400 });
    }

    const inputBuffer = base64ToBuffer(base64);
    const outputBuffer = await compressImage(inputBuffer);

    return NextResponse.json({
      base64: bufferToBase64(outputBuffer),
      originalSize: inputBuffer.length,
      compressedSize: outputBuffer.length,
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Compression failed' },
      { status: 500 }
    );
  }
}
