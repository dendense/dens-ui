import { ImageCarousel } from "@/components/ui/image-carousel"
import { demoImages } from "../parts/demo-images"

export default function ImageCarouselSpiralDemo() {
  return <ImageCarousel className="max-w-[760px]" variant="spiral" images={demoImages} label="Sky studies" />
}
