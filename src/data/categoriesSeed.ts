import type { CategoryEntity } from '../types/book';

export const SEED_CATEGORIES: CategoryEntity[] = [
  {
    id: 'cat-heritage',
    slug: 'heritage',
    name: {
      en: 'Silk Road & Heritage',
      ru: 'Шёлковый путь и история',
      uz: 'Ipak yo‘li va meros',
    },
    description: {
      en: 'Annotated manuscripts, Central Asian cartography, and historical scholarship from Samarkand, Bukhara, and Herat.',
      ru: 'Комментированные рукописи, картография Центральной Азии и исторические исследования Самарканда и Бухары.',
      uz: 'Samarqand, Buxoro va Hirot qo‘lyozmalari, tarixiy xaritalar va ilmiy tadqiqotlar.',
    },
    displayOrder: 1,
    published: true,
  },
  {
    id: 'cat-architecture',
    slug: 'architecture',
    name: {
      en: 'Architecture & Design',
      ru: 'Архитектура и дизайн',
      uz: 'Me’morchilik va dizayn',
    },
    description: {
      en: 'Large-format monographs on concrete modernism, traditional courtyard timber, and quiet spatial craft.',
      ru: 'Крупноформатные монографии о модернизме, архитектуре внутренних дворов и тактильном дизайне.',
      uz: 'Modernizm, an’anaviy hovli me’morchiligi va makon dizayniga bag‘ishlangan monografiyalar.',
    },
    displayOrder: 2,
    published: true,
  },
  {
    id: 'cat-philosophy',
    slug: 'philosophy',
    name: {
      en: 'Philosophy & Essays',
      ru: 'Философия и эссе',
      uz: 'Falsafa va esselar',
    },
    description: {
      en: 'Contemplative inquiries into time, ethics, craft, human attention, and aesthetic thought.',
      ru: 'Созерцательные исследования о времени, этике, ремесле и природе человеческого внимания.',
      uz: 'Vaqt, axloq, hunar va inson diqqati tabiati haqidagi falsafiy mulohazalar.',
    },
    displayOrder: 3,
    published: true,
  },
  {
    id: 'cat-fiction',
    slug: 'fiction',
    name: {
      en: 'Literary Fiction',
      ru: 'Художественная проза',
      uz: 'Badiiy nasr',
    },
    description: {
      en: 'Contemporary Eurasian, European, and Japanese novels chosen for luminous prose and quiet emotional depth.',
      ru: 'Современные романы и рассказы авторов Евразии, Европы и Японии.',
      uz: 'Yevrosiyo, Yevropa va Yaponiya yozuvchilarining zamonaviy roman va hikoyalari.',
    },
    displayOrder: 4,
    published: true,
  },
  {
    id: 'cat-science',
    slug: 'science',
    name: {
      en: 'Science & Cosmos',
      ru: 'Наука и космос',
      uz: 'Fan va koinot',
    },
    description: {
      en: 'Astronomy, history of mathematics, physics, and computation written for curious minds.',
      ru: 'Астрономия, история математики, физика и теория вычислений.',
      uz: 'Astronomiya, matematika tarixi, fizika va hisoblash faniga oid nashrlar.',
    },
    displayOrder: 5,
    published: true,
  },
  {
    id: 'cat-classics',
    slug: 'classics',
    name: {
      en: 'World Classics',
      ru: 'Мировая классика',
      uz: 'Jahon klassikasi',
    },
    description: {
      en: 'Enduring literary canons in archival clothbound editions with scholarly commentary.',
      ru: 'Вечные литературные каноны в архивных тканевых переплётах с комментариями.',
      uz: 'Ilmiy izohlar va mato muqovalar bilan bezatilgan abadiy adabiy durdonalar.',
    },
    displayOrder: 6,
    published: true,
  },
];
