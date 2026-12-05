import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  Bell,
  Briefcase,
  Calendar,
  CalendarCheck,
  ClipboardList,
  CreditCard,
  Crown,
  Globe,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Receipt,
  Settings,
  Sparkles,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';

export function AdminLayout() {
  const { profile, user, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { to: '/admin', label: t('adminDashboard'), icon: LayoutDashboard, end: true },
    { to: '/admin/bookings', label: t('adminBookings'), icon: CalendarCheck },
    { to: '/admin/events', label: t('adminEvents'), icon: Sparkles },
    { to: '/admin/calendar', label: t('adminCalendar'), icon: Calendar },
    { to: '/admin/packages', label: t('adminPackages'), icon: Package },
    { to: '/admin/clients', label: t('adminClients'), icon: Users },
    { to: '/admin/vendors', label: t('adminVendors'), icon: Briefcase },
    { to: '/admin/work-orders', label: t('adminWorkOrders'), icon: ClipboardList },
    { to: '/admin/guests', label: t('adminGuests'), icon: UserCheck },
    { to: '/admin/payments', label: t('adminPayments'), icon: CreditCard },
    { to: '/admin/expenses', label: t('adminExpenses'), icon: Receipt },
    { to: '/admin/notifications', label: t('adminNotifications'), icon: Bell },
    { to: '/admin/reports', label: t('adminReports'), icon: BarChart3 },
    { to: '/admin/settings', label: t('adminSettings'), icon: Settings },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F9FAF8] flex">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 lg:hidden no-print"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Emerald Green Sidebar with Royal Gold Accents */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#064E3B] text-[#FFFFF0] flex flex-col transform transition-transform duration-200 no-print ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
          <Link to="/admin" className="inline-flex items-center gap-2 text-white">
            <Crown className="w-5 h-5 text-[#D4AF37]" />
            <span className="font-display font-bold text-lg">Royal Admin</span>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1 text-white/80"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3.5 border-b border-white/10 bg-black/15">
          <p className="text-[11px] font-semibold text-[#D4AF37]">Administrator</p>
          <p className="text-sm font-medium text-white truncate mt-0.5">
            {profile?.name || user?.displayName || 'Admin'}
          </p>
          <p className="text-xs text-white/65 truncate">{profile?.email || user?.email}</p>
        </div>

        <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#D4AF37] text-[#064E3B] font-semibold'
                      : 'text-[#FFFFF0]/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1">
          <Link
            to="/"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#FFFFF0]/80 hover:bg-white/10 hover:text-white"
          >
            <Home className="w-4 h-4" />
            <span>Public Website</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-200 hover:bg-rose-950/50 cursor-pointer"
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
            <span className="text-sm text-neutral-500">
              Royal Touch Event / <strong className="text-[#064E3B]">Admin Panel</strong>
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
              to="/dashboard"
              className="px-3 py-1.5 text-xs font-medium text-[#064E3B] bg-[#ECFDF5] rounded-lg hover:bg-[#064E3B]/10 whitespace-nowrap"
            >
              Client View
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
