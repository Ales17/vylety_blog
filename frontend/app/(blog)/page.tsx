import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { backendSvc } from "@/service/backendSvc";
import ArticleGrid from "@/components/ArticleGrid";

export const metadata: Metadata = {
  title: `Hlavní stránka | ${process.env.NEXT_PUBLIC_WEBSITE_NAME}`,
};

interface Props {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function Home({ searchParams }: Props) {
  const cookieStore = await cookies();
  const token = cookieStore.get("strapi_jwt")?.value;

  if (!token) {
    redirect("/login");
  }

  const params = await searchParams;

  const currentPage = typeof params.page === "string" ? Number(params.page) : 1;

  const articlesResponse = await backendSvc.getArticles(token, currentPage, 6);

  return (
    <div>
      <div>
        <ArticleGrid articlesResponse={articlesResponse} />
      </div>
    </div>
  );
}
