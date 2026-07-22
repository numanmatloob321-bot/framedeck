import {
  ToolPage,
  toolMetadata,
} from "@/components/marketing/tool-page";

const tool = {
  title: "EXIF Viewer",
  description: "Inspect camera metadata embedded in your photos.",
  body: "Check shutter, aperture, ISO, and lens data when you’re organizing selects or verifying capture settings. FrameDeck keeps the creative delivery workflow in one place when you’re ready to share.",
  steps: [
    "Upload a photo with EXIF data",
    "Review camera and capture fields",
    "Copy details you need for notes or delivery",
  ],
};

export const metadata = toolMetadata(tool);

export default function Page() {
  return <ToolPage tool={tool} />;
}
