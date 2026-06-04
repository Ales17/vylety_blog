import ArticleSingle from "@/components/ArticleSingle";
import PageWrapper from "@/components/PageWrapper";
import { backendSvc } from "@/service/backendSvc";
import { cookies } from "next/headers";
import { redirect, notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const cookieStore = await cookies();
  const token = cookieStore.get("strapi_jwt")?.value;

  // ID je první část slug před pomlčkou, např. "123-nazev-clanku" -> ID je 123
  const id = slug.split("-")[0];

  if (!token || isNaN(Number(id))) {
    return { title: `Příspěvek | ${process.env.NEXT_PUBLIC_WEBSITE_NAME}` };
  }

  const article = await backendSvc.getArticleDetail(id, token);

  if (!article) {
    notFound();
  }

  return {
    title: `${article.title || "Příspěvek"} | ${process.env.NEXT_PUBLIC_WEBSITE_NAME}`,
  };
}

export default async function Page({ params }: Props) {
  const cookieStore = await cookies();
  const token = cookieStore.get("strapi_jwt")?.value;

  if (!token) {
    redirect("/login");
  }

  const { slug } = await params;

  // Taháme ID ze slugu stejným způsobem i pro samotný render stránky
  const id = slug.split("-")[0];

  if (isNaN(Number(id))) {
    notFound();
  }

  // Voláme novou metodu z backendSvc, která filtruje přes Strapi filters
  const article = await backendSvc.getArticleDetail(id, token);

  if (!article) {
    return (
      <PageWrapper pageName="Chyba">
        <div className="text-center py-12 text-slate-500">
          Článek nenalezen.
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper
      pageName={article.title || "Příspěvek"}
      dateCreated={article.createdAt}
      dateUpdated={article.updatedAt}
    >
      <ArticleSingle article={article} />
    </PageWrapper>
  );
}
