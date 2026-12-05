import type { EventCategory, EventPackage, SiteSettings, Vendor } from '../types';

export const EVENT_IMAGES = {
  heroWedding: '/src/assets/images/hero_royal_wedding_1796455155116.jpg',
  weddingStage: '/src/assets/images/event_wedding_stage_1796455156604.jpg',
  corporateGala: '/src/assets/images/event_corporate_gala_1796455155321.jpg',
  birthdayCelebration: '/src/assets/images/event_birthday_celebration_1796455157832.jpg',
  engagementCeremony: '/src/assets/images/event_engagement_ceremony_1796455158266.jpg',
  culturalAnniversary: '/src/assets/images/event_cultural_anniversary_1796455160887.jpg',
} as const;

export const DEFAULT_SITE_SETTINGS: Omit<SiteSettings, 'updatedAt'> = {
  companyName: 'Royal Touch Event',
  tagline: 'Turning Your Special Moments Into Royal Memories.',
  phone: '+880 1711-000000',
  email: 'contact@royaltouchevent.com.bd',
  address: 'House 24, Road 7, Sector 4, Uttara, Dhaka 1230, Bangladesh',
  heroHeadline: 'Making Every Celebration Extraordinary',
  heroDescription:
    'From elegant weddings to unforgettable corporate events, Royal Touch Event brings your vision to life with professional planning and a royal touch.',
  sampleSeeded: false,
  packagesSeeded: false,
};

export interface ServiceCategoryItem {
  id: string;
  category: EventCategory;
  titleEn: string;
  titleBn: string;
  descriptionEn: string;
  descriptionBn: string;
  imageUrl: string;
}

export const SERVICE_CATEGORIES: ServiceCategoryItem[] = [
  {
    id: 'wedding',
    category: 'Wedding',
    titleEn: 'Wedding Events',
    titleBn: 'বিবাহ অনুষ্ঠান',
    descriptionEn:
      'Bespoke Holud, Akhd, and Walima arrangements featuring lush floral stages, royal lighting, and full hospitality coordination.',
    descriptionBn:
      'গায়ে হলুদ, আকদ এবং ওয়ালিমার জন্য অভিজাত মঞ্চসজ্জা, আলোকসজ্জা এবং সম্পূর্ণ অতিথি ব্যবস্থাপনা।',
    imageUrl: EVENT_IMAGES.weddingStage,
  },
  {
    id: 'birthday',
    category: 'Birthday',
    titleEn: 'Birthday Parties',
    titleBn: 'জন্মদিনের অনুষ্ঠান',
    descriptionEn:
      'Curated theme backdrops, floral dessert tables, warm lighting canopies, and joyful family-friendly entertainment.',
    descriptionBn:
      'থিম ভিত্তিক ব্যাকড্রপ, সুসজ্জিত কেক টেবিল, আলোকসজ্জা এবং আনন্দঘন পারিবারিক আয়োজন।',
    imageUrl: EVENT_IMAGES.birthdayCelebration,
  },
  {
    id: 'corporate',
    category: 'Corporate',
    titleEn: 'Corporate Events',
    titleBn: 'কর্পোরেট ইভেন্ট',
    descriptionEn:
      'Executive summits, annual galas, product launches, and conferences with refined audiovisual production and seamless scheduling.',
    descriptionBn:
      'বার্ষিক সম্মেলন, গালা ডিনার, প্রোডাক্ট লঞ্চ এবং কর্পোরেট সভার জন্য পেশাদার অডিও-ভিজ্যুয়াল ও মঞ্চ ব্যবস্থাপনা।',
    imageUrl: EVENT_IMAGES.corporateGala,
  },
  {
    id: 'engagement',
    category: 'Engagement',
    titleEn: 'Engagement Ceremonies',
    titleBn: 'বাগদান অনুষ্ঠান',
    descriptionEn:
      'Intimate candlelit pavilions, ivory silk draping, brass lanterns, and bespoke floral lounges for unforgettable ring ceremonies.',
    descriptionBn:
      'আইভরি সিল্ক ড্রেপিং, মোমবাতির আলো এবং তাজা ফুলের সাজসজ্জায় অনন্য বাগদান অনুষ্ঠান।',
    imageUrl: EVENT_IMAGES.engagementCeremony,
  },
  {
    id: 'anniversary',
    category: 'Anniversary',
    titleEn: 'Anniversary Celebrations',
    titleBn: 'বিবাহবার্ষিকী উদযাপন',
    descriptionEn:
      'Silver and golden jubilee dinners tailored with heritage floral accents, warm ambient lighting, and curated banquet service.',
    descriptionBn:
      'রজত ও সুবর্ণ জয়ন্তী উপলক্ষে ঐতিহ্যবাহী সাজসজ্জা এবং সুশৃঙ্খল নৈশভোজের আয়োজন।',
    imageUrl: EVENT_IMAGES.culturalAnniversary,
  },
  {
    id: 'cultural',
    category: 'Cultural & Social',
    titleEn: 'Cultural and Social Events',
    titleBn: 'সাংস্কৃতিক ও সামাজিক অনুষ্ঠান',
    descriptionEn:
      'Festive Eid reunions, Pohela Boishakh gatherings, convocation dinners, and community receptions across Dhaka.',
    descriptionBn:
      'ঈদ পুনর্মিলনী, পহেলা বৈশাখ, সমাবর্তন নৈশভোজ এবং যেকোনো সামাজিক উৎসবের পূর্ণাঙ্গ আয়োজন।',
    imageUrl: EVENT_IMAGES.heroWedding,
  },
];

