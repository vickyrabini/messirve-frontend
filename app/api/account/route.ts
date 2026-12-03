import { createAdminClient } from '@/lib/supabase/admin'
import { deleteAccountErrorMessages, deleteUserAccount } from '@/lib/delete-user-account'

// "Eliminar mi cuenta" desde la app mobile (requisito de Apple para apps con registro).
// La app no tiene cookies de sesión: manda el access token de Supabase como Bearer.
// El userId sale SIEMPRE del token validado, nunca del body.
export async function DELETE(request: Request) {
  const token = request.headers.get('authorization')?.match(/^Bearer (.+)$/)?.[1]
  if (!token) {
    return Response.json({ error: 'Debés iniciar sesión' }, { status: 401 })
  }

  const admin = createAdminClient()
  const {
    data: { user },
    error: authError,
  } = await admin.auth.getUser(token)

  if (authError || !user) {
    return Response.json({ error: 'Debés iniciar sesión' }, { status: 401 })
  }

  const failure = await deleteUserAccount(admin, user.id)
  if (failure) {
    return Response.json({ error: deleteAccountErrorMessages[failure] }, { status: 500 })
  }

  return new Response(null, { status: 204 })
}
