import { Suspense } from 'react';
import LoginPageContent from '@/app/login-page';

export default function LoginPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginPageContent />
    </Suspense>
  );
}
