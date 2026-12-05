import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Crown, Menu, X, Globe, LayoutDashboard, ShieldCheck, LogOut } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { useAuth } from '../context/AuthContext';

export function Navbar() {
  const { language, toggleLanguage, t } = useLanguage();
  const { user, profile, isAdmin, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const navItems = [
    { to: '/', label: t('navHome') },
    { to: '/about', label: t('navAbout') },
    { to: '/services', label: t('navServices') },
    { to: '/packages', label: t('navPackages') },
    { to: '/gallery', label: t('navGallery') },
    { to: '/contact', label: t('navContact') },
  ];

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-neutral-200 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
        {/* Brand */}
        <Link
          to="/"
          className="inline-flex items-center gap-2.5 text-[#064E3B] whitespace-nowrap shrink-0"
        >
          <Crown className="w-6 h-6 text-[#D4AF37]" />
          <span className="font-display text-xl font-bold tracking-tight">
            {t('brand')}
          </span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-neutral-700">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                  isActive
                    ? 'text-[#064E3B] border-[#D4AF37]'
                    : 'border-transparent hover:text-[#064E3B]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg hover:border-[#064E3B] hover:text-[#064E3B] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            title="Switch Language"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{language === 'en' ? 'EN / বাংলা' : 'বাংলা / EN'}</span>
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <Link
                to={isAdmin ? '/admin' : '/dashboard'}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B]/10 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {isAdmin ? (
                  <ShieldCheck className="w-4 h-4" />
                ) : (
                  <LayoutDashboard className="w-4 h-4" />
                )}
                <span>{isAdmin ? t('navAdminPanel') : t('navDashboard')}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="p-2 text-neutral-500 hover:text-rose-700 rounded-lg hover:bg-neutral-100 transition-colors cursor-pointer"
                title={t('navLogout')}
                aria-label={t('navLogout')}
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="px-3.5 py-2 text-sm font-medium text-neutral-700 hover:text-[#064E3B] transition-colors whitespace-nowrap shrink-0"
            >
              {t('navLogin')}
            </Link>
          )}

          <Link
            to="/book"
            className="px-4 py-2 text-sm font-medium text-white bg-[#064E3B] hover:bg-[#043927] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {t('navBookNow')}
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={toggleLanguage}
            className="px-2.5 py-1.5 text-xs font-medium text-neutral-700 border border-neutral-200 rounded-lg"
          >
            {language === 'en' ? 'বাংলা' : 'EN'}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="p-2 text-neutral-700 rounded-lg hover:bg-neutral-100"
            aria-label="Toggle Menu"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden bg-white border-t border-neutral-200 px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-2.5 rounded-lg text-sm font-medium ${
                  isActive
                    ? 'bg-[#ECFDF5] text-[#064E3B]'
                    : 'text-neutral-700 hover:bg-neutral-50'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}

          <div className="pt-3 mt-3 border-t border-neutral-100 flex flex-col gap-2">
            {user ? (
              <>
                <div className="px-3 py-1 text-xs text-neutral-500">
                  Signed in as {profile?.name || user.email}
                </div>
                <Link
                  to={isAdmin ? '/admin' : '/dashboard'}
                  onClick={() => setMobileOpen(false)}
                  className="px-4 py-2.5 text-sm font-medium text-center text-[#064E3B] bg-[#ECFDF5] rounded-lg"
                >
                  {isAdmin ? t('navAdminPanel') : t('navDashboard')}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-4 py-2.5 text-sm font-medium text-rose-700 border border-rose-200 rounded-lg"
                >
                  {t('navLogout')}
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="px-4 py-2.5 text-sm font-medium text-center text-[#064E3B] border border-[#064E3B]/20 rounded-lg"
              >
                {t('navLogin')}
              </Link>
            )}
            <Link
              to="/book"
              onClick={() => setMobileOpen(false)}
              className="px-4 py-2.5 text-sm font-medium text-center text-white bg-[#064E3B] rounded-lg"
            >
              {t('navBookNow')}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
