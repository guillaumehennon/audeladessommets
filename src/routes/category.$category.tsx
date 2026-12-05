import { createFileRoute } from '@tanstack/react-router'

import { allPosts } from 'content-collections'

import BlogPosts from '@/components/blog-posts'
import { getCategories } from '@/lib/blog'
import { siteName } from '@/lib/site'

export const Route = createFileRoute('/category/$category')({
  component: RouteComponent,
  loader: async ({ params }) => {
    const category = params.category
    const posts = allPosts.filter((post) => post.categories.includes(category))
    return { category, posts }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.category ?? 'Catégorie'} | ${siteName}` },
      {
        name: 'description',
        content: `Articles classés dans la rubrique « ${loaderData?.category ?? 'Carnet'} ».`,
      },
    ],
  }),
})

function RouteComponent() {
  const { category, posts } = Route.useLoaderData()
  return (
    <BlogPosts
      title={category}
      posts={posts}
      categories={getCategories(allPosts)}
      selectedCategory={category}
    />
  )
}
