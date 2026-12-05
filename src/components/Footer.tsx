import { Link } from 'react-router-dom';
import { Crown, Mail, MapPin, Phone } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { DEFAULT_SITE_SETTINGS } from '../data/sampleData';

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="bg-[#064E3B] text-[#FFFFF0] no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div>
            <Link to="/" className="inline-flex items-center gap-2.5 mb-4">
              <Crown className="w-6 h-6 text-[#D4AF37]" />
              <span className="font-display text-xl font-bold text-white">{t('brand')}</span>
            </Link>
            <p className="text-sm text-[#FFFFF0]/80 leading-relaxed mb-4">
              {t('tagline')}
            </p>
            <p className="text-xs text-[#D4AF37]">
              Dhaka, Bangladesh
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">{t('footerQuickLinks')}</h4>
            <ul className="space-y-2.5 text-sm text-[#FFFFF0]/80">
              <li><Link to="/" className="hover:text-[#D4AF37] transition-colors">{t('navHome')}</Link></li>
              <li><Link to="/about" className="hover:text-[#D4AF37] transition-colors">{t('navAbout')}</Link></li>
              <li><Link to="/packages" className="hover:text-[#D4AF37] transition-colors">{t('navPackages')}</Link></li>
              <li><Link to="/gallery" className="hover:text-[#D4AF37] transition-colors">{t('navGallery')}</Link></li>
              <li><Link to="/contact" className="hover:text-[#D4AF37] transition-colors">{t('navContact')}</Link></li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">{t('footerServices')}</h4>
            <ul className="space-y-2.5 text-sm text-[#FFFFF0]/80">
              <li><Link to="/packages?category=Wedding" className="hover:text-[#D4AF37] transition-colors">Wedding Events</Link></li>
              <li><Link to="/packages?category=Corporate" className="hover:text-[#D4AF37] transition-colors">Corporate Events</Link></li>
              <li><Link to="/packages?category=Birthday" className="hover:text-[#D4AF37] transition-colors">Birthday Parties</Link></li>
              <li><Link to="/packages?category=Engagement" className="hover:text-[#D4AF37] transition-colors">Engagement Ceremonies</Link></li>
              <li><Link to="/packages?category=Anniversary" className="hover:text-[#D4AF37] transition-colors">Anniversary Celebrations</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-semibold text-white text-sm mb-4">{t('footerContact')}</h4>
            <ul className="space-y-3 text-sm text-[#FFFFF0]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" />
                <span>{DEFAULT_SITE_SETTINGS.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span className="tabular-nums">{DEFAULT_SITE_SETTINGS.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" />
                <span>{DEFAULT_SITE_SETTINGS.email}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/15 mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#FFFFF0]/70">
          <p>© {new Date().getFullYear()} Royal Touch Event. All rights reserved.</p>
          <p className="text-[#D4AF37]/90 font-medium">{t('footerProjectLine')}</p>
        </div>
      </div>
    </footer>
  );
}
