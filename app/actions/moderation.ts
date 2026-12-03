'use server'

import { revalidatePath } from 'next/cache'
import { getCurrentProfile } from '@/lib/profile'
import { createAdminClient } from '@/lib/supabase/admin'

// Resolución de denuncias de comentarios (/admin/reports). Ver migración
// 20261203000000_add_comment_moderation.sql.

// Borra el comentario; sus denuncias se van por `on delete cascade`.
export async function deleteReportedComment(formData: FormData): Promise<void> {
  const caller = await getCurrentProfile()
  if (!caller || caller.role !== 'admin') return

  const commentId = formData.get('commentId') as string
  if (!commentId) return

  const admin = createAdminClient()
  await admin.from('service_comments').delete().eq('id', commentId)

  revalidatePath('/admin/reports')
}

// El comentario no infringe nada: se descartan sus denuncias y se mantiene publicado.
export async function dismissCommentReports(formData: FormData): Promise<void> {
  const caller = await getCurrentProfile()
  if (!caller || caller.role !== 'admin') return

  const commentId = formData.get('commentId') as string
  if (!commentId) return

  const admin = createAdminClient()
  await admin.from('comment_reports').delete().eq('comment_id', commentId)

  revalidatePath('/admin/reports')
}
