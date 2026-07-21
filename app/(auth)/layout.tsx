import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-6 py-16">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_50%_at_50%_-20%,hsl(40_20%_18%_/_0.4),transparent_55%),linear-gradient(180deg,hsl(240_10%_4%),hsl(240_10%_6%))]" />
      <div className="relative w-full max-w-md">
        <Link
          href="/"
          className="mb-8 block text-center font-serif text-3xl tracking-tight"
        >
          FrameDeck
        </Link>
        {children}
      </div>
    </div>
  );
}
