import { createServerFn } from "@tanstack/react-start";

export const fetchPublishedPosts = createServerFn({ method: "GET" })
  .handler(async () => {
    const { getPublishedPosts } = await import("./posts.server");
    return getPublishedPosts();
  });

export const fetchCategoryPosts = createServerFn({ method: "GET" })
  .validator((data: string) => {
    if (typeof data !== "string" || !data.trim()) {
      throw new Error("Catégorie invalide");
    }
    return data;
  })
  .handler(async ({ data }) => {
    const { getCategoryPosts } = await import("./posts.server");
    return getCategoryPosts(data);
  });

export const fetchPostDetails = createServerFn({ method: "GET" })
  .validator((data: string) => {
    if (typeof data !== "string" || !data.trim()) {
      throw new Error("Identifiant invalide");
    }
    return data;
  })
  .handler(async ({ data }) => {
    const { getPostDetails } = await import("./posts.server");
    return getPostDetails(data);
  });
