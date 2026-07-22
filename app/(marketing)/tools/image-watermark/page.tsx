import {
  ToolPage,
  toolMetadata,
} from "@/components/marketing/tool-page";

const tool = {
  title: "Image Watermark",
  description: "Add a simple watermark before sharing proofs.",
  body: "Protect preview images with a light watermark when you’re not ready for unrestricted downloads. Inside FrameDeck, you can also disable downloads on shares entirely.",
  steps: [
    "Upload your image",
    "Add text or logo watermark",
    "Export the protected preview",
  ],
};

export const metadata = toolMetadata(tool);

export default function Page() {
  return <ToolPage tool={tool} />;
}
