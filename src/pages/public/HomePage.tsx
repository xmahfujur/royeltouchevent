import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, CheckCircle2, Quote } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import {
  EVENT_IMAGES,
  GALLERY_ITEMS,
  SAMPLE_PACKAGES,
  SAMPLE_TESTIMONIALS,
  SERVICE_CATEGORIES,
} from '../../data/sampleData';
import { getActivePackages, getSiteSettings } from '../../services/firestoreService';
import type { EventPackage, SiteSettings } from '../../types';
import { PackageCard } from '../../components/PackageCard';
import { SafeImage } from '../../components/SafeImage';

export function HomePage() {
  const { language, t } = useLanguage();
  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [usingFallbackCatalog, setUsingFallbackCatalog] = useState(false);
  const [loadingPackages, setLoadingPackages] = useState(true);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [pkgs, settings] = await Promise.all([
          getActivePackages().catch(() => [] as EventPackage[]),
          getSiteSettings().catch(() => null),
        ]);
        if (!active) return;
        setSiteSettings(settings);
        if (pkgs.length > 0) {
          const featured = pkgs.filter((p) => p.featured);
          setPackages((featured.length >= 3 ? featured : pkgs).slice(0, 3));
          setUsingFallbackCatalog(false);
        } else {
          setPackages(SAMPLE_PACKAGES.filter((p) => p.featured) as EventPackage[]);
          setUsingFallbackCatalog(true);
        }
      } finally {
        if (active) setLoadingPackages(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const howItWorks = [
    { num: '01', title: t('step1Title'), desc: t('step1Desc') },
    { num: '02', title: t('step2Title'), desc: t('step2Desc') },
    { num: '03', title: t('step3Title'), desc: t('step3Desc') },
    { num: '04', title: t('step4Title'), desc: t('step4Desc') },
  ];

  const whyUs = [
    { title: t('why1'), desc: t('why1Desc') },
    { title: t('why2'), desc: t('why2Desc') },
    { title: t('why3'), desc: t('why3Desc') },
    { title: t('why4'), desc: t('why4Desc') },
    { title: t('why5'), desc: t('why5Desc') },
    { title: t('why6'), desc: t('why6Desc') },
  ];

  const heroTitle =
    language === 'en' && siteSettings?.heroHeadline
      ? siteSettings.heroHeadline
      : t('heroHeadline');
  const heroDesc =
    language === 'en' && siteSettings?.heroDescription
      ? siteSettings.heroDescription
      : t('heroDescription');

  return (
    <div>
      {/* Hero Section */}
      <section className="relative bg-[#064E3B] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={EVENT_IMAGES.heroWedding}
            alt="Royal Touch Event luxury wedding hall"
            className="w-full h-full object-cover"
            eager
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#064E3B]/92 via-[#064E3B]/75 to-[#064E3B]/45" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-[#D4AF37] tracking-wide mb-4">
              {t('brand')} · Dhaka, Bangladesh
            </p>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
              {heroTitle}
            </h1>
            <p className="text-base sm:text-lg text-[#FFFFF0]/90 leading-relaxed mb-8 max-w-xl">
              {heroDesc}
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to="/book"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-semibold text-[#064E3B] bg-[#D4AF37] hover:bg-[#c59f2e] rounded-lg transition-colors whitespace-nowrap"
              >
                <CalendarCheck className="w-4 h-4" />
                {t('heroBookEvent')}
              </Link>
              <Link
                to="/packages"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium text-white border border-white/40 hover:bg-white/10 rounded-lg transition-colors whitespace-nowrap"
              >
                {t('heroExplorePackages')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Our Services Section */}
      <section className="py-20 bg-[#FFFFF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-3">
              {t('sectionServicesTitle')}
            </h2>
            <p className="text-neutral-600 leading-relaxed">{t('sectionServicesSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICE_CATEGORIES.map((service) => (
              <article
                key={service.id}
                className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <SafeImage
                    src={service.imageUrl}
                    alt={language === 'bn' ? service.titleBn : service.titleEn}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 flex flex-col flex-1">
                  <h3 className="text-xl font-semibold text-[#1F2937] mb-2">
                    {language === 'bn' ? service.titleBn : service.titleEn}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed mb-5 flex-1">
                    {language === 'bn' ? service.descriptionBn : service.descriptionEn}
                  </p>
                  <Link
                    to={`/packages?category=${encodeURIComponent(service.category)}`}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] hover:text-[#043927]"
                  >
                    {t('viewPackages')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Packages Section */}
      <section className="py-20 bg-white border-y border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-3">
                {t('sectionFeaturedTitle')}
              </h2>
              <p className="text-neutral-600 leading-relaxed">{t('sectionFeaturedSubtitle')}</p>
            </div>
            <Link
              to="/packages"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:underline whitespace-nowrap"
            >
              {t('heroExplorePackages')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {usingFallbackCatalog && (
            <div className="mb-6 px-4 py-3 bg-[#ECFDF5] border border-[#064E3B]/15 rounded-lg text-xs text-[#064E3B]">
              Showing sample package catalog preview. Administrators can initialize or customize live
              Firestore packages from Admin Panel → Settings.
            </div>
          )}

          {loadingPackages ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-[460px] rounded-xl bg-neutral-100 animate-pulse border border-neutral-200"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.map((pkg) => (
                <PackageCard key={pkg.id} pkg={pkg} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 bg-[#FFFFF0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-3">
              {t('sectionHowItWorksTitle')}
            </h2>
            <p className="text-neutral-600 leading-relaxed">{t('sectionHowItWorksSubtitle')}</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {howItWorks.map((step) => (
              <div
                key={step.num}
                className="bg-white border border-neutral-200 rounded-xl p-6"
              >
                <span className="font-mono text-sm font-semibold text-[#D4AF37] tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-lg font-semibold text-[#1F2937] mt-2 mb-2">{step.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="py-20 bg-[#ECFDF5] border-y border-[#064E3B]/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-3">
              {t('sectionWhyUsTitle')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {whyUs.map((item, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#064E3B]/10 rounded-xl p-6"
              >
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#064E3B] shrink-0 mt-0.5" />
                  <div>
                    <h3 className="text-base font-semibold text-[#1F2937] mb-1.5">{item.title}</h3>
                    <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Event Gallery Preview */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
            <div className="max-w-2xl">
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-3">
                {t('sectionGalleryTitle')}
              </h2>
              <p className="text-neutral-600">{t('sectionGallerySubtitle')}</p>
            </div>
            <Link
              to="/gallery"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#064E3B] hover:underline whitespace-nowrap"
            >
              {t('viewFullGallery')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {GALLERY_ITEMS.map((item) => (
              <figure
                key={item.id}
                className="bg-[#FFFFF0] border border-neutral-200 rounded-xl overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="p-4">
                  <p className="text-sm font-semibold text-[#1F2937]">{item.title}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {item.category} · {item.location}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-[#FFFFF0] border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#064E3B] mb-2">
              {t('sectionTestimonialsTitle')}
            </h2>
            <p className="text-xs text-neutral-500">{t('sectionTestimonialsNote')}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="bg-white border border-neutral-200 rounded-xl p-6 flex flex-col justify-between"
              >
                <div>
                  <Quote className="w-6 h-6 text-[#D4AF37] mb-3" />
                  <p className="text-sm text-neutral-700 leading-relaxed mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <footer className="border-t border-neutral-100 pt-4">
                  <p className="text-sm font-semibold text-[#1F2937]">{item.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">{item.role}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 bg-[#064E3B] text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-white mb-4">
            {t('ctaHeadline')}
          </h2>
          <p className="text-[#FFFFF0]/85 text-base max-w-2xl mx-auto mb-8">
            {t('ctaSubtitle')}
          </p>
          <Link
            to="/book"
            className="inline-flex items-center gap-2 px-7 py-3.5 text-sm font-semibold text-[#064E3B] bg-[#D4AF37] hover:bg-[#c59f2e] rounded-lg transition-colors"
          >
            {t('ctaButton')}
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
