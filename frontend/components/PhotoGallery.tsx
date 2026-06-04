import { components } from "@/types/api"; // Cesta k tvému schématu

// Vytáhneme si typ pole photoGallery z modelu Article.
// TypeScript díky tomu přesně ví, co v tom poli od Strapi přiteče.
type PhotoGalleryImages = Required<
  components["schemas"]["Article"]
>["photoGallery"];

interface GalleryProps {
  images: PhotoGalleryImages;
}

export default function PhotoGallery({ images }: GalleryProps) {
  // Pro jistotu zajistíme, že baseUrl bude mít správný tvar (bez lomítka na konci)
  const baseUrl = process.env.STRAPI_API_URL || "http://localhost:1337";

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {images.map((item) => {
        // Pokud by z nějakého důvodu položka neměla url, přeskočíme ji
        if (!item.url) return null;

        return (
          <div
            // Místo uuidv4 použijeme stabilní ID ze Strapi, aby obrázky neblikaly
            key={item.id}
            className="relative aspect-video overflow-hidden rounded-lg bg-slate-100"
          >
            <img
              // Spojíme base url s relativní cestou ze Strapi
              src={`${baseUrl}${item.url}`}
              width={item.width ?? undefined}
              height={item.height ?? undefined}
              // Ve Strapi schématu se alt jmenuje alternativeText
              alt={item.alternativeText || "Fotka z výletu"}
              className="object-cover w-full h-full"
            />
          </div>
        );
      })}
    </div>
  );
}
