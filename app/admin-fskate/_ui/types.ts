export type APost = {
  id: string; title: string; slug: string; summary: string | null; content: string | null
  status: 'published' | 'draft' | 'hidden' | 'archived'; tags: string[] | null; auto_published: boolean
  cover_image: string | null; source_url: string | null; source_type: string | null
  published_at: string | null; created_at: string; category_id: string | null
  categories: { id: string; name: string; slug: string; color: string } | null
}
export type ACat = { id: string; name: string; slug: string; color: string }
