import hairOilImg from '../assets/images/product_hair_oil_1797171841207.jpg';
import lipBalmImg from '../assets/images/product_lip_balm_1797171842239.jpg';
import saffronFaceCreamImg from '../assets/images/product_saffron_face_cream_1797171841831.jpg';
import vitaminCFacewashImg from '../assets/images/product_vitamin_c_facewash_1797171843641.jpg';
import vitaminCSerumImg from '../assets/images/product_vitamin_c_serum_1797171842476.jpg';
import { PosterItem, Product, SiteSettings } from '../types';

export const STORE_INFO = {
  name: 'Skhadi Ayurvedic',
  shortName: 'SKHADI',
  address: 'No: 08, Rajamahavihara Road, Pitakotte, Sri Lanka',
  phoneDisplay: '+94 71 199 9504',
  whatsappNumber: '94711999504',
  instagramHandle: '@skhadiayurvedic',
  instagramUrl: 'https://instagram.com/skhadiayurvedic',
  mapUrl:
    'https://maps.google.com/maps?q=Rajamahavihara%20Road,%20Pitakotte,%20Sri%20Lanka&t=&z=15&ie=UTF8&iwloc=&output=embed',
  category: 'Beauty, Cosmetic & Personal Care - 100% Ayurvedic',
  hours: [
    { day: 'Sunday', time: '09:00 – 18:00', closed: false },
    { day: 'Monday', time: '09:00 – 18:00', closed: false },
    { day: 'Tuesday', time: 'Closed', closed: true },
    { day: 'Wednesday', time: 'Closed', closed: true },
    { day: 'Thursday', time: '09:00 – 18:00', closed: false },
    { day: 'Friday', time: '09:00 – 18:00', closed: false },
    { day: 'Saturday', time: '09:00 – 18:00', closed: false },
  ],
};

