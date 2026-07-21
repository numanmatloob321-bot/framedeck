import { PassThrough } from "stream";
import { db } from "@/lib/db";

// archiver ships as CJS
// eslint-disable-next-line @typescript-eslint/no-require-imports
const archiver = require("archiver") as (format: string, options?: object) => import("stream").Writable & {
  append: (source: unknown, data?: { name: string }) => void;
  finalize: () => Promise<void>;
  pipe: (dest: NodeJS.WritableStream) => NodeJS.WritableStream;
};
import {
  getDownloadUrl,
  getObjectStream,
  isR2Configured,
  putObjectBuffer,
} from "@/lib/r2";
import { sendEmail, zipReadyEmailHtml } from "@/lib/email";

export async function processZip(job: {
  shareId: string;
  assetIds: string[];
  guestEmail: string;
  guestName?: string;
}) {
  const share = await db.share.findUnique({
    where: { id: job.shareId },
    include: {
      gallery: true,
      user: { select: { name: true, email: true } },
    },
  });

  if (!share || !isR2Configured()) return;

  const assets = await db.asset.findMany({
    where: {
      id: { in: job.assetIds },
      galleryId: share.galleryId,
      status: "READY",
    },
  });

  if (assets.length === 0) return;

  const archive = archiver("zip", { zlib: { level: 9 } });
  const pass = new PassThrough();
  const chunks: Buffer[] = [];

  pass.on("data", (chunk) => chunks.push(Buffer.from(chunk)));
  archive.pipe(pass);

  for (const asset of assets) {
    const stream = await getObjectStream(asset.r2Key);
    archive.append(stream, { name: asset.filename });
  }

  await archive.finalize();
  await new Promise<void>((resolve, reject) => {
    pass.on("end", () => resolve());
    pass.on("error", reject);
  });

  const zipBuffer = Buffer.concat(chunks);
  const zipKey = `zips/${share.id}/${Date.now()}.zip`;
  await putObjectBuffer(zipKey, zipBuffer, "application/zip");
  const downloadUrl = await getDownloadUrl(zipKey, 60 * 60 * 24);

  await sendEmail({
    to: job.guestEmail,
    subject: `Your FrameDeck download — ${share.gallery.name}`,
    html: zipReadyEmailHtml({
      guestName: job.guestName,
      downloadUrl,
      galleryName: share.gallery.name,
    }),
  });
}
