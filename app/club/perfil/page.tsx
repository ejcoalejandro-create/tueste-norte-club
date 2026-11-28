import { headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { getAuth } from '@/lib/auth';
import BotonLogout from '@/components/BotonLogout';

export default async function PaginaPerfil() {
const session = await getAuth().api.getSession({
  headers: await headers(),
});

  if (!session) {
    redirect('/login');
  }

  return (
    <main className="mx-auto max-w-md p-6">
      <h1 className="text-3xl font-bold text-stone-900">Mi perfil</h1>
      <dl className="mt-6 space-y-2">
        <div>
          <dt className="text-sm text-stone-600">Nombre</dt>
          <dd className="font-medium text-stone-900">{session.user.name}</dd>
        </div>
        <div>
          <dt className="text-sm text-stone-600">Email</dt>
          <dd className="font-medium text-stone-900">{session.user.email}</dd>
        </div>
      </dl>
      <div className="mt-6">
        <BotonLogout />
      </div>
    </main>
  );
}