import { ImageCarousel } from "@/components/ui/image-carousel"
import { demoImages } from "../parts/demo-images"

export default function ImageCarouselCinemaDemo() {
  return <ImageCarousel className="max-w-[760px]" variant="cinema-arc" images={demoImages} defaultIndex={3} label="Screening room" />
}
