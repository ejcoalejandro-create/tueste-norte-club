'use client';

import Link from 'next/link';
import { authClient } from '@/lib/auth-client';

export default function MenuUsuario() {
  const { data: session, isPending } = authClient.useSession();

  if (isPending) {
    return <span className="inline-block h-5 w-16" aria-hidden="true" />;
  }

  if (!session) {
    return (
      <Link href="/login" className="font-medium text-amber-800 hover:underline">
        Entrar
      </Link>
    );
  }

  return (
    <Link href="/club/perfil" className="font-medium text-amber-800 hover:underline">
      {session.user.name}
    </Link>
  );
}