export const SAMPLE_PACKAGES: Omit<EventPackage, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'pkg-silver-celebration',
    name: 'Silver Package',
    category: 'Birthday',
    price: 25000,
    description:
      'A refined and affordable package designed for intimate family celebrations, birthdays, and small receptions with tasteful decor and dependable on-site coordination.',
    services: [
      'Basic decoration',
      'Small event arrangement',
      'Up to 100 guests',
      'Basic event coordination',
    ],
    maxGuests: 100,
    imageUrl: EVENT_IMAGES.birthdayCelebration,
    featured: true,
    active: true,
    isSample: true,
  },
  {
    id: 'pkg-gold-signature',
    name: 'Gold Package',
    category: 'Engagement',
    price: 55000,
    description:
      'Our signature mid-tier package ideal for engagements, Akhd ceremonies, and mid-size receptions featuring sculpted stage lighting, photography, and dedicated coordinators.',
    services: [
      'Premium decoration',
      'Stage and lighting',
      'Up to 250 guests',
      'Photography',
      'Event coordination',
    ],
    maxGuests: 250,
    imageUrl: EVENT_IMAGES.engagementCeremony,
    featured: true,
    active: true,
    isSample: true,
  },
  {
    id: 'pkg-royal-grand',
    name: 'Royal Package',
    category: 'Wedding',
    price: 95000,
    description:
      'Complete luxury wedding and grand banquet management with architectural floral stage arches, chandelier-grade lighting, full photography & videography, and end-to-end execution.',
    services: [
      'Luxury event decoration',
      'Premium stage and lighting',
      'Up to 500 guests',
      'Photography and videography',
      'Complete event coordination',
    ],
    maxGuests: 500,
    imageUrl: EVENT_IMAGES.weddingStage,
    featured: true,
    active: true,
    isSample: true,
  },
  {
    id: 'pkg-corporate-summit',
    name: 'Corporate Executive Package',
    category: 'Corporate',
    price: 75000,
    description:
      'Engineered for leadership summits, corporate awards nights, and product launches with branded stage rigging, crisp sound engineering, and hospitality desk coordination.',
    services: [
      'Branded corporate stage backdrop',
      'Professional sound and LED lighting',
      'Up to 350 delegates',
      'Registration desk management',
      'Event photography coverage',
    ],
    maxGuests: 350,
    imageUrl: EVENT_IMAGES.corporateGala,
    featured: false,
    active: true,
    isSample: true,
  },
  {
    id: 'pkg-golden-anniversary',
    name: 'Golden Jubilee Anniversary Package',
    category: 'Anniversary',
    price: 48000,
    description:
      'Celebrate decades together with warm marigold and white orchid floral styling, portrait memory walkway, candlelight dining setup, and attentive hospitality staff.',
    services: [
      'Heritage floral stage & entrance',
      'Memory photo gallery walkway',
      'Up to 200 guests',
      'Ambient lighting & music setup',
      'Dedicated host coordination',
    ],
    maxGuests: 200,
    imageUrl: EVENT_IMAGES.culturalAnniversary,
    featured: false,
    active: true,
    isSample: true,
  },
  {
    id: 'pkg-cultural-soiree',
    name: 'Cultural & Social Gala Package',
    category: 'Cultural & Social',
    price: 62000,
    description:
      'Ideal for university convocations, cultural evenings, and festive reunions with spacious stage production, acoustic sound setup, and seamless crowd flow.',
    services: [
      'Cultural stage & seating layout',
      'Concert-grade PA sound system',
      'Up to 300 guests',
      'Lighting & backstage management',
      'Photography & highlight reel',
    ],
    maxGuests: 300,
    imageUrl: EVENT_IMAGES.heroWedding,
    featured: false,
    active: true,
    isSample: true,
  },
];

