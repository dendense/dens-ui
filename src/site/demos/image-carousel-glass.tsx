import { ImageCarousel } from "@/components/ui/image-carousel"
import { demoImages } from "../parts/demo-images"

export default function ImageCarouselGlassDemo() {
  return <ImageCarousel className="max-w-[760px]" variant="glass-exit" images={demoImages} autoplay={3200} label="Poster run" />
}
