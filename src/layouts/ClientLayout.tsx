import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarCheck,
  CalendarPlus,
  CreditCard,
  Crown,
  FileText,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { getUserNotifications } from '../services/firestoreService';

export function ClientLayout() {
  const { user, profile, isAdmin, logout, resendVerificationEmail, refreshProfile } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [verifyMsg, setVerifyMsg] = useState('');

  useEffect(() => {
    if (!user) return;
    getUserNotifications(user.uid)
      .then((list) => setUnreadCount(list.filter((n) => !n.isRead).length))
      .catch(() => setUnreadCount(0));
  }, [user]);

  const menuItems = [
    { to: '/dashboard', label: t('menuOverview'), icon: LayoutDashboard, end: true },
    { to: '/dashboard/bookings', label: t('menuMyBookings'), icon: CalendarCheck },
    { to: '/book', label: t('menuBookNew'), icon: CalendarPlus },
    { to: '/dashboard/guests', label: t('menuGuestList'), icon: Users },
    { to: '/dashboard/payments', label: t('menuPayments'), icon: CreditCard },
    { to: '/dashboard/invoices', label: t('menuInvoices'), icon: FileText },
    { to: '/dashboard/notifications', label: t('menuNotifications'), icon: Bell, badge: unreadCount },
    { to: '/dashboard/profile', label: t('menuProfile'), icon: User },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#FFFFF0] flex">
      {/* Mobile Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral-200 flex flex-col transform transition-transform duration-200 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-neutral-200 flex items-center justify-between">
          <Link to="/" className="inline-flex items-center gap-2 text-[#064E3B]">
            <Crown className="w-5 h-5 text-[#D4AF37]" />
            <span className="font-display font-bold text-lg">Royal Touch</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-neutral-500"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-4 border-b border-neutral-100 bg-[#ECFDF5]/60">
          <p className="text-xs text-[#064E3B] font-medium">Client Portal</p>
          <p className="text-sm font-semibold text-[#1F2937] truncate mt-0.5">
            {profile?.name || user?.displayName || 'Client'}
          </p>
          <p className="text-xs text-neutral-500 truncate">{profile?.email || user?.email}</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#064E3B] text-white'
                      : 'text-neutral-700 hover:bg-[#ECFDF5] hover:text-[#064E3B]'
                  }`
                }
              >
                <span className="inline-flex items-center gap-2.5">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {item.badge ? (
                  <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-[#D4AF37] text-[#064E3B] tabular-nums">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-neutral-200 space-y-1">
          {isAdmin && (
            <Link
              to="/admin"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B]/10"
            >
              <Crown className="w-4 h-4" />
              <span>Switch to Admin Panel</span>
            </Link>
          )}
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-neutral-600 hover:bg-neutral-100"
          >
            <Home className="w-4 h-4" />
            <span>Back to Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>{t('navLogout')}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-6 flex items-center justify-between gap-4 no-print">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 text-neutral-700 hover:bg-neutral-100 rounded-lg"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-medium text-neutral-600">
              Royal Touch Event / <strong className="text-[#064E3B]">Client Dashboard</strong>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:border-[#064E3B] cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5" />
              {language === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}
            </button>
            <Link
              to="/dashboard/notifications"
              className="relative p-2 text-neutral-600 hover:text-[#064E3B] rounded-lg hover:bg-neutral-100"
              aria-label="Notifications"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </Link>
          </div>
        </header>

        {user && !user.emailVerified && (
          <div className="bg-amber-50 border-b border-amber-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 text-xs text-amber-900 no-print">
            <span>
              Your email address is not verified yet. Verify your inbox to submit bookings, guests,
              and demo payments. {verifyMsg && <strong>{verifyMsg}</strong>}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  await resendVerificationEmail();
                  setVerifyMsg('Verification email sent!');
                }}
                className="px-3 py-1 bg-amber-900 text-white rounded-md font-medium cursor-pointer"
              >
                Resend Email
              </button>
              <button
                type="button"
                onClick={refreshProfile}
                className="px-3 py-1 border border-amber-900/30 rounded-md font-medium cursor-pointer"
              >
                I Verified
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
