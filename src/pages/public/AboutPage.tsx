import { Link } from 'react-router-dom';
import { Award, Calendar, ShieldCheck, Users } from 'lucide-react';
import { EVENT_IMAGES } from '../../data/sampleData';
import { SafeImage } from '../../components/SafeImage';

export function AboutPage() {
  const highlights = [
    {
      icon: Calendar,
      title: 'Zero Double-Booking Architecture',
      desc: 'Deterministic venue and team date reservations ensure every confirmed celebration receives undivided attention.',
    },
    {
      icon: Users,
      title: 'Integrated Guest & RSVP Tracking',
      desc: 'Clients organize guest lists, headcount estimates, and RSVP confirmations directly from their personal dashboard.',
    },
    {
      icon: ShieldCheck,
      title: 'Transparent BDT Pricing & Invoices',
      desc: 'Every booking locks the agreed package price and generates print-ready invoices as demo payments are verified.',
    },
    {
      icon: Award,
      title: 'Curated Dhaka Vendor Network',
      desc: 'From Shahi catering to floral stage production, vendors are dispatched through printable work orders.',
    },
  ];

  return (
    <div className="bg-[#FFFFF0]">
      <section className="bg-[#064E3B] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs text-[#D4AF37] font-medium mb-2">About Royal Touch Event</p>
          <h1 className="font-display text-4xl sm:text-5xl font-bold max-w-3xl">
            Turning Your Special Moments Into Royal Memories
          </h1>
          <p className="text-[#FFFFF0]/85 mt-4 max-w-2xl leading-relaxed">
            Based in Uttara, Dhaka, Royal Touch Event brings together timeless Bangladeshi
            hospitality and structured software-driven coordination for weddings, corporate galas,
            and family milestones.
          </p>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-12 items-stretch">
          <div className="rounded-xl overflow-hidden border border-neutral-200 bg-white">
            <SafeImage
              src={EVENT_IMAGES.weddingStage}
              alt="Royal Touch Event stage craftsmanship"
              className="w-full h-full object-cover min-h-[320px]"
            />
          </div>

          <div className="flex flex-col justify-center">
            <h2 className="font-display text-3xl font-bold text-[#064E3B] mb-4">
              Our Vision & University Software Engineering Foundation
            </h2>
            <p className="text-neutral-700 leading-relaxed mb-4">
              Planning a major celebration in Bangladesh often involves juggling disconnected
              spreadsheets, phone calls with vendors, unverified booking dates, and unclear budgets.
              Royal Touch Event unifies package discovery, date availability checks, booking
              approvals, vendor work orders, guest RSVP tracking, demo payments, and financial
              reporting into one clean platform.
            </p>
            <p className="text-neutral-700 leading-relaxed mb-6">
              Developed as a Software Engineering project for the Department of Computer Science and
              Engineering at Uttara University, Bangladesh, this system demonstrates real-world
              role-based access control, Cloud Firestore transactions, and responsive bilingual
              (English & Bangla) web engineering.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/packages"
                className="px-5 py-2.5 bg-[#064E3B] text-white text-sm font-medium rounded-lg hover:bg-[#043927] transition-colors"
              >
                Browse Packages
              </Link>
              <Link
                to="/contact"
                className="px-5 py-2.5 border border-[#064E3B]/25 text-[#064E3B] text-sm font-medium rounded-lg hover:bg-[#ECFDF5] transition-colors"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 bg-white border-t border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-bold text-[#064E3B] mb-10">
            How Our Platform Delivers Reliability
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {highlights.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-6 rounded-xl border border-neutral-200 bg-[#FFFFF0]">
                  <Icon className="w-6 h-6 text-[#064E3B] mb-3" />
                  <h3 className="text-lg font-semibold text-[#1F2937] mb-2">{item.title}</h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
