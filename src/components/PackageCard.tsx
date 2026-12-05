import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import type { EventPackage } from '../types';
import { formatBDT } from '../utils/formatters';
import { useLanguage } from '../context/LanguageContext';
import { SafeImage } from './SafeImage';

interface PackageCardProps {
  pkg: EventPackage;
}

export function PackageCard({ pkg }: PackageCardProps) {
  const { t } = useLanguage();

  return (
    <article className="bg-white border border-neutral-200 rounded-xl overflow-hidden flex flex-col transition-shadow hover:shadow-md">
      <div className="relative aspect-[4/3] overflow-hidden bg-neutral-100">
        <SafeImage
          src={pkg.imageUrl}
          alt={pkg.name}
          className="w-full h-full object-cover"
        />
      </div>

      <div className="p-6 flex flex-col flex-1">
        <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
          <span>{pkg.category}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            {t('maxGuestsLabel')} {pkg.maxGuests} {t('guestsWord')}
          </span>
          {pkg.featured && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#064E3B] font-medium">Featured</span>
            </>
          )}
        </div>

        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h3 className="text-xl font-semibold text-[#1F2937] leading-snug">{pkg.name}</h3>
          <span className="text-xl font-bold text-[#064E3B] tabular-nums shrink-0">
            {formatBDT(pkg.price)}
          </span>
        </div>

        <p className="text-sm text-neutral-600 leading-relaxed mb-5 line-clamp-2">
          {pkg.description}
        </p>

        <ul className="space-y-2 mb-6 flex-1 border-t border-neutral-100 pt-4">
          {pkg.services.slice(0, 5).map((service, idx) => (
            <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
              <Check className="w-4 h-4 text-[#064E3B] shrink-0 mt-0.5" />
              <span>{service}</span>
            </li>
          ))}
        </ul>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <Link
            to={`/packages/${pkg.id}`}
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-[#064E3B] bg-[#ECFDF5] hover:bg-[#064E3B]/10 rounded-lg transition-colors whitespace-nowrap"
          >
            {t('viewDetails')}
          </Link>
          <Link
            to={`/book?packageId=${pkg.id}`}
            className="inline-flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-[#064E3B] hover:bg-[#043927] rounded-lg transition-colors whitespace-nowrap"
          >
            {t('bookNow')}
          </Link>
        </div>
      </div>
    </article>
  );
}
