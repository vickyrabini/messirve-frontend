import Link from 'next/link'
import { AdminPageContainer } from './admin-page-container'

export default function AdminPage() {
  return (
    <AdminPageContainer>
      <h1 className="font-brand uppercase text-2xl text-ink">Panel de administración</h1>
      <p className="mt-1 text-sm text-muted">Gestioná usuarios y servicios de la plataforma</p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Link
          href="/admin/users"
          className="rounded-2xl border border-gris/30 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-celeste/50"
        >
          <p className="text-3xl">🧑‍💼</p>
          <h2 className="mt-3 font-brand uppercase text-lg text-ink">Gestionar usuarios</h2>
          <p className="mt-1 text-sm text-muted">Buscá usuarios y editá su rol o contraseña</p>
        </Link>

        <Link
          href="/admin/services"
          className="rounded-2xl border border-gris/30 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-celeste/50"
        >
          <p className="text-3xl">📋</p>
          <h2 className="mt-3 font-brand uppercase text-lg text-ink">Gestionar servicios</h2>
          <p className="mt-1 text-sm text-muted">Activá o desactivá los servicios publicados</p>
        </Link>

        <Link
          href="/admin/free-accounts"
          className="rounded-2xl border border-gris/30 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-celeste/50"
        >
          <p className="text-3xl">🎁</p>
          <h2 className="mt-3 font-brand uppercase text-lg text-ink">Cuentas gratuitas</h2>
          <p className="mt-1 text-sm text-muted">Generá invitaciones y pasá cuentas gratuitas a plan pago</p>
        </Link>

        <Link
          href="/admin/rubros"
          className="rounded-2xl border border-gris/30 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-celeste/50"
        >
          <p className="text-3xl">🏷️</p>
          <h2 className="mt-3 font-brand uppercase text-lg text-ink">Rubros de categoría</h2>
          <p className="mt-1 text-sm text-muted">Creá rubros dentro de cada categoría para mejorar las búsquedas</p>
        </Link>

        <Link
          href="/admin/reports"
          className="rounded-2xl border border-gris/30 bg-white p-6 shadow-card transition-all hover:-translate-y-1 hover:border-celeste/50"
        >
          <p className="text-3xl">🚩</p>
          <h2 className="mt-3 font-brand uppercase text-lg text-ink">Denuncias</h2>
          <p className="mt-1 text-sm text-muted">Revisá los comentarios denunciados y eliminá los que no cumplen las normas</p>
        </Link>
      </div>
    </AdminPageContainer>
  )
}
