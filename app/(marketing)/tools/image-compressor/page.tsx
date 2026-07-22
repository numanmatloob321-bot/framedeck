import {
  ToolPage,
  toolMetadata,
} from "@/components/marketing/tool-page";

const tool = {
  title: "Image Compressor",
  description: "Shrink image file size without losing the story of the frame.",
  body: "Compress proofs and previews before sending email attachments or uploading drafts. For full shoots, FrameDeck galleries handle delivery at scale.",
  steps: [
    "Upload the image you want to shrink",
    "Choose a quality target",
    "Download the compressed result",
  ],
};

export const metadata = toolMetadata(tool);

export default function Page() {
  return <ToolPage tool={tool} />;
}
