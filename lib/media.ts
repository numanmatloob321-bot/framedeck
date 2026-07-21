import { getDownloadUrl, isR2Configured, publicUrlForKey } from "@/lib/r2";

export async function resolveMediaUrl(key: string | null | undefined) {
  if (!key) return null;
  const publicUrl = publicUrlForKey(key);
  if (publicUrl) return publicUrl;
  if (!isR2Configured()) return null;
  try {
    return await getDownloadUrl(key, 60 * 60);
  } catch {
    return null;
  }
}
