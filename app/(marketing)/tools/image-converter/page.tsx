import {
  ToolPage,
  toolMetadata,
} from "@/components/marketing/tool-page";

const tool = {
  title: "Image Converter",
  description: "Convert images between common formats for client delivery.",
  body: "Need JPG from PNG, or a web-friendly version of a large export? Use this free converter when you’re preparing assets outside a full gallery share.",
  steps: [
    "Choose your source image",
    "Pick the output format",
    "Download the converted file",
  ],
};

export const metadata = toolMetadata(tool);

export default function Page() {
  return <ToolPage tool={tool} />;
}