export const DEFAULT_SETTINGS: SiteSettings = {
  heroImage: `${import.meta.env.BASE_URL}hero-banner.jpg`,
  announcementText: 'Island-wide Delivery Available | 100% Ayurvedic & Natural',
  theme: 'light',
  address: STORE_INFO.address,
  phoneDisplay: STORE_INFO.phoneDisplay,
  whatsappNumber: STORE_INFO.whatsappNumber,
  instagramHandle: STORE_INFO.instagramHandle,
  instagramUrl: STORE_INFO.instagramUrl,
  mapUrl: STORE_INFO.mapUrl,
  hours: STORE_INFO.hours.map((entry) => ({ ...entry })),
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Vitamin C Face Wash',
    labelSubtitle: 'Brightening Herbal Cleanser',
    category: 'Face',
    benefits:
      'Gently lifts daily impurities while reviving dull skin tone with botanical Vitamin C and turmeric extracts.',
    howToUse:
      'Massage a small amount onto damp face in circular motions for 30 seconds. Rinse thoroughly with cool water morning and night.',
    ingredients:
      'Citrus Aurantium (Vitamin C Extract), Kasturi Turmeric, Aloe Barbadensis Juice, Licorice Root, Coconut-derived Gentle Cleansers.',
    price: 1500,
    stock: 24,
    image: vitaminCFacewashImg,
  },
  {
    id: 'prod-2',
    name: 'Saffron Night Cream',
    labelSubtitle: 'Saffron Brightening Night Cream',
    category: 'Face',
    benefits:
      'Overnight cellular renewal balm enriched with Kashmir saffron to fade uneven patches and restore morning radiance.',
    howToUse:
      'Apply a pearl-sized amount evenly over cleansed face and neck before sleep, pressing gently until absorbed.',
    ingredients:
      'Crocus Sativus (Saffron Stigma), White Sandalwood, Sweet Almond Oil, Shea Butter, Vitamin E, Rose Damascena Hydrosol.',
    price: 1500,
    stock: 18,
    svgVariant: 'saffron-night-cream',
  },
  {
    id: 'prod-3',
    name: 'Saffron Face Cream',
    labelSubtitle: 'Pure Saffron Radiance Formula',
    category: 'Face',
    benefits:
      'Rich velvety complexion cream that illuminates skin clarity, softens fine lines, and locks in breathable hydration.',
    howToUse:
      'Smooth onto clean skin twice daily using upward strokes along the cheeks, jawline, and forehead.',
    ingredients:
      'Pure Saffron Threads, Manjistha Root, Kokum Butter, Cold-Pressed Sesame Oil, Wild Honey Extract.',
    price: 1500,
    stock: 20,
    image: saffronFaceCreamImg,
    isBestSeller: true,
  },
  {
    id: 'prod-4',
    name: 'Hair Oil',
    labelSubtitle: 'Hair Oil Ayurvedic Hair Therapy',
    category: 'Hair',
    benefits:
      'Traditional slow-infused scalp elixir that strengthens roots, reduces hair fall, and imparts a natural lustrous shine.',
    howToUse:
      'Warm 2 teaspoons in your palms, massage deeply into scalp and hair lengths, leave for 1–2 hours or overnight before washing.',
    ingredients:
      'Bhringraj Leaf, Amla (Indian Gooseberry), Brahmi, Hibiscus Flower, Cold-Pressed Virgin Coconut & Black Sesame Oils.',
    price: 1500,
    stock: 15,
    image: hairOilImg,
    isBestSeller: true,
  },
  {
    id: 'prod-5',
    name: 'Day Cream',
    labelSubtitle: 'Day Saffron Face Cream',
    category: 'Face',
    benefits:
      'Featherlight daily botanical moisturizer that shields against environmental dryness while giving a satin dewy finish.',
    howToUse:
      'Apply every morning after cleansing and serum. Doubles smoothly under mineral powder or bare skin.',
    ingredients:
      'Saffron Blossom Infusion, Gotu Kola (Centella), Cucumber Seed Oil, Rosewater, Natural Zinc Minerals.',
    price: 1500,
    stock: 14,
    svgVariant: 'day-cream',
  },
  {
    id: 'prod-6',
    name: 'Vitamin C Serum',
    labelSubtitle: 'Concentrated Radiance Drops',
    category: 'Face',
    benefits:
      'Fast-absorbing botanical Vitamin C concentrate that visibly brightens dark spots and boosts natural collagen glow.',
    howToUse:
      'Dispense 3–4 drops onto fingertips after cleansing and gently pat onto face and neck before moisturizer.',
    ingredients:
      'Stabilized Amla Vitamin C, Ferulic Botanical Complex, Hyaluronic Plant Ferment, Saffron Extract, Neroli Distillate.',
    price: 1500,
    stock: 12,
    image: vitaminCSerumImg,
    isBestSeller: true,
  },
  {
    id: 'prod-7',
    name: 'Saffron Body Cream',
    labelSubtitle: 'Saffron Body Cream 120ML',
    category: 'Body',
    benefits:
      'Deeply nourishing 120ml whipped body butter that leaves skin supple, luminous, and delicately scented with warm saffron.',
    howToUse:
      'Smooth generously over damp skin immediately after bathing, focusing on elbows, knees, and shoulders.',
    ingredients:
      'Saffron Infusion, Virgin Coconut Butter, Mango Seed Butter, Vetiver Root Oil, Sweet Almond Lipid Complex.',
    price: 1500,
    stock: 16,
    svgVariant: 'saffron-body-cream',
  },
  {
    id: 'prod-8',
    name: 'Lip Balm',
    labelSubtitle: 'Lip Balm Rose Petals',
    category: 'Lips',
    benefits:
      'Cushioning botanical lip salve infused with crushed rose petals to heal dryness and leave a soft natural tint.',
    howToUse:
      'Glide a thin layer over clean lips throughout the day or apply generously overnight as an intensive lip mask.',
    ingredients:
      'Rosa Damascena Petal Oil, Organic Beeswax, Raw Shea Butter, Pomegranate Seed Oil, Vitamin E.',
    price: 1500,
    stock: 28,
    image: lipBalmImg,
    isBestSeller: true,
  },
  {
    id: 'prod-9',
    name: 'Sandalwood & Turmeric Ubtan Mask',
    labelSubtitle: 'Traditional Herbal Glow Pack',
    category: 'Face',
    benefits:
      'Classic Sri Lankan Ayurvedic clay and sandalwood mask that refines pores, cools redness, and brightens skin texture.',
    howToUse:
      'Apply an even layer to clean skin, leave for 10–12 minutes until semi-dry, then rinse with lukewarm water.',
    ingredients:
      'Mysore Sandalwood Powder, Wild Kasturi Turmeric, Multani Clay, Rosewater, Vetiver Essence.',
    price: 1500,
    stock: 9,
    svgVariant: 'sandalwood-pack',
  },
  {
    id: 'prod-10',
    name: 'Aloe & Neem Botanical Mist',
    labelSubtitle: 'Soothing Herbal Body & Face Tonic',
    category: 'Body',
    benefits:
      'Cooling hydrosol mist crafted with Ceylon aloe and neem leaf to calm skin after sun exposure and refresh hydration.',
    howToUse:
      'Hold 20cm away and mist liberally across face, neck, and body anytime skin feels warm or dehydrated.',
    ingredients:
      'Organic Aloe Vera Distillate, Neem Leaf Hydrosol, Khus Vetiver Water, Cucumber Extract.',
    price: 1500,
    stock: 4,
    svgVariant: 'neem-aloe-mist',
  },
];

