import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Check, Users } from 'lucide-react';
import { getPackageById } from '../../services/firestoreService';
import { SAMPLE_PACKAGES } from '../../data/sampleData';
import type { EventPackage } from '../../types';
import { formatBDT } from '../../utils/formatters';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { SafeImage } from '../../components/SafeImage';

export function PackageDetailsPage() {
  const { packageId } = useParams<{ packageId: string }>();
  const [pkg, setPkg] = useState<EventPackage | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!packageId) return;
      setLoading(true);
      try {
        const docPkg = await getPackageById(packageId);
        if (!active) return;
        if (docPkg) {
          setPkg(docPkg);
        } else {
          const fallback = SAMPLE_PACKAGES.find((p) => p.id === packageId) as EventPackage | undefined;
          setPkg(fallback ?? null);
        }
      } catch {
        if (!active) return;
        const fallback = SAMPLE_PACKAGES.find((p) => p.id === packageId) as EventPackage | undefined;
        setPkg(fallback ?? null);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [packageId]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#FFFFF0]">
        <LoadingSpinner label="Loading package details..." />
      </div>
    );
  }

  if (!pkg) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="font-display text-3xl font-bold text-[#064E3B] mb-3">Package Not Found</h1>
        <p className="text-neutral-600 mb-6">
          This event package may have been removed or deactivated.
        </p>
        <Link
          to="/packages"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#064E3B] text-white text-sm font-medium rounded-lg"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Packages
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#FFFFF0] py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/packages"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#064E3B] hover:underline mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          All Event Packages
        </Link>

        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-6 bg-neutral-100">
            <SafeImage
              src={pkg.imageUrl}
              alt={pkg.name}
              className="w-full h-full object-cover min-h-[320px]"
              eager
            />
          </div>

          <div className="lg:col-span-6 p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 text-xs text-neutral-500 mb-2">
                <span>{pkg.category}</span>
                <span aria-hidden="true">·</span>
                <span>{pkg.active ? 'Available for Booking' : 'Currently Unavailable'}</span>
              </div>

              <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#1F2937] mb-3">
                {pkg.name}
              </h1>

              <div className="flex items-baseline gap-4 mb-6 pb-6 border-b border-neutral-100">
                <span className="text-3xl font-bold text-[#064E3B] tabular-nums">
                  {formatBDT(pkg.price)}
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm text-neutral-600 tabular-nums">
                  <Users className="w-4 h-4 text-[#064E3B]" />
                  Up to {pkg.maxGuests} guests
                </span>
              </div>

              <p className="text-neutral-700 leading-relaxed mb-6">{pkg.description}</p>

              <h2 className="text-sm font-semibold text-[#1F2937] mb-3">Included Services</h2>
              <ul className="space-y-2.5 mb-8">
                {pkg.services.map((service, idx) => (
                  <li key={idx} className="flex items-start gap-2.5 text-sm text-neutral-700">
                    <Check className="w-4 h-4 text-[#064E3B] shrink-0 mt-0.5" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex flex-wrap gap-3 pt-4 border-t border-neutral-100">
              <Link
                to={`/book?packageId=${pkg.id}`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#064E3B] hover:bg-[#043927] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap"
              >
                <CalendarCheck className="w-4 h-4" />
                Book This Package
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-5 py-3 border border-neutral-200 text-neutral-700 hover:bg-neutral-50 text-sm font-medium rounded-lg transition-colors whitespace-nowrap"
              >
                Ask a Question
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
