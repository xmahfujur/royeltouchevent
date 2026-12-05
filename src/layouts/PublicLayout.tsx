import { Outlet } from 'react-router-dom';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { isFirebaseConfigured } from '../firebase/config';

export function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFF0] text-[#1F2937]">
      {!isFirebaseConfigured && (
        <div className="bg-amber-50 border-b border-amber-200 px-4 py-2.5 text-center text-xs text-amber-900">
          Firebase configuration is missing. Configure your Firebase credentials in{' '}
          <code className="font-mono font-semibold">.env</code> or{' '}
          <code className="font-mono font-semibold">firebase-applet-config.json</code> to enable
          live database operations.
        </div>
      )}
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
