'use client'
import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import PostEditor from '../../_ui/PostEditor'

function Novo() {
  const q = useSearchParams()
  const tipo = q.get('tipo') === 'tutorial' ? 'tutorial' : 'noticia'
  const video = q.get('video')
  return <PostEditor key={tipo + (video || '')} inicial={{
    tipo,
    source_url: video ? `https://www.youtube.com/watch?v=${video}` : '',
    title: q.get('titulo') || '',
  }} />
}

export default function NovoPost() {
  return <Suspense><Novo /></Suspense>
}
