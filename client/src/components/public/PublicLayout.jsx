import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CounsellingModalProvider } from './CounsellingModal';
import { PrivacyModalProvider } from './PrivacyModal';

export function PublicLayout() {
  return (
    <PrivacyModalProvider>
      <CounsellingModalProvider>
        <div className="flex min-h-screen flex-col overflow-x-hidden bg-canvas">
          <Navbar />
          <main className="flex-1">
            <Outlet />
          </main>
          <Footer />
        </div>
      </CounsellingModalProvider>
    </PrivacyModalProvider>
  );
}
