import { exigirSesion } from '@/lib/sesion';

export default async function LayoutClub({ children }: { children: React.ReactNode }) {
  await exigirSesion();
  return <>{children}</>;
}