export const INITIAL_POSTERS: PosterItem[] = [
  {
    id: 'poster-1',
    title: 'Vitamin C Face Wash',
    subtitle: 'Daily Citrus & Turmeric Cleanse',
    category: 'Face',
    tagline: 'Purify without stripping natural moisture',
    accentHex: '#C2591B',
    bgHex: '#FAF3EA',
    textHex: '#2C1810',
    linkedProductId: 'prod-1',
  },
  {
    id: 'poster-2',
    title: 'Saffron Brightening Night Cream',
    subtitle: 'Overnight Cellular Radiance',
    category: 'Face',
    tagline: 'Wake to luminous, velvety-soft skin',
    accentHex: '#B0883E',
    bgHex: '#1F1A17',
    textHex: '#FAF7F0',
    linkedProductId: 'prod-2',
  },
  {
    id: 'poster-3',
    title: 'Saffron Face Cream',
    subtitle: 'Signature Golden Elixir',
    category: 'Face',
    tagline: 'Pure saffron threads in rich botanical butter',
    accentHex: '#9A732E',
    bgHex: '#F3ECE0',
    textHex: '#1C1917',
    linkedProductId: 'prod-3',
  },
  {
    id: 'poster-4',
    title: 'Ayurvedic Hair Therapy',
    subtitle: 'Bhringraj & Amla Root Infusion',
    category: 'Hair',
    tagline: 'Strength from root to tip in every drop',
    accentHex: '#9F2B2B',
    bgHex: '#FBF6F3',
    textHex: '#231614',
    linkedProductId: 'prod-4',
  },
  {
    id: 'poster-5',
    title: 'Day Saffron Face Cream',
    subtitle: 'Featherlight Morning Shield',
    category: 'Face',
    tagline: 'Breathable satin glow for Sri Lankan sun',
    accentHex: '#C87D55',
    bgHex: '#FCF4EE',
    textHex: '#2A1D17',
    linkedProductId: 'prod-5',
  },
  {
    id: 'poster-6',
    title: 'Vitamin C Serum',
    subtitle: 'Concentrated Brightening Drops',
    category: 'Face',
    tagline: 'Visible clarity & antioxidant protection',
    accentHex: '#B85D19',
    bgHex: '#1C1815',
    textHex: '#FAF6EE',
    linkedProductId: 'prod-6',
  },
  {
    id: 'poster-7',
    title: 'Saffron Body Cream 120ML',
    subtitle: 'Rich Whipped Botanical Butter',
    category: 'Body',
    tagline: 'All-day silkiness with warm herbal notes',
    accentHex: '#A67C37',
    bgHex: '#EFE6D5',
    textHex: '#1C1917',
    linkedProductId: 'prod-7',
  },
  {
    id: 'poster-8',
    title: 'Lip Balm Rose Petals',
    subtitle: 'Crushed Damask Rose Salve',
    category: 'Lips',
    tagline: 'Cushioning botanical moisture & petal sheen',
    accentHex: '#B55B6C',
    bgHex: '#FDF3F5',
    textHex: '#2B181C',
    linkedProductId: 'prod-8',
  },
  {
    id: 'poster-9',
    title: 'Sandalwood & Turmeric Ubtan',
    subtitle: 'Ancient Ceremonial Glow Pack',
    category: 'Face',
    tagline: 'Refines texture & cools sun-stressed skin',
    accentHex: '#A8742A',
    bgHex: '#F7EFE2',
    textHex: '#241B12',
    linkedProductId: 'prod-9',
  },
  {
    id: 'poster-10',
    title: 'Aloe & Neem Botanical Mist',
    subtitle: 'Cooling Island Hydrosol',
    category: 'Body',
    tagline: 'Instant tropical calm for face and body',
    accentHex: '#4E6B52',
    bgHex: '#EFF4EE',
    textHex: '#172318',
    linkedProductId: 'prod-10',
  },
];

export const CUSTOMER_REVIEWS = [
  {
    id: 'rev-1',
    name: 'Dilani Perera',
    location: 'Nugegoda, Colombo',
    product: 'Saffron Face Cream & Vitamin C Serum',
    quote:
      'Within three weeks of pairing the Vitamin C Serum with the Saffron Face Cream, my uneven sun spots softened noticeably and my skin feels calm even in humid Colombo weather.',
  },
  {
    id: 'rev-2',
    name: 'Kavindi Jayasinghe',
    location: 'Pitakotte',
    product: 'Hair Oil Ayurvedic Hair Therapy',
    quote:
      'I pick up the Hair Oil directly from their Pitakotte boutique. It smells genuinely herbal without artificial perfume, and my hair shedding dropped dramatically after a month.',
  },
  {
    id: 'rev-3',
    name: 'Shamali Fernando',
    location: 'Kandy',
    product: 'Lip Balm Rose Petals & Body Cream',
    quote:
      'Ordered via WhatsApp for island-wide delivery to Kandy and received it in two days. The Rose Petals Lip Balm and 120ml Saffron Body Cream feel truly luxurious.',
  },
];
