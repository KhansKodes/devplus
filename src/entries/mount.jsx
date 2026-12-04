import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AuthProvider } from '../contexts/AuthContext';
import AppLayout from '../components/layout/AppLayout';
import AuthGate from '../components/auth/AuthGate';
import '../index.css';

export function mount(Page, { protectedPage = false, marketing = false } = {}) {
  const element = document.getElementById('root');
  if (!element) throw new Error('Missing application root.');
  createRoot(element).render(
    <StrictMode>
      <AuthProvider>
        <AppLayout marketing={marketing}>
          {protectedPage ? (
            <AuthGate>
              <Page />
            </AuthGate>
          ) : (
            <Page />
          )}
        </AppLayout>
      </AuthProvider>
    </StrictMode>,
  );
}
