import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { getActivePackages } from '../../services/firestoreService';
import { SAMPLE_PACKAGES } from '../../data/sampleData';
import type { EventCategory, EventPackage } from '../../types';
import { EVENT_CATEGORIES } from '../../utils/formatters';
import { PackageCard } from '../../components/PackageCard';
import { LoadingSpinner } from '../../components/LoadingSpinner';

export function PackagesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as EventCategory | 'All') || 'All';

  const [packages, setPackages] = useState<EventPackage[]>([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>(initialCategory);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'price-asc' | 'price-desc' | 'guests-desc'>('price-asc');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) setSelectedCategory(paramCat);
  }, [searchParams]);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const live = await getActivePackages();
        if (!active) return;
        if (live.length > 0) {
          setPackages(live);
          setUsingFallback(false);
        } else {
          setPackages(SAMPLE_PACKAGES as EventPackage[]);
          setUsingFallback(true);
        }
      } catch {
        if (!active) return;
        setPackages(SAMPLE_PACKAGES as EventPackage[]);
        setUsingFallback(true);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return packages
      .filter((pkg) => {
        if (selectedCategory !== 'All' && pkg.category !== selectedCategory) return false;
        if (!q) return true;
        return (
          pkg.name.toLowerCase().includes(q) ||
          pkg.description.toLowerCase().includes(q) ||
          pkg.category.toLowerCase().includes(q) ||
          pkg.services.some((s) => s.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'price-asc') return a.price - b.price;
        if (sortBy === 'price-desc') return b.price - a.price;
        return b.maxGuests - a.maxGuests;
      });
  }, [packages, selectedCategory, searchTerm, sortBy]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  return (
    <div className="bg-[#FFFFF0] min-h-[75vh]">
      <section className="bg-[#064E3B] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-3">Event Packages</h1>
          <p className="text-[#FFFFF0]/85 max-w-2xl">
            Compare curated event packages in BDT (৳). Filter by category, review included services,
            and reserve your celebration date online.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {usingFallback && (
          <div className="mb-6 px-4 py-3 bg-[#ECFDF5] border border-[#064E3B]/15 rounded-lg text-xs text-[#064E3B]">
            Displaying default sample packages. Once an administrator initializes sample data or adds
            packages in the Admin Panel, live Firestore packages will load automatically.
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-white border border-neutral-200 rounded-lg">
            {['All', ...EVENT_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#064E3B] text-white'
                    : 'text-neutral-600 hover:text-[#064E3B] hover:bg-neutral-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search packages..."
                className="w-full sm:w-56 pl-9 pr-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#064E3B]"
              />
            </div>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'price-asc' | 'price-desc' | 'guests-desc')}
              className="px-3 py-2 text-sm bg-white border border-neutral-200 rounded-lg focus:outline-none focus:border-[#064E3B]"
            >
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="guests-desc">Guest Capacity: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading event packages..." />
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-neutral-200 rounded-xl p-12 text-center">
            <p className="text-base font-medium text-[#1F2937] mb-1">No packages match your filter</p>
            <p className="text-sm text-neutral-500 mb-4">
              Try selecting another category or clearing your search query.
            </p>
            <button
              type="button"
              onClick={() => {
                handleCategoryChange('All');
                setSearchTerm('');
              }}
              className="px-4 py-2 text-sm font-medium text-white bg-[#064E3B] rounded-lg cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((pkg) => (
              <PackageCard key={pkg.id} pkg={pkg} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