export const GALLERY_ITEMS = [
  {
    id: 'gal-1',
    title: 'Grand Royal Walima Reception',
    category: 'Wedding' as EventCategory,
    location: 'ICCB, Dhaka',
    imageUrl: EVENT_IMAGES.heroWedding,
  },
  {
    id: 'gal-2',
    title: 'Emerald & Gold Ballroom Stage',
    category: 'Wedding' as EventCategory,
    location: 'Radisson Blu, Dhaka',
    imageUrl: EVENT_IMAGES.weddingStage,
  },
  {
    id: 'gal-3',
    title: 'Annual Leadership Summit Gala',
    category: 'Corporate' as EventCategory,
    location: 'Pan Pacific Sonargaon',
    imageUrl: EVENT_IMAGES.corporateGala,
  },
  {
    id: 'gal-4',
    title: 'Garden Fairy-Light Birthday Banquet',
    category: 'Birthday' as EventCategory,
    location: 'Uttara Club, Dhaka',
    imageUrl: EVENT_IMAGES.birthdayCelebration,
  },
  {
    id: 'gal-5',
    title: 'Twilight Floral Engagement Pavilion',
    category: 'Engagement' as EventCategory,
    location: 'Gulshan Courtyard, Dhaka',
    imageUrl: EVENT_IMAGES.engagementCeremony,
  },
  {
    id: 'gal-6',
    title: '50th Golden Anniversary Courtyard Feast',
    category: 'Anniversary' as EventCategory,
    location: 'Dhanmondi Heritage Lawn',
    imageUrl: EVENT_IMAGES.culturalAnniversary,
  },
];

export const SAMPLE_VENDORS: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>[] = [
  {
    name: 'Kamrul Hasan',
    businessName: 'Shahi Dawat Catering Dhaka',
    category: 'Catering',
    phone: '+880 1712-345601',
    email: 'orders@shahidawat.example.bd',
    address: 'Sector 7, Uttara, Dhaka',
    serviceCost: 45000,
    status: 'Active',
    isSample: true,
  },
  {
    name: 'Nusrat Jahan',
    businessName: 'Chitrogolpo Wedding Films',
    category: 'Photography',
    phone: '+880 1819-223344',
    email: 'studio@chitrogolpo.example.bd',
    address: 'Road 11, Banani, Dhaka',
    serviceCost: 22000,
    status: 'Active',
    isSample: true,
  },
  {
    name: 'Tanvir Ahmed',
    businessName: 'Floral Crown Decor Studio',
    category: 'Decoration',
    phone: '+880 1911-556677',
    email: 'design@floralcrown.example.bd',
    address: 'Dhanmondi 27, Dhaka',
    serviceCost: 30000,
    status: 'Active',
    isSample: true,
  },
  {
    name: 'Rashedul Islam',
    businessName: 'Lumina Stage & Lighting BD',
    category: 'Lighting',
    phone: '+880 1614-889900',
    email: 'ops@luminabd.example.bd',
    address: 'Mirpur DOHS, Dhaka',
    serviceCost: 15000,
    status: 'Active',
    isSample: true,
  },
  {
    name: 'Faisal Mahmud',
    businessName: 'Acoustic Pulse Sound Systems',
    category: 'Sound System',
    phone: '+880 1755-441122',
    email: 'audio@acousticpulse.example.bd',
    address: 'Mohakhali, Dhaka',
    serviceCost: 12000,
    status: 'Active',
    isSample: true,
  },
];

export const SAMPLE_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Farhana Rahman & Tariqul Islam',
    role: 'Wedding Reception — 450 Guests, Uttara (Sample Demo Testimonial)',
    quote:
      'Royal Touch Event transformed our Walima venue with emerald drapery and fresh white florals. Tracking our guest list, RSVP count, and invoices online saved our families days of stress.',
  },
  {
    id: 'test-2',
    name: 'Engr. Mahmudul Karim',
    role: 'Operations Director, Bengal Tech Summit (Sample Demo Testimonial)',
    quote:
      'From booking confirmation to vendor scheduling and final invoicing, everything stayed transparent and on schedule. Our 320 delegates praised the lighting and stage acoustics.',
  },
  {
    id: 'test-3',
    name: 'Dr. Sabina Yasmin',
    role: '25th Anniversary Dinner, Dhanmondi (Sample Demo Testimonial)',
    quote:
      'We booked the Gold Package and managed every family RSVP directly from our dashboard. The coordination team delivered every detail exactly as promised.',
  },
];
