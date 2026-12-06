'use client'
import { useParams } from 'next/navigation'
import PostEditor from '../../_ui/PostEditor'

export default function EditarPost() {
  const { id } = useParams<{ id: string }>()
  return <PostEditor id={id} key={id} />
}
