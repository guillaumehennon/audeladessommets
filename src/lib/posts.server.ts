import { allPosts } from "content-collections";
import type { Post } from "content-collections";

import {
  publishedPosts,
  getCategories,
  findPost,
  relatedPosts,
} from "@/lib/blog";

import type { PostPreview } from "@/lib/post-preview";

// Projection des données nécessaires aux aperçus
function toPostPreview(post: Post): PostPreview {
  return {
    slug: post.slug,
    title: post.title,
    summary: post.summary,
    image: post.image,
    categories: post.categories,
    date: post.date,
    readingTime: post.readingTime,
    featured: post.featured,
  };
}

// Liste des carnets publiés
export function getPublishedPosts() {
  return publishedPosts(allPosts).map(toPostPreview);
}

// Articles et navigation par catégorie
export function getCategoryPosts(category: string) {
  const posts = publishedPosts(allPosts);

  return {
    category,
    posts: posts
      .filter((post) => post.categories.includes(category))
      .map(toPostPreview),
    categories: getCategories(posts),
  };
}

// Article complet et aperçus des articles associés
export function getPostDetails(slug: string) {
  const posts = publishedPosts(allPosts);
  const post = findPost(posts, slug);

  return {
    post,
    related: relatedPosts(posts, post).map(toPostPreview),
  };
}
