import {
  ToolPage,
  toolMetadata,
} from "@/components/marketing/tool-page";

const tool = {
  title: "Image Viewer",
  description: "Quickly preview images in the browser.",
  body: "A lightweight viewer for checking frames before they go into a gallery. For client-facing review with comments and approvals, use a FrameDeck share link.",
  steps: [
    "Open or drop an image",
    "Zoom and inspect details",
    "Move to the next file in your set",
  ],
};

export const metadata = toolMetadata(tool);

export default function Page() {
  return <ToolPage tool={tool} />;
}
