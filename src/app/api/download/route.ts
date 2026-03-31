import JSZip from 'jszip';

export async function POST(request: Request) {
  try {
    const { images } = await request.json();

    if (!images?.length) {
      return new Response(JSON.stringify({ error: 'images array is required' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const zip = new JSZip();

    for (const img of images as Array<{ name: string; url: string }>) {
      const res = await fetch(img.url);
      const buffer = await res.arrayBuffer();
      const ext = img.name.replace(/.*\./, '');
      const baseName = img.name.replace(/\.[^.]+$/, '');
      zip.file(`edited_${baseName}.${ext || 'jpg'}`, buffer);
    }

    const zipData = await zip.generateAsync({
      type: 'uint8array',
      compression: 'DEFLATE',
      compressionOptions: { level: 1 },
    });

    return new Response(zipData.buffer as ArrayBuffer, {
      headers: {
        'Content-Type': 'application/zip',
        'Content-Disposition': 'attachment; filename="bulk-edited-photos.zip"',
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : 'Zip generation failed',
      }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
