import { components } from "@/types/api";
import { MapIcon, Calendar1Icon, FootprintsIcon } from "lucide-react";
import {
  BlocksRenderer,
  type BlocksContent,
} from "@strapi/blocks-react-renderer";

import TripInfoItem from "./TripInfoItem";
import { formatDate } from "@/lib/strings";
import PhotoGallery from "./PhotoGallery";
import { unknown } from "zod";

// Vytáhneme si přesný typ jednoho článku ze schématu
type Article = components["schemas"]["Article"];

interface Props {
  article: Article;
}

export default function ArticleSingle({ article }: Props) {
  return (
    <div className="flex flex-col gap-y-4">
      {(article.tripLength != undefined ||
        article.mapsLink != undefined ||
        article.tripDate != undefined) && (
        <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
          {article.tripDate && (
            <TripInfoItem
              title="Datum akce"
              icon={<Calendar1Icon />}
              label={formatDate(article.tripDate)}
            />
          )}
          {article.tripLength && (
            <TripInfoItem
              title="Délka trasy"
              icon={<FootprintsIcon />}
              label={`${article.tripLength} km`}
            />
          )}
          {article.mapsLink && (
            <TripInfoItem
              title="Odkaz na mapu"
              icon={<MapIcon />}
              label="Mapa"
              href={article.mapsLink}
            />
          )}
        </ul>
      )}
      {Array.isArray(article.textRich) && article.textRich.length > 0 && (
        <div className="prose max-w-none text-slate-800">
          <BlocksRenderer content={article.textRich as BlocksContent} />
        </div>
      )}
      {article.photoGallery && article.photoGallery.length > 0 && (
        <PhotoGallery images={article.photoGallery} />
      )}
    </div>
  );
}
