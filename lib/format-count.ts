export function formatCount(n: number) {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M+`;
  if (n >= 10_000) return `${Math.floor(n / 1000)}k+`;
  if (n >= 1000) return n.toLocaleString("en-US");
  return String(n);
}
