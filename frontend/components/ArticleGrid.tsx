import { components } from "@/types/api";
import { formatDate } from "@/lib/strings";
import LinkButton from "./LinkButton";
import { ArrowRightIcon } from "lucide-react";
import Pagination from "./Pagination";
import Image from "next/image";
// Vytáhneme si přesný typ ze schématu
type ArticleListResponse = components["schemas"]["ArticleListResponse"];

interface Props {
  articlesResponse: ArticleListResponse;
}

export default function ArticleGrid({ articlesResponse }: Props) {
  // Ošetříme undefined stav, pokud by Strapi vrátilo prázdnou odpověď
  const articles = articlesResponse.data ?? [];
  const pagination = articlesResponse.meta?.pagination;
  const baseUrl = process.env.STRAPI_API_URL || "http://localhost:1337";

  return (
    <div className="flex flex-col gap-2">
      <div className="grid gap-2 md:grid-cols-2">
        {articles.map((doc: any) => {
          return (
            <div
              key={doc.id}
              className="border rounded-3xl bg-white border-slate-200 p-2 md:p-4 flex flex-col gap-2"
            >
              <h2 className="text-2xl">{doc.title}</h2>

              {/* Ošetření nepovinného createdAt pro TS */}
              <p title="Datum vytvoření příspěvku">
                {doc.createdAt ? formatDate(doc.createdAt) : ""}
              </p>

              {/* Změněno z doc.description na doc.text podle OpenAPI schématu */}
              <div className="line-clamp-2 flex-1">{doc.text}</div>
              {doc.cover && doc.cover.url && (
                <div className="relative aspect-video overflow-hidden rounded-lg"> 
                <img
                    src={`${baseUrl}${doc.cover.url}`}
                    alt={doc.title}
                                  className="object-cover w-full h-full"

                    width={400}
                    height={225}
                />
                </div>
              )
                      
              }
              <div>
                <LinkButton
                  href={`/posts/${doc.id}-${doc.slug}`}
                  label={"Přečíst"}
                  icon={<ArrowRightIcon />}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Pokud stránkování existuje a má smysl (více než 1 stránka), vykreslíme ho */}
      {pagination && (pagination.pageCount ?? 1) > 1 && (
        <Pagination
          baseUrl={"/"}
          totalPages={pagination.pageCount ?? 1}
          currentPage={pagination.page ?? 1}
        />
      )}
    </div>
  );
}
