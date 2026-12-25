export const wedding = {
  adminEmail: 'georgeshokry5@gmail.com',
  couple: {
    one: { en: 'George', ar: 'جورج' },
    two: { en: 'Nancy', ar: 'نانسي' },
  },
  fathers: {
    one: { en: 'Mr. Shokry Bakhit', ar: 'أ/ شكرى بخيت' },
    two: { en: 'Mr. Samir Zakhry', ar: 'أ/ سمير زخرى' },
  },
  coverPhoto: {
    src: '/photos/hands.jpg',
    fallback: '/photos/cover-placeholder.svg',
  },
  detailPhoto: {
    src: '/photos/couple.jpg',
    fallback: '/photos/couple-alt.jpg',
    alt: { en: 'George and Nancy', ar: 'جورج ونانسي' },
  },
  dateIso: '2026-09-12T18:00:00+03:00',
  venue: {
    en: 'The Garden Hall',
    ar: 'قاعة الحديقة',
  },
  address: {
    en: 'Cairo, Egypt',
    ar: 'القاهرة، مصر',
  },
  mapsUrl: 'https://maps.google.com/?q=Cairo+Egypt',
  note: {
    en: ['Your presence is the gift.', 'Kindly reply with this personal invitation.'],
    ar: ['حضوركم هو أجمل هدية.', 'نرجو تأكيد الحضور من خلال هذه الدعوة الخاصة.'],
  },
  verse: {
    ar: 'كَالسَّوْسَنَةِ بَيْنَ الشَّوْكِ كَذَلِكَ حَبِيبَتِي بَيْنَ الْبَنَاتِ',
    en: 'As the lily among thorns, so is my love among the daughters.',
    ref: { en: 'Song of Songs 2:2–3', ar: 'نشيد الأنشاد ٢:٢-٣' },
  },
  verseBeloved: {
    ar: 'كَالتُّفَّاحِ بَيْنَ شَجَرِ الْوَعْرِ كَذَلِكَ حَبِيبِي بَيْنَ الْبَنِينَ',
    en: 'As the apple tree among the trees of the wood, so is my beloved among the sons.',
  },
  envelope: {
    en: 'Special Invitation for You',
    ar: 'دعوة خاصة لك',
  },
}

export type Locale = 'en' | 'ar'
