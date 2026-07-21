import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  CreateMultipartUploadCommand,
  UploadPartCommand,
  CompleteMultipartUploadCommand,
  AbortMultipartUploadCommand,
  ListPartsCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "stream";

function required(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing env: ${name}`);
  return value;
}

export function isR2Configured() {
  return Boolean(
    process.env.R2_ACCOUNT_ID &&
      process.env.R2_ACCESS_KEY_ID &&
      process.env.R2_SECRET_ACCESS_KEY &&
      process.env.R2_BUCKET
  );
}

export function getR2Client() {
  return new S3Client({
    region: "auto",
    endpoint: `https://${required("R2_ACCOUNT_ID")}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: required("R2_ACCESS_KEY_ID"),
      secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
    },
  });
}

export function buildAssetKey(userId: string, assetId: string, filename: string) {
  const safe = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  return `users/${userId}/assets/${assetId}/${safe}`;
}

export function buildThumbKey(assetId: string, size: "256" | "1024" | "2048") {
  return `thumbs/${assetId}/${size}.webp`;
}

export async function getUploadPresignedUrl(
  key: string,
  mimeType: string,
  expiresIn = 3600
) {
  const client = getR2Client();
  const command = new PutObjectCommand({
    Bucket: required("R2_BUCKET"),
    Key: key,
    ContentType: mimeType,
  });
  return getSignedUrl(client, command, { expiresIn });
}

export async function getDownloadUrl(r2Key: string, expiresIn = 3600) {
  const client = getR2Client();
  const command = new GetObjectCommand({
    Bucket: required("R2_BUCKET"),
    Key: r2Key,
  });
  return getSignedUrl(client, command, { expiresIn });
}

export async function deleteObject(r2Key: string) {
  if (!isR2Configured()) return;
  const client = getR2Client();
  await client.send(
    new DeleteObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: r2Key,
    })
  );
}

export async function createMultipartUpload(key: string, mimeType: string) {
  const client = getR2Client();
  const result = await client.send(
    new CreateMultipartUploadCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      ContentType: mimeType,
    })
  );
  return { uploadId: result.UploadId!, key };
}

export async function signMultipartPart(
  key: string,
  uploadId: string,
  partNumber: number
) {
  const client = getR2Client();
  const command = new UploadPartCommand({
    Bucket: required("R2_BUCKET"),
    Key: key,
    UploadId: uploadId,
    PartNumber: partNumber,
  });
  return getSignedUrl(client, command, { expiresIn: 3600 });
}

export async function completeMultipartUpload(
  key: string,
  uploadId: string,
  parts: { ETag: string; PartNumber: number }[]
) {
  const client = getR2Client();
  await client.send(
    new CompleteMultipartUploadCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      UploadId: uploadId,
      MultipartUpload: { Parts: parts },
    })
  );
}

export async function abortMultipartUpload(key: string, uploadId: string) {
  const client = getR2Client();
  await client.send(
    new AbortMultipartUploadCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      UploadId: uploadId,
    })
  );
}

export async function listMultipartParts(key: string, uploadId: string) {
  const client = getR2Client();
  const result = await client.send(
    new ListPartsCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      UploadId: uploadId,
    })
  );
  return result.Parts ?? [];
}

export async function getObjectBuffer(r2Key: string) {
  const client = getR2Client();
  const result = await client.send(
    new GetObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: r2Key,
    })
  );
  const body = result.Body;
  if (!body) throw new Error("Empty R2 object body");
  const bytes = await body.transformToByteArray();
  return Buffer.from(bytes);
}

export async function putObjectBuffer(
  key: string,
  buffer: Buffer,
  contentType: string
) {
  const client = getR2Client();
  await client.send(
    new PutObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );
}

export async function getObjectStream(r2Key: string): Promise<Readable> {
  const client = getR2Client();
  const result = await client.send(
    new GetObjectCommand({
      Bucket: required("R2_BUCKET"),
      Key: r2Key,
    })
  );
  return result.Body as Readable;
}

export function publicUrlForKey(key: string) {
  const base = process.env.R2_PUBLIC_URL;
  if (!base) return null;
  return `${base.replace(/\/$/, "")}/${key}`;
}
