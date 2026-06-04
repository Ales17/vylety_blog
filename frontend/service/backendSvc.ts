import { components } from "@/types/api";

type Article = components["schemas"]["Article"];
type ArticleListResponse = components["schemas"]["ArticleListResponse"];

const STRAPI_URL = process.env.STRAPI_API_URL || "http://localhost:1337";

export const backendSvc = {
  /**
   * Načte stránkovaný seznam článků (výletů)
   */
  async getArticles(
    token: string,
    page: number = 1,
    pageSize: number = 6,
  ): Promise<ArticleListResponse> {
    const url = `${STRAPI_URL}/api/articles?populate=*&pagination[page]=${page}&pagination[pageSize]=${pageSize}`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) throw new Error("Chyba při načítání seznamu výletů");

    return await res.json();
  },

  async getArticleDetail(id: string, token: string): Promise<Article | null> {
    const url = `${STRAPI_URL}/api/articles?filters[id][$eq]=${id}&populate=*`;

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
    });

    if (!res.ok) return null;

    // Strapi returns ArticleListResponse obj
    const json: ArticleListResponse = await res.json();

    if (json.data && json.data.length > 0) {
      return json.data[0];
    }

    return null;
  },
};
