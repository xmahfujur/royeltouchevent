import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SERVICE_CATEGORIES } from '../../data/sampleData';
import { useLanguage } from '../../context/LanguageContext';
import { SafeImage } from '../../components/SafeImage';

export function ServicesPage() {
  const { language, t } = useLanguage();

  return (
    <div className="bg-[#FFFFF0]">
      <section className="bg-[#064E3B] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-4">
            {t('sectionServicesTitle')}
          </h1>
          <p className="text-[#FFFFF0]/85 max-w-2xl leading-relaxed">
            {t('sectionServicesSubtitle')}
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {SERVICE_CATEGORIES.map((service, index) => (
            <article
              key={service.id}
              className="bg-white border border-neutral-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 items-stretch"
            >
              <div className={`${index % 2 === 1 ? 'lg:order-2' : ''} bg-neutral-100`}>
                <SafeImage
                  src={service.imageUrl}
                  alt={language === 'bn' ? service.titleBn : service.titleEn}
                  className="w-full h-full object-cover min-h-[260px]"
                />
              </div>
              <div className="p-8 flex flex-col justify-center">
                <span className="font-mono text-xs text-[#D4AF37] font-semibold mb-2">
                  0{index + 1} · {service.category}
                </span>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#064E3B] mb-3">
                  {language === 'bn' ? service.titleBn : service.titleEn}
                </h2>
                <p className="text-neutral-600 leading-relaxed mb-6">
                  {language === 'bn' ? service.descriptionBn : service.descriptionEn}
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to={`/packages?category=${encodeURIComponent(service.category)}`}
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white text-sm font-medium rounded-lg hover:bg-[#043927] transition-colors"
                  >
                    {t('viewPackages')}
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <Link
                    to="/book"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#ECFDF5] text-[#064E3B] text-sm font-medium rounded-lg hover:bg-[#064E3B]/10 transition-colors"
                  >
                    {t('bookNow')}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
