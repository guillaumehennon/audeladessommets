import { createFileRoute, notFound } from "@tanstack/react-router";

import { fetchCategoryPosts } from "@/lib/posts-api";

import BlogPosts from "@/components/blog-posts";

import { siteName } from "@/lib/site";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";

export const Route = createFileRoute("/category/$category")({
  component: RouteComponent,

  loader: async ({ params }) => {
    const category = params.category;

    const { posts, categories } = await fetchCategoryPosts({ data: category });

    // Empêcher la génération de catégories inexistantes
    if (posts.length === 0) {
      throw notFound();
    }

    return { category, posts, categories };
  },

  head: ({ loaderData }) => {
    if (!loaderData) return {};

    const category = loaderData.category;
    const path = `/category/${encodeURIComponent(category)}`;

    const title = `${category} | ${siteName}`;

    const description = `Découvrez les articles et carnets consacrés à la rubrique « ${category} ».`;

    return {
      links: [canonicalLink(path)],

      meta: [
        { title },

        {
          name: "description",
          content: description,
        },

        // Indexation temporairement désactivée
        {
          name: "robots",
          content: "noindex, follow",
        },

        // Métadonnées sociales
        ...socialMetadata({
          title,
          description,
          url: canonicalUrl(path),
        }),
      ],
    };
  },
});

function RouteComponent() {
  const { category, posts, categories } = Route.useLoaderData();

  return (
    <BlogPosts
      title={category}
      posts={posts}
      categories={categories}
      selectedCategory={category}
    />
  );
}
