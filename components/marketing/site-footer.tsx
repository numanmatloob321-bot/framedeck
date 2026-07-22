import Link from "next/link";

const columns = [
  {
    title: "Product",
    links: [
      { href: "/pricing", label: "Pricing" },
      { href: "/help", label: "Help" },
      { href: "/changelog", label: "Changelog" },
      { href: "/showcase", label: "Showcase" },
      { href: "/affiliate", label: "Affiliate program" },
    ],
  },
  {
    title: "Company",
    links: [
      { href: "/blog", label: "Blog" },
      { href: "/about", label: "About" },
      { href: "/support", label: "Support" },
    ],
  },
  {
    title: "Tools",
    links: [
      { href: "/tools/image-converter", label: "Image Converter" },
      { href: "/tools/image-compressor", label: "Image Compressor" },
      { href: "/tools/image-watermark", label: "Image Watermark" },
      { href: "/tools/image-viewer", label: "Image Viewer" },
      { href: "/tools/exif-viewer", label: "EXIF Viewer" },
    ],
  },
  {
    title: "Comparison",
    links: [
      { href: "/vs/shootproof", label: "vs Shootproof" },
      { href: "/vs/pixieset", label: "vs Pixieset" },
      { href: "/vs/picdrop", label: "vs PicDrop" },
      { href: "/vs/smugmug", label: "vs SmugMug" },
    ],
  },
  {
    title: "Connect",
    links: [
      { href: "/contact", label: "Contact Us" },
      { href: "https://x.com", label: "X (Twitter)", external: true },
      { href: "https://instagram.com", label: "Instagram", external: true },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/40">
      <div className="mx-auto max-w-6xl px-6 py-16">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold text-foreground">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.href}>
                    {"external" in link && link.external ? (
                      <a
                        href={link.href}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </a>
                    ) : (
                      <Link
                        href={link.href}
                        className="text-sm text-muted-foreground transition-colors hover:text-foreground"
                      >
                        {link.label}
                      </Link>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[1.15rem] font-semibold italic tracking-tight">
            framedeck
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
            <Link href="/imprint" className="hover:text-foreground">
              Imprint
            </Link>
            <Link href="/privacy" className="hover:text-foreground">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-foreground">
              Terms
            </Link>
            <span>© {new Date().getFullYear()} FrameDeck</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
