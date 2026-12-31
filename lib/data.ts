// The site's public data. A real deployment reads this from Postgres or a CMS;
// here it is a plain module so the demo runs with no database.

export type MenuItem = {
  slug: string;
  name: { ar: string; en: string };
  category: 'grills' | 'mezze' | 'main' | 'desserts' | 'drinks';
  price: number; // EGP
  tags: string[];
  available: boolean;
  description: { ar: string; en: string };
};

export const MENU: MenuItem[] = [
  { slug: 'mixed-grill', name: { ar: 'مشويات مشكلة', en: 'Mixed Grill' }, category: 'grills', price: 320, tags: ['meat', 'gluten-free'], available: true,
    description: { ar: 'تشكيلة كباب وكفتة وشيش طاووق مع أرز وخضار مشوية', en: 'Kebab, kofta and shish tawook with rice and grilled vegetables' } },
  { slug: 'kofta-charcoal', name: { ar: 'كفتة على الفحم', en: 'Charcoal Kofta' }, category: 'grills', price: 210, tags: ['meat', 'spicy'], available: true,
    description: { ar: 'كفتة لحم بلدي مشوية على الفحم مع طحينة', en: 'Local beef kofta grilled on charcoal with tahini' } },
  { slug: 'shish-tawook', name: { ar: 'شيش طاووق', en: 'Shish Tawook' }, category: 'grills', price: 190, tags: ['chicken'], available: true,
    description: { ar: 'قطع دجاج متبلة بالزبادي والليمون', en: 'Chicken cubes marinated in yogurt and lemon' } },
  { slug: 'hummus', name: { ar: 'حمص بالطحينة', en: 'Hummus' }, category: 'mezze', price: 65, tags: ['vegan', 'vegetarian'], available: true,
    description: { ar: 'حمص كريمي بزيت الزيتون والكمون', en: 'Creamy hummus with olive oil and cumin' } },
  { slug: 'baba-ghanoush', name: { ar: 'بابا غنوج', en: 'Baba Ghanoush' }, category: 'mezze', price: 70, tags: ['vegan', 'vegetarian'], available: true,
    description: { ar: 'باذنجان مشوي بالطحينة والليمون', en: 'Roasted aubergine with tahini and lemon' } },
  { slug: 'fattoush', name: { ar: 'فتوش', en: 'Fattoush' }, category: 'mezze', price: 60, tags: ['vegan', 'vegetarian'], available: true,
    description: { ar: 'خضار طازجة مع خبز محمص ودبس رمان', en: 'Fresh vegetables with toasted bread and pomegranate molasses' } },
  { slug: 'molokhia', name: { ar: 'ملوخية بالدجاج', en: 'Molokhia with Chicken' }, category: 'main', price: 150, tags: ['chicken'], available: true,
    description: { ar: 'ملوخية خضراء مع دجاج وأرز', en: 'Green molokhia with chicken and rice' } },
  { slug: 'koshari', name: { ar: 'كشري', en: 'Koshari' }, category: 'main', price: 85, tags: ['vegan', 'vegetarian'], available: true,
    description: { ar: 'أرز وعدس ومكرونة بصلصة الطماطم والبصل المقرمش', en: 'Rice, lentils and pasta with tomato sauce and crispy onions' } },
  { slug: 'sea-bass', name: { ar: 'قشر بياض مشوي', en: 'Grilled Sea Bass' }, category: 'main', price: 260, tags: ['fish', 'gluten-free'], available: false,
    description: { ar: 'سمك طازج مشوي بالليمون والأعشاب', en: 'Fresh fish grilled with lemon and herbs' } },
  { slug: 'om-ali', name: { ar: 'أم علي', en: 'Om Ali' }, category: 'desserts', price: 75, tags: ['vegetarian', 'nuts'], available: true,
    description: { ar: 'حلوى الحليب بالعجين والمكسرات', en: 'Milk pudding with pastry and nuts' } },
  { slug: 'mahalabeya', name: { ar: 'مهلبية', en: 'Mahalabeya' }, category: 'desserts', price: 55, tags: ['vegetarian'], available: true,
    description: { ar: 'مهلبية بالورد والفستق', en: 'Milk pudding with rose water and pistachio' } },
  { slug: 'karkade', name: { ar: 'كركديه', en: 'Hibiscus Tea' }, category: 'drinks', price: 35, tags: ['vegan', 'cold'], available: true,
    description: { ar: 'كركديه بارد أو ساخن', en: 'Hibiscus, served cold or hot' } },
  { slug: 'mint-lemon', name: { ar: 'ليمون بالنعناع', en: 'Mint Lemonade' }, category: 'drinks', price: 45, tags: ['vegan', 'cold'], available: true,
    description: { ar: 'ليمون طازج مع نعناع', en: 'Fresh lemon with mint' } },
];

export type Table = { number: number; seats: number };

export const TABLES: Table[] = [
  { number: 1, seats: 2 }, { number: 2, seats: 2 }, { number: 3, seats: 4 }, { number: 4, seats: 4 },
  { number: 5, seats: 4 }, { number: 6, seats: 6 }, { number: 7, seats: 6 }, { number: 8, seats: 8 },
];

export const CATEGORIES: Record<string, { ar: string; en: string }> = {
  grills: { ar: 'مشويات', en: 'Grills' },
  mezze: { ar: 'مقبلات', en: 'Mezze' },
  main: { ar: 'أطباق رئيسية', en: 'Main dishes' },
  desserts: { ar: 'حلويات', en: 'Desserts' },
  drinks: { ar: 'مشروبات', en: 'Drinks' },
};

export const OPENING_HOURS = { open: '13:00', close: '01:00', note: { ar: 'يوميًا من ١ ظهرًا حتى ١ بعد منتصف الليل', en: 'Daily 1 PM to 1 AM' } };
