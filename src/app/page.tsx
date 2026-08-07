import { redirect } from 'next/navigation';

export default function RootPage() {
  // Redireciona o usuário automaticamente para a tela de login ao acessar a raiz do site
  redirect('/auth/login');
}