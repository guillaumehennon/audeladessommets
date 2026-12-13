import { createFileRoute, notFound } from "@tanstack/react-router";

import { allPosts } from "content-collections";

import BlogPosts from "@/components/blog-posts";
import { getCategories } from "@/lib/blog";
import { siteName } from "@/lib/site";
import { canonicalLink, canonicalUrl, socialMetadata } from "@/lib/seo";

export const Route = createFileRoute("/category/$category")({
  component: RouteComponent,

  loader: async ({ params }) => {
    const category = params.category;

    const posts = allPosts.filter((post) => post.categories.includes(category));

    // Empêcher la génération de catégories inexistantes
    if (posts.length === 0) {
      throw notFound();
    }

    return { category, posts };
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
  const { category, posts } = Route.useLoaderData();

  return (
    <BlogPosts
      title={category}
      posts={posts}
      categories={getCategories(allPosts)}
      selectedCategory={category}
    />
  );
}
