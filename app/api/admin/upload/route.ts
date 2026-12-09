import { handleUpload, type HandleUploadBody } from '@vercel/blob/client';
import { signedIn } from '@/lib/admin/server';

/** Issues short-lived upload tokens so the admin panel can put photos and files in Vercel Blob. */

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return Response.json({ error: 'Photo storage (Vercel Blob) is not connected to this website yet.' }, { status: 404 });
  }
  try {
    const body = (await req.json()) as HandleUploadBody;
    const result = await handleUpload({
      body,
      request: req,
      onBeforeGenerateToken: async (pathname) => {
        if (!(await signedIn())) throw new Error('Your admin session has ended. Please sign in again.');
        if (!/^uploads\/[a-z0-9-]+\.[a-z0-9]+$/.test(pathname)) throw new Error('Bad file name.');
        return {
          allowedContentTypes: [
            'image/*',
            'application/pdf',
            'application/msword',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
            'application/vnd.ms-excel',
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'application/vnd.ms-powerpoint',
            'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          ],
          maximumSizeInBytes: 15 * 1024 * 1024,
          addRandomSuffix: true,
        };
      },
    });
    return Response.json(result);
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
