import type { CarouselImage } from "@/components/ui/image-carousel"

/*
 * Demo images for the Image Carousel pages. The skies and the traffic signal
 * are crops and composites of the dens.fm plates in public/media/music; the
 * two posters are drawn from the Dens-UI palette. All of them ship with the
 * repo, so they are safe to publish with the site.
 */
const base = `${import.meta.env.BASE_URL}media/carousel/`

export const demoImages: CarouselImage[] = [
  { src: `${base}dusk-ridge.jpg`, alt: "Orange cloud bank under a violet dusk sky", caption: "Dusk ridge" },
  { src: `${base}signal-day.jpg`, alt: "Traffic signal and a 40 sign against a bright blue sky", caption: "Signal, noon" },
  { src: `${base}palette-sheet.svg`, alt: "Poster of Mars Green, mint and orange rounded blocks on near-black", caption: "Palette sheet" },
  { src: `${base}night-clouds.jpg`, alt: "Pale clouds rising into a deep blue night", caption: "Night tower" },
  { src: `${base}dawn-clouds.jpg`, alt: "Peach clouds lit from below at dawn", caption: "First light" },
  { src: `${base}signal-dusk.jpg`, alt: "Traffic signal in silhouette against an orange dusk", caption: "Signal, dusk" },
  { src: `${base}sun-arc.svg`, alt: "Poster of a green half-sun with an orange core on mint", caption: "Half sun" },
  { src: `${base}day-clouds.jpg`, alt: "White cumulus clouds over a clear blue afternoon", caption: "Afternoon" },
  { src: `${base}signal-night.jpg`, alt: "Traffic signal at night with blue clouds behind", caption: "Signal, night" },
]
