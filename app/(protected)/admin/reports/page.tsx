import { createAdminClient } from '@/lib/supabase/admin'
import { deleteReportedComment, dismissCommentReports } from '@/app/actions/moderation'
import { AdminPageContainer } from '../admin-page-container'
import { SubmitButton } from '../free-accounts/submit-button'

type ReportReason = 'spam' | 'offensive' | 'other'

const reasonLabels: Record<ReportReason, string> = {
  spam: 'Spam',
  offensive: 'Ofensivo',
  other: 'Otro',
}

type ReportRow = {
  reason: ReportReason
  created_at: string
  comment: {
    id: string
    content: string
    user_id: string
    created_at: string
    service: { name: string } | null
  } | null
}

type ReportedComment = {
  id: string
  content: string
  authorId: string
  serviceName: string
  reasons: Record<ReportReason, number>
  total: number
  lastReportedAt: string
}

const formatDate = (iso: string) =>
  new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

export default async function AdminReportsPage() {
  const admin = createAdminClient()

  const [{ data: reports }, { data: authData }] = await Promise.all([
    admin
      .from('comment_reports')
      .select('reason, created_at, comment:service_comments(id, content, user_id, created_at, service:services(name))')
      .order('created_at', { ascending: false })
      .returns<ReportRow[]>(),
    admin.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ])

  const emailById = new Map((authData?.users ?? []).map((u) => [u.id, u.email ?? '—']))

  // Una fila por comentario, con la cantidad de denuncias por motivo. Los reports vienen
  // ordenados del más nuevo al más viejo, así que el primero de cada comentario es el último.
  const byComment = new Map<string, ReportedComment>()
  for (const report of reports ?? []) {
    if (!report.comment) continue
    const row = byComment.get(report.comment.id) ?? {
      id: report.comment.id,
      content: report.comment.content,
      authorId: report.comment.user_id,
      serviceName: report.comment.service?.name ?? '—',
      reasons: { spam: 0, offensive: 0, other: 0 },
      total: 0,
      lastReportedAt: report.created_at,
    }
    row.reasons[report.reason] += 1
    row.total += 1
    byComment.set(row.id, row)
  }
  const reportedComments = [...byComment.values()]

  return (
    <AdminPageContainer size="wide">
      <h1 className="font-brand uppercase text-2xl text-ink">Denuncias</h1>
      <p className="mt-1 text-sm text-muted">
        Comentarios denunciados por los usuarios. Revisalos dentro de las 24 horas: eliminá los que infringen las normas o
        descartá la denuncia.
      </p>

      <div className="mt-8 overflow-hidden rounded-2xl border border-gris/30 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-gris/30 bg-cream/60 text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-5 py-3 font-medium">Comentario</th>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Autor</th>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Servicio</th>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Motivos</th>
                <th className="whitespace-nowrap px-5 py-3 font-medium">Última denuncia</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {reportedComments.map((c) => (
                <tr key={c.id} className="border-b border-gris/20 align-top last:border-0">
                  <td className="min-w-[260px] max-w-[420px] px-5 py-3 text-ink">{c.content}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-muted">{emailById.get(c.authorId) ?? '—'}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-muted">{c.serviceName}</td>
                  <td className="whitespace-nowrap px-5 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      {(Object.keys(reasonLabels) as ReportReason[])
                        .filter((reason) => c.reasons[reason] > 0)
                        .map((reason) => (
                          <span
                            key={reason}
                            className="rounded-full bg-[#FDECEA] px-2.5 py-1 text-xs font-semibold text-[#B3261E]"
                          >
                            {reasonLabels[reason]} · {c.reasons[reason]}
                          </span>
                        ))}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-5 py-3 text-muted">{formatDate(c.lastReportedAt)}</td>
                  <td className="whitespace-nowrap px-5 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <form action={dismissCommentReports}>
                        <input type="hidden" name="commentId" value={c.id} />
                        <SubmitButton
                          pendingLabel="Descartando..."
                          className="cursor-pointer rounded-full border border-gris/40 px-3.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-celeste hover:text-celeste-deep"
                        >
                          Descartar
                        </SubmitButton>
                      </form>
                      <form action={deleteReportedComment}>
                        <input type="hidden" name="commentId" value={c.id} />
                        <SubmitButton
                          pendingLabel="Eliminando..."
                          className="cursor-pointer rounded-full border border-[#B3261E] bg-[#FDECEA] px-3.5 py-1.5 text-xs font-semibold text-[#B3261E] transition-colors hover:bg-[#F9D6D2]"
                        >
                          Eliminar comentario
                        </SubmitButton>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {reportedComments.length === 0 && (
          <p className="px-5 py-8 text-center text-sm text-muted">No hay comentarios denunciados</p>
        )}
      </div>
    </AdminPageContainer>
  )
}
