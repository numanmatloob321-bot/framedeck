import { Queue } from "bullmq";
import IORedis from "ioredis";

let connection: IORedis | null = null;

export function isRedisConfigured() {
  return Boolean(process.env.REDIS_URL);
}

export function getRedisConnection() {
  if (!process.env.REDIS_URL) {
    throw new Error("REDIS_URL is not configured");
  }
  if (!connection) {
    connection = new IORedis(process.env.REDIS_URL, {
      maxRetriesPerRequest: null,
    });
  }
  return connection;
}

function getQueue(name: string) {
  return new Queue(name, { connection: getRedisConnection() });
}

export async function enqueueThumbnail(assetId: string) {
  if (!isRedisConfigured()) {
    // Process inline when Redis is unavailable (local/dev fallback).
    const { processThumbnail } = await import("@/workers/thumbnails");
    await processThumbnail(assetId);
    return { mode: "inline" as const };
  }

  const queue = getQueue("thumbnails");
  await queue.add("thumbnails", { assetId }, { removeOnComplete: 100 });
  return { mode: "queued" as const };
}

export async function enqueueZip(job: {
  shareId: string;
  assetIds: string[];
  guestEmail: string;
  guestName?: string;
}) {
  if (!isRedisConfigured()) {
    const { processZip } = await import("@/workers/zip");
    await processZip(job);
    return { mode: "inline" as const };
  }

  const queue = getQueue("zip");
  await queue.add("zip", job, { removeOnComplete: 50 });
  return { mode: "queued" as const };
}

export async function enqueueEmailDigest() {
  if (!isRedisConfigured()) return { mode: "skipped" as const };
  const queue = getQueue("email");
  await queue.add(
    "digest",
    {},
    {
      repeat: { every: 5 * 60 * 1000 },
      jobId: "client-activity-digest",
      removeOnComplete: 20,
    }
  );
  return { mode: "queued" as const };
}
