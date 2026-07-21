import { Worker } from "bullmq";
import { getRedisConnection, isRedisConfigured } from "@/lib/queue";
import { processThumbnail } from "@/workers/thumbnails";
import { processZip } from "@/workers/zip";
import { processActivityDigest, processExpiringShares } from "@/workers/email";

async function main() {
  if (!isRedisConfigured()) {
    console.error("REDIS_URL is required to run workers");
    process.exit(1);
  }

  const connection = getRedisConnection();

  new Worker(
    "thumbnails",
    async (job) => {
      await processThumbnail(job.data.assetId);
    },
    { connection }
  );

  new Worker(
    "zip",
    async (job) => {
      await processZip(job.data);
    },
    { connection }
  );

  new Worker(
    "email",
    async (job) => {
      if (job.name === "digest") {
        await processActivityDigest();
        await processExpiringShares();
      }
    },
    { connection }
  );

  console.log("FrameDeck workers running: thumbnails, zip, email");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
