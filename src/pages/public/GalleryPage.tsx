import { useState } from 'react';
import { X } from 'lucide-react';
import { GALLERY_ITEMS } from '../../data/sampleData';
import { SafeImage } from '../../components/SafeImage';

export function GalleryPage() {
  const categories = ['All', 'Wedding', 'Corporate', 'Birthday', 'Engagement', 'Anniversary'];
  const [activeCategory, setActiveCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<(typeof GALLERY_ITEMS)[number] | null>(null);

  const visibleItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <div className="bg-[#FFFFF0] min-h-[75vh]">
      <section className="bg-[#064E3B] text-white py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-4xl sm:text-5xl font-bold mb-3">Event Gallery</h1>
          <p className="text-[#FFFFF0]/85 max-w-2xl">
            Explore curated stage designs, lighting compositions, and banquet arrangements crafted
            for celebrations across Bangladesh.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex flex-wrap gap-1.5 p-1 bg-white border border-neutral-200 rounded-lg w-fit mb-8">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setActiveCategory(cat)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                activeCategory === cat
                  ? 'bg-[#064E3B] text-white'
                  : 'text-neutral-600 hover:text-[#064E3B]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {visibleItems.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxItem(item)}
              className="text-left bg-white border border-neutral-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow cursor-pointer group"
            >
              <div className="aspect-[4/3] overflow-hidden bg-neutral-100">
                <SafeImage
                  src={item.imageUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                />
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-[#1F2937]">{item.title}</p>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {item.category} · {item.location}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {lightboxItem && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="bg-white rounded-xl overflow-hidden max-w-4xl w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-200">
              <div>
                <h2 className="text-base font-semibold text-[#1F2937]">{lightboxItem.title}</h2>
                <p className="text-xs text-neutral-500">
                  {lightboxItem.category} · {lightboxItem.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxItem(null)}
                className="p-1.5 text-neutral-500 hover:text-neutral-900 rounded-lg cursor-pointer"
                aria-label="Close preview"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-neutral-950 max-h-[75vh] overflow-hidden flex items-center justify-center">
              <SafeImage
                src={lightboxItem.imageUrl}
                alt={lightboxItem.title}
                className="w-full max-h-[75vh] object-contain"
                eager
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
