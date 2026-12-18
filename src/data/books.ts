import type { Book, CuratedCollection, LocalizedText } from '../types/book';
import { EXTRA_SEED_BOOKS } from './booksExtraSeed';

export const HERO_LIBRARY_IMAGE =
  '/src/assets/images/hero_bookverse_library_1796885537939.jpg';
export const CRAFT_BINDING_IMAGE =
  '/src/assets/images/editorial_craftsmanship_binding_1796885540683.jpg';

export const COLLECTIONS: CuratedCollection[] = [
  {
    id: 'silk-road-canon',
    slug: 'silk-road-canon',
    number: '01',
    title: {
      en: 'Silk Road Literary Canon',
      ru: 'Литературный канон Шёлкового пути',
      uz: 'Ipak yo‘li adabiy xazinasi',
    },
    subtitle: {
      en: 'Samarkand astronomy, Chagatai poetry & caravan memoirs',
      ru: 'Астрономия Самарканда, чагатайская поэзия и путевые хроники',
      uz: 'Samarqand astronomiyasi, chig‘atoy she’riyati va safarnomalar',
    },
    description: {
      en: 'Annotated clothbound editions illuminating the intellectual crossroads of Bukhara, Samarkand, and Tashkent from the Timurid Renaissance to modern Uzbek prose.',
      ru: 'Комментированные издания в тканевом переплёте, раскрывающие интеллектуальный перекрёсток Бухары, Самарканда и Ташкента от эпохи Темуридов до современной прозы.',
      uz: 'Temuriylar uyg‘onish davridan zamonaviy o‘zbek nasrigacha Buxoro, Samarqand va Toshkentning ilmiy-adabiy merosini yorituvchi izohli nashrlar.',
    },
    curator: {
      en: 'Dilnoza Karimova, Senior Heritage Editor',
      ru: 'Дилноза Каримова, редактор отдела наследия',
      uz: 'Dilnoza Karimova, meros bo‘limi bosh muharriri',
    },
    accentTone: '#2E4368',
    featuredImage: '/src/assets/images/cover_silk_road_chronicles_1796885542510.jpg',
  },
  {
    id: 'spatial-monographs',
    slug: 'spatial-monographs',
    number: '02',
    title: {
      en: 'Architecture & Spatial Form',
      ru: 'Архитектура и форма пространства',
      uz: 'Me’morchilik va makon shakli',
    },
    subtitle: {
      en: 'Brutalist concrete, courtyard acoustics & quiet interiors',
      ru: 'Брутализм, акустика внутренних дворов и тихие интерьеры',
      uz: 'Brutalizm, hovli akustikasi va sokin interyerlar',
    },
    description: {
      en: 'Large-format architectural monographs printed on matte uncoated stock, examining stone, shadow, Central Asian modernism, and tactile living spaces.',
      ru: 'Крупноформатные архитектурные монографии на матовой бумаге о камне, свете, модернизме Центральной Азии и тактильной среде обитания.',
      uz: 'Tosh, soya, Markaziy Osiyo modernizmi va taktil makonlarni tadqiq etuvchi yirik formatli me’moriy monografiyalar.',
    },
    curator: {
      en: 'Timur Alimov, Architecture Desk',
      ru: 'Тимур Алимов, куратор архитектурных изданий',
      uz: 'Timur Alimov, me’morchilik nashrlari kuratori',
    },
    accentTone: '#524F49',
    featuredImage: '/src/assets/images/cover_nocturne_architecture_1796885539023.jpg',
  },
  {
    id: 'nocturne-philosophy',
    slug: 'nocturne-philosophy',
    number: '03',
    title: {
      en: 'Nocturne Philosophy & Cosmos',
      ru: 'Ночная философия и космос',
      uz: 'Tungi falsafa va koinot',
    },
    subtitle: {
      en: 'Time, perception, mathematics & contemplative essays',
      ru: 'Время, восприятие, математика и созерцательная эссеистика',
      uz: 'Vaqt, idrok, matematika va falsafiy esselar',
    },
    description: {
      en: 'Essential inquiries into physics, consciousness, and ethics—volumes built for marginalia, second readings, and late-night conversation.',
      ru: 'Глубокие размышления о физике, сознании и этике — тома, созданные для заметок на полях и неспешного перечитывания.',
      uz: 'Fizika, ong va axloq haqidagi chuqur izlanishlar — hoshiyaga qayd yozish va qayta mutolaa uchun yaratilgan jildlar.',
    },
    curator: {
      en: 'Elena Morozova, Philosophy & Science',
      ru: 'Елена Морозова, редактор философии и науки',
      uz: 'Yelena Morozova, falsafa va fan bo‘limi',
    },
    accentTone: '#25262E',
    featuredImage: '/src/assets/images/cover_quantum_horizons_1796885537931.jpg',
  },
  {
    id: 'contemporary-letters',
    slug: 'contemporary-letters',
    number: '04',
    title: {
      en: 'Contemporary World Fiction',
      ru: 'Современная мировая проза',
      uz: 'Zamonaviy jahon nasri',
    },
    subtitle: {
      en: 'Translated novels, memory studies & quiet realism',
      ru: 'Переводные романы, хроники памяти и тихий реализм',
      uz: 'Tarjima romanlar, xotira qissalari va nozik realizm',
    },
    description: {
      en: 'Luminous novels and short fiction from Eurasian, Japanese, and European voices, chosen for prose precision and emotional resonance.',
      ru: 'Выдающиеся романы и малая проза авторов Евразии, Японии и Европы, отобранные за чистоту стиля и глубину интонации.',
      uz: 'Yevrosiyo, Yaponiya va Yevropa adiblarining uslub tiniqligi va hissiy teranligi bilan ajralib turuvchi asarlari.',
    },
    curator: {
      en: 'Sardorbek Rustamov, Fiction Editor',
      ru: 'Сардорбек Рустамов, редактор художественной прозы',
      uz: 'Sardorbek Rustamov, badiiy nasr muharriri',
    },
    accentTone: '#264236',
    featuredImage: '/src/assets/images/cover_winter_sonata_1796885539913.jpg',
  },
];

type RawCoreBook = Omit<Book, 'categoryId' | 'published' | 'price' | 'stock' | 'isbn'>;

const RAW_CORE_BOOKS: RawCoreBook[] = [
  {
    id: 'book-01',
    slug: 'chronicles-of-the-cobalt-road',
    title: {
      en: 'Chronicles of the Cobalt Road',
      ru: 'Хроники лазурного пути',
      uz: 'Lojuvard yo‘l solnomalari',
    },
    subtitle: {
      en: 'Cartography, Star Tables, and Letters from Samarkand (1390–1510)',
      ru: 'Картография, звёздные таблицы и письма Самарканда (1390–1510)',
      uz: 'Samarqand xaritalari, yulduz jadvallari va maktublari (1390–1510)',
    },
    author: {
      en: 'Prof. Rustam Xolmatov',
      ru: 'Проф. Рустам Холматов',
      uz: 'Prof. Rustam Xolmatov',
    },
    category: 'heritage',
    collectionIds: ['silk-road-canon'],
    editionLanguage: 'uz',
    availableLanguages: ['uz', 'ru', 'en'],
    publishedYear: 2025,
    pages: 464,
    publisher: {
      en: 'BookVerse Heritage Press, Tashkent',
      ru: 'BookVerse Heritage Press, Ташкент',
      uz: 'BookVerse Heritage Press, Toshkent',
    },
    dimensions: '165 × 240 mm',
    paperStock: {
      en: '120gsm Munken Print Cream, Smyth-sewn',
      ru: '120 г/м² Munken Print Cream, ниточное шитьё',
      uz: '120 g/m² Munken Print Cream, ip bilan tikilgan',
    },
    rating: 4.9,
    reviewCount: 42,
    featured: true,
    bestseller: true,
    coverImage: '/src/assets/images/cover_silk_road_chronicles_1796885542510.jpg',
    coverStyle: {
      bgFrom: '#1B3152',
      bgTo: '#0F1B30',
      foilColor: '#D6B676',
      motif: 'samarkand',
      imprint: 'BV · HERITAGE',
    },
    editions: [
      {
        format: 'hardcover',
        price: 44,
        isbn: '978-9943-8120-4-1',
        inStock: true,
        stockCount: 18,
        weightGrams: 820,
      },
      {
        format: 'collectors',
        price: 78,
        isbn: '978-9943-8120-5-8',
        inStock: true,
        stockCount: 5,
        weightGrams: 1120,
      },
      {
        format: 'paperback',
        price: 26,
        isbn: '978-9943-8120-3-4',
        inStock: true,
        stockCount: 31,
        weightGrams: 540,
      },
    ],
    synopsis: {
      en: 'Drawing on forty newly translated manuscripts from Tashkent, Herat, and Istanbul archives, Professor Rustam Xolmatov reconstructs the golden century of Central Asian mathematical astronomy and urban diplomacy. Richly annotated with fold-out star diagrams and pigment studies of Timurid cobalt glazes.',
      ru: 'Опираясь на сорок впервые переведённых рукописей из архивов Ташкента, Герата и Стамбула, профессор Рустам Холматов воссоздаёт золотой век центральноазиатской астрономии и дипломатии. Издание дополнено звёздными диаграммами и исследованием самаркандской лазури.',
      uz: 'Toshkent, Hirot va Istanbul arxivlaridan ilk bor tarjima qilingan qirqta qo‘lyozmaga tayanib, professor Rustam Xolmatov Markaziy Osiyo astronomiyasi va shaharsozlik diplomatiyasining oltin asrini qayta tiklaydi. Nashr yulduz xaritalari va lojuvard sirlar tadqiqi bilan boyitilgan.',
    },
    editorialNote: {
      en: 'Bound in deep lapis linen with a blind-and-gold stamped twelve-fold geometric rosette inspired by the Shah-i-Zinda portal. Essential for historians and lovers of fine bookmaking alike.',
      ru: 'Переплёт из глубокого синего льна с золотым тиснением двенадцатилучевой розетки по мотивам ансамбля Шахи-Зинда. Флагманское издание нашей коллекции наследия.',
      uz: 'Shohi Zinda naqshlaridan ilhomlangan o‘n ikki qirrali oltin yulduzli to‘q ko‘k zig‘ir muqova. Meros javonimizning eng muhim durdonasi.',
    },
    excerptChapterTitle: {
      en: 'Chapter I · The Meridian of Dust and Glass',
      ru: 'Глава I · Меридиан пыли и стекла',
      uz: 'I bob · Chang va shisha meridiani',
    },
    excerpt: {
      en: 'Before dawn broke over the Zarafshan valley, the brass quadrant cooled to the exact temperature of the marble trench beneath it. Ghiyath al-Din recorded not merely the altitude of the winter solstice, but the silence of the city waiting for the caravan bells—knowing that timekeeping and trade were cut from the same geometry.',
      ru: 'Ещё до рассвета над долиной Зарафшана латунный квадрант остывал до температуры мраморной траншеи. Гиясуддин записывал не только высоту зимнего солнцестояния, но и тишину города в ожидании караванных колоколов, зная, что счёт времени и торговля подчинены единой геометрии.',
      uz: 'Zarafshon vodiysi uzra tong otmasidan burun jez kvadrant ostidagi marmar ariq harorati bilan tenglashardi. G‘iyosiddin nafaqat qishki quyosh turishi balandligini, balki karvon qo‘ng‘iroqlarini kutayotgan shahar sukunatini ham qayd etar — vaqt hisobi va savdo bir xil handasadan tug‘ilishini bilar edi.',
    },
    reviews: [
      {
        id: 'rev-101',
        author: 'Aziza Nurmatova',
        location: 'Tashkent',
        date: '2026-09-14',
        rating: 5,
        title: {
          en: 'Museum-grade binding and luminous prose',
          ru: 'Музейное качество переплёта и живой язык',
          uz: 'Muzey darajasidagi muqova va ravon uslub',
        },
        comment: {
          en: 'Rarely does scholarly history read like literature. The linen cloth and cream deckle-feel paper make every evening with this book a ritual.',
          ru: 'Редко научная история читается как художественная проза. Льняной переплёт и плотная кремовая бумага превращают чтение в настоящий ритуал.',
          uz: 'Ilmiy tarixning badiiy asardek o‘qilishi kamdan-kam uchraydi. Zig‘ir muqova va qalin krem qog‘oz har bir mutolaa oqshomini bayramga aylantiradi.',
        },
        verified: true,
      },
      {
        id: 'rev-102',
        author: 'Marcus Lindholm',
        location: 'Stockholm',
        date: '2026-10-02',
        rating: 5,
        title: {
          en: 'Arrived intact in rigid archival packaging',
          ru: 'Безупречная доставка и потрясающие схемы',
          uz: 'Qadoqlash va ilmiy chizmalar a’lo darajada',
        },
        comment: {
          en: 'The star table reproductions alone justify the collector edition. Remarkable editorial care from Tashkent.',
          ru: 'Одни только репродукции звёздных таблиц стоят коллекционного издания. Восхитительная редакционная работа.',
          uz: 'Faqat yulduz jadvallarining o‘zi kolleksiya nashriga arziydi. Ajoyib tahririyat mehnati.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-02',
    slug: 'concrete-and-silence',
    title: {
      en: 'Concrete & Silence',
      ru: 'Бетон и тишина',
      uz: 'Beton va sukunat',
    },
    subtitle: {
      en: 'Sun, Shadow, and Modernist Architecture in Arid Cities',
      ru: 'Свет, тень и модернистская архитектура южных городов',
      uz: 'Quruq iqlim shaharlarida quyosh, soya va modernizm me’morchiligi',
    },
    author: {
      en: 'Elena Voronova & Kenji Sato',
      ru: 'Елена Воронова и Кэндзи Сато',
      uz: 'Yelena Voronova va Kenji Sato',
    },
    category: 'architecture',
    collectionIds: ['spatial-monographs'],
    editionLanguage: 'en',
    availableLanguages: ['en', 'ru'],
    publishedYear: 2025,
    pages: 312,
    publisher: {
      en: 'Atelier Nord / BookVerse Editions',
      ru: 'Atelier Nord / BookVerse Editions',
      uz: 'Atelier Nord / BookVerse Editions',
    },
    dimensions: '220 × 285 mm',
    paperStock: {
      en: '150gsm Arctic Volume Matte, tritone plates',
      ru: '150 г/м² Arctic Volume Matte, триплексная печать',
      uz: '150 g/m² Arctic Volume Matte, uch tonli bosma',
    },
    rating: 4.8,
    reviewCount: 29,
    featured: true,
    newRelease: true,
    coverImage: '/src/assets/images/cover_nocturne_architecture_1796885539023.jpg',
    coverStyle: {
      bgFrom: '#58544E',
      bgTo: '#2E2C29',
      foilColor: '#EAE4D7',
      motif: 'arch',
      imprint: 'ATELIER NORD',
    },
    editions: [
      {
        format: 'hardcover',
        price: 68,
        isbn: '978-3-907214-88-2',
        inStock: true,
        stockCount: 12,
        weightGrams: 1450,
      },
      {
        format: 'collectors',
        price: 110,
        isbn: '978-3-907214-89-9',
        inStock: true,
        stockCount: 3,
        weightGrams: 1780,
      },
    ],
    synopsis: {
      en: 'A landmark visual monograph pairing 140 large-format monochrome photographs with architectural drawings of solar-screened civic buildings from Tashkent, Chandigarh, and Naoshima. Explores how brutalist vaults and deep brise-soleil façades choreograph natural cooling and quiet refuge.',
      ru: 'Крупноформатная визуальная монография, объединяющая 140 чёрно-белых фотографий и архитектурных чертежей модернистских зданий Ташкента, Чандигарха и Наосимы. Исследование того, как бетонные своды и солнцезащитные решётки создают прохладу и тишину.',
      uz: 'Toshkent, Chandigarx va Naoshimadagi zamonaviy binolarning 140 ta monoxrom fotosurati va me’moriy chizmalarini jamlagan yirik monografiya. Beton gumbazlar va quyosh to‘suvchi panjaralar qanday qilib tabiiy salqinlik va sokinlik yaratishini ochib beradi.',
    },
    editorialNote: {
      en: 'Inset monochrome plate mounted onto raw ash-grey bookcloth. Printed in Ghent in tritone black ink for extraordinary tonal depth in concrete shadow.',
      ru: 'Вклеенная монохромная пластина на пепельно-сером переплётном полотне. Триплексная печать передаёт тончайшие градации света на бетоне.',
      uz: 'Kulrang mato muqovaga joylashtirilgan monoxrom plastina. Uch tonli bosma beton soyalarining eng nozik qatlamlarini saqlaydi.',
    },
    excerptChapterTitle: {
      en: 'Essay II · The Acoustic Weight of Shade',
      ru: 'Эссе II · Акустический вес тени',
      uz: 'II esse · Soyaning akustik og‘irligi',
    },
    excerpt: {
      en: 'When July heat climbs past forty degrees in Tashkent, shadow ceases to be an absence of light—it becomes a structural material. A pierced concrete screen turns harsh glare into a slow sundial moving across travertine steps.',
      ru: 'Когда июльская жара в Ташкенте переваливает за сорок градусов, тень перестаёт быть отсутствием света — она становится строительным материалом. Перфорированный бетонный экран превращает жёсткое солнце в медленные солнечные часы на ступенях травертина.',
      uz: 'Toshkentda iyul issig‘i qirq darajadan oshganda, soya yorug‘lik yo‘qligi emas, balki qurilish materialiga aylanadi. Naqshli beton panjara o‘tkir quyosh nurini travertin zinapoyalar bo‘ylab asta siljiydigan quyosh soatiga aylantiradi.',
    },
    reviews: [
      {
        id: 'rev-201',
        author: 'Bobur Iskandarov',
        location: 'Tashkent',
        date: '2026-08-29',
        rating: 5,
        title: {
          en: 'Finally a serious monograph on Tashkent modernism',
          ru: 'Наконец-то глубокая монография о ташкентском модернизме',
          uz: 'Toshkent modernizmi haqidagi eng yetuk monografiya',
        },
        comment: {
          en: 'The architectural section drawings are razor-sharp and the cloth cover looks sculptural on our studio table.',
          ru: 'Архитектурные разрезы отпечатаны с ювелирной чёткостью, а сама книга стала центром стола в нашей студии.',
          uz: 'Me’moriy kesim chizmalari nihoyatda aniq, matoli muqova esa studiyamiz stolining bezagiga aylandi.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-03',
    slug: 'geometry-of-the-unseen',
    title: {
      en: 'Geometry of the Unseen',
      ru: 'Геометрия невидимого',
      uz: 'Ko‘rinmas olam handasasi',
    },
    subtitle: {
      en: 'Seven Meditations on Time, Symmetry, and Human Attention',
      ru: 'Семь размышлений о времени, симметрии и человеческом внимании',
      uz: 'Vaqt, simmetriya va inson diqqati haqida yetti mulohaza',
    },
    author: {
      en: 'Dr. Viktor Shen',
      ru: 'Д-р Виктор Шэн',
      uz: 'Dr. Viktor Shen',
    },
    category: 'philosophy',
    collectionIds: ['nocturne-philosophy'],
    editionLanguage: 'ru',
    availableLanguages: ['ru', 'en', 'uz'],
    publishedYear: 2026,
    pages: 348,
    publisher: {
      en: 'Nocturne Press',
      ru: 'Издательство «Ноктюрн»',
      uz: 'Nocturne Press',
    },
    dimensions: '148 × 218 mm',
    paperStock: {
      en: '110gsm Ivory Archival Bookwove',
      ru: '110 г/м² слоновая кость, архивная бумага',
      uz: '110 g/m² fil suyagi rangli arxiv qog‘ozi',
    },
    rating: 4.9,
    reviewCount: 54,
    featured: true,
    bestseller: true,
    coverImage: '/src/assets/images/cover_quantum_horizons_1796885537931.jpg',
    coverStyle: {
      bgFrom: '#1C1D22',
      bgTo: '#0D0E12',
      foilColor: '#D4B06A',
      motif: 'astrolabe',
      imprint: 'NOCTURNE',
    },
    editions: [
      {
        format: 'hardcover',
        price: 38,
        isbn: '978-5-907612-19-0',
        inStock: true,
        stockCount: 24,
        weightGrams: 610,
      },
      {
        format: 'collectors',
        price: 64,
        isbn: '978-5-907612-20-6',
        inStock: true,
        stockCount: 7,
        weightGrams: 790,
      },
      {
        format: 'ebook',
        price: 16,
        isbn: '978-5-907612-21-3',
        inStock: true,
        stockCount: 999,
      },
    ],
    synopsis: {
      en: 'Physicist and essayist Viktor Shen traces the quiet line connecting medieval astrolabes, Emmy Noether’s symmetry theorems, and the crisis of fractured modern attention. Lucid, unhurried prose that rewards pencil annotations.',
      ru: 'Физик и эссеист Виктор Шэн прослеживает тонкую линию от средневековых астролябий и теорем симметрии Эмми Нётер до кризиса современного рассеянного внимания. Ясная, неспешная проза для глубокого чтения.',
      uz: 'Fizik va esseist Viktor Shen o‘rta asr usturloblari, Emmi Nyoterning simmetriya teoremalari va zamonaviy tarqoq diqqat inqirozi o‘rtasidagi nozik bog‘liqlikni tahlil qiladi.',
    },
    editorialNote: {
      en: 'Stitched in charcoal linen with gilded armillary diagrams stamped on front board and spine. Includes a sewn black silk ribbon marker.',
      ru: 'Тёмно-угольный льняной переплёт с золотым тиснением армиллярной сферы и шёлковым ляссе.',
      uz: 'Qora zig‘ir muqovada oltin sfera naqshi va ipak xatcho‘p bilan jihozlangan.',
    },
    excerptChapterTitle: {
      en: 'Meditation III · Invariance Under Stillness',
      ru: 'Размышление III · Инвариантность покоя',
      uz: 'III mulohaza · Sukunatdagi o‘zgarmaslik',
    },
    excerpt: {
      en: 'Whenever nature hides a symmetry, physics discovers a conservation law. Perhaps the human mind operates by a quieter corollary: what we refuse to fragment, we eventually understand.',
      ru: 'Всякий раз, когда природа скрывает симметрию, физика открывает закон сохранения. Возможно, человеческий ум подчиняется более тихому следствию: то, что мы не позволяем раздробить, мы в конце концов постигаем.',
      uz: 'Tabiat qayerda simmetriyani yashirsa, fizika u yerda saqlanish qonunini kashf etadi. Balki inson ongi ham shunga o‘xshash sokin qonunga bo‘ysunar: bo‘laklanishiga yo‘l qo‘ymagan narsamiznigina chinakam anglaymiz.',
    },
    reviews: [
      {
        id: 'rev-301',
        author: 'Natalia Savina',
        location: 'Almaty',
        date: '2026-10-18',
        rating: 5,
        title: {
          en: 'A book I will reread every winter',
          ru: 'Книга, к которой хочется возвращаться каждую зиму',
          uz: 'Har qish qayta o‘qishga arziydigan kitob',
        },
        comment: {
          en: 'Balances mathematical elegance with humane warmth. The Russian edition reads with extraordinary musicality.',
          ru: 'Редкий баланс математической строгости и человеческого тепла. Русское издание звучит удивительно музыкально.',
          uz: 'Matematik aniqlik va insoniy samimiyatning noyob uyg‘unligi.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-04',
    slug: 'the-cypress-garden-of-fergana',
    title: {
      en: 'The Cypress Garden of Fergana',
      ru: 'Кипарисовый сад Ферганы',
      uz: 'Farg‘onaning sarv bog‘i',
    },
    subtitle: {
      en: 'A Novel of Three Generations Across Changing Borders',
      ru: 'Роман о трёх поколениях на переломе эпох',
      uz: 'O‘zgaruvchan davrlar aro uch avlod qissasi',
    },
    author: {
      en: 'Kamola Abdullaeva',
      ru: 'Камола Абдуллаева',
      uz: 'Kamola Abdullayeva',
    },
    category: 'fiction',
    collectionIds: ['contemporary-letters', 'silk-road-canon'],
    editionLanguage: 'uz',
    availableLanguages: ['uz', 'ru', 'en'],
    publishedYear: 2026,
    pages: 392,
    publisher: {
      en: 'BookVerse Fiction',
      ru: 'BookVerse Fiction',
      uz: 'BookVerse Fiction',
    },
    dimensions: '142 × 214 mm',
    paperStock: {
      en: '100gsm Natural Bulk Cream',
      ru: '100 г/м² натуральная кремовая пухлая бумага',
      uz: '100 g/m² tabiiy krem kitob qog‘ozi',
    },
    rating: 4.8,
    reviewCount: 37,
    featured: true,
    newRelease: true,
    coverImage: '/src/assets/images/cover_winter_sonata_1796885539913.jpg',
    coverStyle: {
      bgFrom: '#1E3A2F',
      bgTo: '#10211A',
      foilColor: '#D6B87A',
      motif: 'cypress',
      imprint: 'BV · FICTION',
    },
    editions: [
      {
        format: 'hardcover',
        price: 32,
        isbn: '978-9943-8120-9-6',
        inStock: true,
        stockCount: 22,
        weightGrams: 580,
      },
      {
        format: 'paperback',
        price: 21,
        isbn: '978-9943-8121-0-2',
        inStock: true,
        stockCount: 40,
        weightGrams: 390,
      },
      {
        format: 'ebook',
        price: 13,
        isbn: '978-9943-8121-1-9',
        inStock: true,
        stockCount: 999,
      },
    ],
    synopsis: {
      en: 'Set around a walled silk-weaver’s courtyard in Margilan from 1954 to 2024, Kamola Abdullaeva’s luminous debut follows a botanist, a calligrapher, and their granddaughter as they preserve an orchard of rare cypresses and unspoken family letters.',
      ru: 'Действие дебютного романа Камолы Абдуллаевой разворачивается вокруг двора ткачей в Маргилане с 1954 по 2024 год. История ботаника, каллиграфа и их внучки, оберегающих кипарисовый сад и семейный архив писем.',
      uz: 'Kamola Abdullayevaning ushbu romani 1954-yildan 2024-yilgacha Marg‘ilondagi ipakchilar hovlisida kechadi. Botanik, xattot va ularning nabirasi noyob sarv bog‘i hamda oilaviy maktublarni qanday asrab qolgani haqidagi ta’sirli asar.',
    },
    editorialNote: {
      en: 'Winner of the Eurasian Debut Fiction Prize. Forest-green cloth cover debossed with a botanical cypress spray in satin gold.',
      ru: 'Лауреат премии за лучший дебютный роман Евразии. Издание в тёмно-изумрудной ткани с тонким ботаническим тиснением.',
      uz: 'Yevrosiyo debyut nasr mukofoti sovrindori. Zumrad yashil mato muqovada nozik oltin sarv novdasi tasvirlangan.',
    },
    excerptChapterTitle: {
      en: 'Part One · Mulberry Rain, 1954',
      ru: 'Часть первая · Тутовый дождь, 1954',
      uz: 'Birinchi qism · Tut yomg‘iri, 1954',
    },
    excerpt: {
      en: 'In Margilan, you could tell the year’s silk harvest before the cocoons were boiled simply by listening to the irrigation ditch at dusk. My grandfather kept his notebooks wrapped in unbleached calico so the ink would never remember dampness.',
      ru: 'В Маргилане урожай шёлка угадывали ещё до того, как закипали коконы — достаточно было прислушаться к арыку в сумерках. Дед заворачивал свои тетради в небелёную бязь, чтобы чернила не помнили сырости.',
      uz: 'Marg‘ilonda ipak hosilini pillalar qaynatilmasidan oldinroq — shomda ariq suvining shildirashiga quloq solib bilishardi. Bobom daftarlarini oqartirilmagan bo‘zga o‘rab saqlardi, toki siyoh namlikni eslab qolmasin.',
    },
    reviews: [
      {
        id: 'rev-401',
        author: 'Madina Sharipova',
        location: 'Samarkand',
        date: '2026-11-01',
        rating: 5,
        title: {
          en: 'Tender, sensory, unforgettable',
          ru: 'Нежная, осязаемая и незабываемая проза',
          uz: 'Nafis, jonli va unutilmas asar',
        },
        comment: {
          en: 'You can almost smell wet apricot bark and fresh paper while reading. Bought a second copy for my mother.',
          ru: 'При чтении будто чувствуешь запах влажной коры абрикоса и свежей бумаги. Купила второй экземпляр для мамы.',
          uz: 'O‘qiyotganda nam o‘rik po‘stlog‘i va yangi qog‘oz hidini sezgandek bo‘lasiz. Onam uchun ham ikkinchi nusxasini oldim.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-05',
    slug: 'letters-from-a-northern-observatory',
    title: {
      en: 'Letters from a Northern Observatory',
      ru: 'Письма из северной обсерватории',
      uz: 'Shimoliy rasadxonadan maktublar',
    },
    subtitle: {
      en: 'Field Notes on Deep-Sky Cartography & Solitude',
      ru: 'Полевые заметки о звёздной картографии и уединении',
      uz: 'Osmon xaritasi va yolg‘izlik haqida dala qaydlari',
    },
    author: {
      en: 'Henrik Solberg',
      ru: 'Хенрик Сольберг',
      uz: 'Henrik Solberg',
    },
    category: 'science',
    collectionIds: ['nocturne-philosophy'],
    editionLanguage: 'en',
    availableLanguages: ['en', 'ru'],
    publishedYear: 2024,
    pages: 286,
    publisher: {
      en: 'Fjord & Press, Oslo',
      ru: 'Fjord & Press, Осло',
      uz: 'Fjord & Press, Oslo',
    },
    dimensions: '150 × 225 mm',
    paperStock: {
      en: '115gsm Uncoated Nordic Natural',
      ru: '115 г/м² немелованная скандинавская бумага',
      uz: '115 g/m² tabiiy Skandinaviya qog‘ozi',
    },
    rating: 4.7,
    reviewCount: 19,
    featured: true,
    coverStyle: {
      bgFrom: '#162336',
      bgTo: '#0A1019',
      foilColor: '#C9D4E8',
      motif: 'compass',
      imprint: 'FJORD & PRESS',
    },
    editions: [
      {
        format: 'hardcover',
        price: 36,
        isbn: '978-82-93814-22-1',
        inStock: true,
        stockCount: 14,
        weightGrams: 560,
      },
      {
        format: 'paperback',
        price: 22,
        isbn: '978-82-93814-23-8',
        inStock: true,
        stockCount: 28,
        weightGrams: 370,
      },
    ],
    synopsis: {
      en: 'Written across four polar winters inside an optical observatory above the Arctic Circle, astronomer Henrik Solberg reflects on light pollution, planetary patience, and the strange intimacy of photographing galaxies billions of years gone.',
      ru: 'Написанная за четыре полярные зимы в оптической обсерватории за Полярным кругом, книга астронома Хенрика Сольберга рассказывает о световом загрязнении, терпении наблюдателя и созерцании далёких галактик.',
      uz: 'Qutb doirasidan yuqoridagi optik rasadxonada to‘rt qish davomida yozilgan ushbu kitobda astronom Henrik Solberg yorug‘lik ifloslanishi va olis galaktikalarni kuzatish sabri haqida hikoya qiladi.',
    },
    editorialNote: {
      en: 'Midnight slate cloth with silver-foil compass coordinates. Features sixteen starfield plate inserts.',
      ru: 'Переплёт цвета ночного сланца с серебряным тиснением координат. Содержит 16 вклеек звёздного неба.',
      uz: 'Tungi shifer rangli muqova va kumush naqshli kompas belgilari. 16 ta yulduzli osmon ilovasini o‘z ichiga oladi.',
    },
    excerptChapterTitle: {
      en: 'Entry 19 · Exposure Time',
      ru: 'Запись 19 · Время выдержки',
      uz: '19-qayd · Ekspozitsiya vaqti',
    },
    excerpt: {
      en: 'Nothing in modern life asks you to wait six hours in silence for a single frame of faint photons. The telescope teaches humility before it ever teaches astrophysics.',
      ru: 'Ничто в современной жизни не просит ждать шесть часов в тишине ради одного кадра слабых фотонов. Телескоп учит смирению задолго до того, как учит астрофизике.',
      uz: 'Zamonaviy hayotda hech narsa bitta xira foton tasviri uchun olti soat sukutda kutishni talab qilmaydi. Teleskop astrofizikadan ham avval kamtarlikni o‘rgatadi.',
    },
    reviews: [
      {
        id: 'rev-501',
        author: 'Dmitry Volkov',
        location: 'Moscow',
        date: '2026-07-19',
        rating: 5,
        title: {
          en: 'Quietly hypnotic science writing',
          ru: 'Завораживающая научная проза',
          uz: 'Sokin va maftunkor ilmiy nasr',
        },
        comment: {
          en: 'Reads like a blend of Carl Sagan and Nordic nature journaling.',
          ru: 'Читается как союз Карла Сагана и скандинавских дневников о природе.',
          uz: 'Karl Sagan va shimoliy tabiat kundaliklarining ajoyib uyg‘unligi.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-06',
    slug: 'bygone-days-annotated-edition',
    title: {
      en: 'Bygone Days (O‘tkan Kunlar)',
      ru: 'Минувшие дни',
      uz: 'O‘tkan kunlar (Izohli nashr)',
    },
    subtitle: {
      en: 'Centenary Annotated Clothbound Edition',
      ru: 'Юбилейное комментированное издание',
      uz: 'Yuz yillik akademik izohli nashr',
    },
    author: {
      en: 'Abdulla Qodiriy',
      ru: 'Абдулла Кадыри',
      uz: 'Abdulla Qodiriy',
    },
    category: 'classics',
    collectionIds: ['silk-road-canon'],
    editionLanguage: 'uz',
    availableLanguages: ['uz', 'ru', 'en'],
    publishedYear: 2025,
    pages: 480,
    publisher: {
      en: 'BookVerse Classics, Tashkent',
      ru: 'BookVerse Classics, Ташкент',
      uz: 'BookVerse Classics, Toshkent',
    },
    dimensions: '155 × 232 mm',
    paperStock: {
      en: '115gsm Acid-Free Cotton Blend',
      ru: '115 г/м² бескислотная бумага с хлопком',
      uz: '115 g/m² paxta tolali kislotasiz qog‘oz',
    },
    rating: 5.0,
    reviewCount: 68,
    featured: true,
    bestseller: true,
    coverStyle: {
      bgFrom: '#4A1F24',
      bgTo: '#240E11',
      foilColor: '#DFBF7E',
      motif: 'seal',
      imprint: 'BV · CLASSICS',
    },
    editions: [
      {
        format: 'hardcover',
        price: 39,
        isbn: '978-9943-8120-0-3',
        inStock: true,
        stockCount: 34,
        weightGrams: 740,
      },
      {
        format: 'collectors',
        price: 72,
        isbn: '978-9943-8120-1-0',
        inStock: true,
        stockCount: 6,
        weightGrams: 980,
      },
      {
        format: 'paperback',
        price: 24,
        isbn: '978-9943-8120-2-7',
        inStock: true,
        stockCount: 45,
        weightGrams: 490,
      },
    ],
    synopsis: {
      en: 'The foundational masterpiece of modern Uzbek literature presented in a restored centenary text with historical glossary, period maps of nineteenth-century Tashkent and Margilan, and critical preface.',
      ru: 'Фундаментальный шедевр узбекской литературы в выверенном юбилейном издании с историческим словарём, картами Ташкента и Маргилана XIX века и вступительной статьёй.',
      uz: 'O‘zbek romanchiligining asoschisi Abdulla Qodiriyning shoh asari tiklangan matn, tarixiy lug‘at, XIX asr Toshkent va Marg‘ilon xaritalari hamda adabiy muqaddima bilan.',
    },
    editorialNote: {
      en: 'Burgundy pomegranate cloth with gold calligraphic seal and ribbon bookmark. Our most gifted heirloom edition.',
      ru: 'Гранатово-бордовый переплёт с золотой каллиграфической печатью и шёлковой закладкой.',
      uz: 'Anor rangli mato muqova, oltin xattotlik muhri va ipak xatcho‘p. Eng ko‘p sovg‘a qilinadigan meros nashrimiz.',
    },
    excerptChapterTitle: {
      en: 'Prologue · A Word to the Reader',
      ru: 'Предисловие · Слово к читателю',
      uz: 'Yozuvchidan · O‘quvchiga so‘z',
    },
    excerpt: {
      en: 'Because we have entered a new epoch, we must look back honestly upon the days that shaped our fathers—not to linger in sorrow, but to read the lesson inscribed in every threshold and courtyard.',
      ru: 'Вступая в новую эпоху, мы обязаны честно оглянуться на минувшие дни — не ради печали, а чтобы прочесть урок, начертанный в судьбе наших предков.',
      uz: 'Modomiki, biz yangi davrga oyoq qo‘ydik, bas, biz har bir yo‘sunda ham shu yangi davrning yangiliklari ketidan ergashamiz va shunga o‘xshash dostonchiliq, ro‘monchiliq va hikoyachiliqlarda ham yangarishg‘a, xalqimizni shu zamonning «Tohir-Zuhra»lari, «Chor darvesh»lari bilan tanishtirishga o‘zimizda majburiyat his etamiz.',
    },
    reviews: [
      {
        id: 'rev-601',
        author: 'Jasur Toshmatov',
        location: 'Tashkent',
        date: '2026-10-25',
        rating: 5,
        title: {
          en: 'The definitive home-library edition',
          ru: 'Эталонное издание для домашней библиотеки',
          uz: 'Uy kutubxonasi uchun mukammal nashr',
        },
        comment: {
          en: 'The footnotes clarify nineteenth-century idioms without interrupting the emotional sweep of Otabek and Kumush’s story.',
          ru: 'Сноски бережно поясняют исторические выражения, не нарушая дыхания романа.',
          uz: 'Izohlar XIX asr iboralarini asar ruhini buzmagan holda aniq tushuntirib beradi.',
        },
        verified: true,
      },
    ],
  },
  {
    id: 'book-07',
    slug: 'poetics-of-courtyard-light',
    title: {
      en: 'Poetics of Courtyard Light',
      ru: 'Поэтика света внутреннего двора',
      uz: 'Hovli nuri poetikasi',
    },
    subtitle: {
      en: 'Timber, Brick, and Acoustic Intimacy in Domestic Space',
      ru: 'Дерево, кирпич и акустика жилого пространства',
      uz: 'Yog‘och, g‘isht va uy makonining akustik nafosati',
    },
    author: {
      en: 'Nargiza Sodiqova',
      ru: 'Наргиза Содикова',
      uz: 'Nargiza Sodiqova',
    },
    category: 'architecture',
    collectionIds: ['spatial-monographs', 'silk-road-canon'],
    editionLanguage: 'ru',
    availableLanguages: ['ru', 'uz', 'en'],
    publishedYear: 2025,
    pages: 256,
    publisher: {
      en: 'Form & Brick Press',
      ru: 'Издательство «Форма и кирпич»',
      uz: 'Form & Brick Press',
    },
    dimensions: '205 × 265 mm',
    paperStock: {
      en: '140gsm Warm Uncoated Offset',
      ru: '140 г/м² тёплый немелованный офсет',
      uz: '140 g/m² iliq mat ofset qog‘oz',
    },
    rating: 4.8,
    reviewCount: 23,
    featured: false,
    coverStyle: {
      bgFrom: '#4A392C',
      bgTo: '#241B15',
      foilColor: '#E2C99F',
      motif: 'lattice',
      imprint: 'FORM & BRICK',
    },
    editions: [
      {
        format: 'hardcover',
        price: 56,
        isbn: '978-9943-7781-2-4',
        inStock: true,
        stockCount: 11,
        weightGrams: 1180,
      },
      {
        format: 'paperback',
        price: 34,
        isbn: '978-9943-7781-3-1',
        inStock: true,
        stockCount: 19,
        weightGrams: 790,
      },
    ],
    synopsis: {
      en: 'Architect Nargiza Sodiqova documents thirty-two historic and contemporary courtyard homes across Bukhara, Khiva, and Kyoto, revealing shared principles of carved timber screens, rainwater pools, and seasonal shade.',
      ru: 'Архитектор Наргиза Содикова исследует тридцать два исторических и современных дома с внутренними дворами в Бухаре, Хиве и Киото, раскрывая общие принципы резного дерева, водоёмов и сезонной тени.',
      uz: 'Me’mor Nargiza Sodiqova Buxoro, Xiva va Kiotodagi o‘ttiz ikki tarixiy va zamonaviy hovli uylarini o‘rganib, o‘ymakor panjara, hovuz va fasliy soya uyg‘unligini ko‘rsatib beradi.',
    },
    editorialNote: {
      en: 'Bound in raw walnut-brown canvas with a geometric panjara screen debossed across the cover.',
      ru: 'Переплёт цвета тёмного ореха с рельефным узором решётки панджара.',
      uz: 'To‘q yong‘oq rangli kanvas muqovada geometrik panjara naqshi tushirilgan.',
    },
    excerptChapterTitle: {
      en: 'Chapter II · Thresholds of Cool Air',
      ru: 'Глава II · Пороги прохлады',
      uz: 'II bob · Salqinlik ostonasi',
    },
    excerpt: {
      en: 'A courtyard is never merely an empty rectangle; it is the unroofed room around which every seasonal habit of the household turns.',
      ru: 'Внутренний двор никогда не был пустым прямоугольником — это комната без крыши, вокруг которой выстраивается весь сезонный ритм дома.',
      uz: 'Hovli hech qachon bo‘sh to‘rtburchak emas; u xonadonning barcha fasliy odatlari atrofida aylanadigan osmonli xonadir.',
    },
    reviews: [],
  },
  {
    id: 'book-08',
    slug: 'the-glass-cartographer',
    title: {
      en: 'The Glass Cartographer',
      ru: 'Стеклянный картограф',
      uz: 'Shisha xaritashunos',
    },
    subtitle: {
      en: 'Stories of Vanishing Islands and Paper Borders',
      ru: 'Рассказы об исчезающих островах и бумажных границах',
      uz: 'Yo‘qolib borayotgan orollar va qog‘oz chegaralar haqida hikoyalar',
    },
    author: {
      en: 'Tomasz Kowalski',
      ru: 'Томаш Ковальский',
      uz: 'Tomash Kovalski',
    },
    category: 'fiction',
    collectionIds: ['contemporary-letters'],
    editionLanguage: 'en',
    availableLanguages: ['en', 'ru'],
    publishedYear: 2025,
    pages: 274,
    publisher: {
      en: 'Meridian Literary House',
      ru: 'Meridian Literary House',
      uz: 'Meridian Literary House',
    },
    dimensions: '138 × 210 mm',
    paperStock: {
      en: '100gsm Cream Book Paper',
      ru: '100 г/м² кремовая книжная бумага',
      uz: '100 g/m² krem kitob qog‘ozi',
    },
    rating: 4.6,
    reviewCount: 16,
    featured: false,
    coverStyle: {
      bgFrom: '#23343A',
      bgTo: '#111B1F',
      foilColor: '#C5D8DA',
      motif: 'prism',
      imprint: 'MERIDIAN',
    },
    editions: [
      {
        format: 'hardcover',
        price: 30,
        isbn: '978-1-954812-40-5',
        inStock: true,
        stockCount: 16,
        weightGrams: 460,
      },
      {
        format: 'paperback',
        price: 19,
        isbn: '978-1-954812-41-2',
        inStock: true,
        stockCount: 29,
        weightGrams: 310,
      },
      {
        format: 'ebook',
        price: 12,
        isbn: '978-1-954812-42-9',
        inStock: true,
        stockCount: 999,
      },
    ],
    synopsis: {
      en: 'Nine interlocking stories moving from a Baltic mapmaking workshop to a dried-sea harbor in Karakalpakstan, examining how people draw imaginary boundaries to hold on to vanishing landscapes.',
      ru: 'Девять связанных между собой рассказов — от балтийской картографической мастерской до порта высохшего моря в Каракалпакстане — о том, как люди чертят границы, чтобы удержать ускользающий мир.',
      uz: 'Boltiq xaritashunoslik ustaxonasidan Qoraqalpog‘istondagi qurigan dengiz bandargohigacha bo‘lgan to‘qqizta o‘zaro bog‘liq hikoya.',
    },
    editorialNote: {
      en: 'Shortlisted for the Central European Short Fiction Award. Crisp slate-teal cover with geometric prism embossing.',
      ru: 'Финалист Центральноевропейской премии малой прозы. Переплёт оттенка морского сланца с тонким геометрическим тиснением.',
      uz: 'Markaziy Yevropa qisqa nasr mukofoti finalchisi.',
    },
    excerptChapterTitle: {
      en: 'Story I · Errata for the Southern Coast',
      ru: 'Рассказ I · Поправки к южному берегу',
      uz: 'I hikoya · Janubiy sohilga tuzatishlar',
    },
    excerpt: {
      en: 'Every atlas is already a memoir by the time the ink dries. My uncle insisted on printing coastlines in graphite rather than blue, because water is the least loyal of all elements.',
      ru: 'Любой атлас становится мемуаром в ту минуту, когда высыхает краска. Дядя настаивал, чтобы береговые линии печатали графитом, а не синим — вода менее всего верна обещаниям.',
      uz: 'Har qanday atlas siyohi qurishi bilan xotiranomaga aylanadi. Amakim qirg‘oq chiziqlarini ko‘k emas, grafit rangida bosishni talab qilardi — suv barcha unsurlar ichida eng beqaroridir.',
    },
    reviews: [],
  },
  {
    id: 'book-09',
    slug: 'on-slow-craft-and-attention',
    title: {
      en: 'On Slow Craft & Attention',
      ru: 'О медленном ремесле и внимании',
      uz: 'Sokin hunar va diqqat haqida',
    },
    subtitle: {
      en: 'Twelve Conversations with Master Bookbinders, Ceramicists, and Watchmakers',
      ru: 'Двенадцать бесед с переплётчиками, керамистами и часовыми мастерами',
      uz: 'Muqovasozlar, kulollar va soatsozlar bilan o‘n ikki suhbat',
    },
    author: {
      en: 'Mikhail Orlov',
      ru: 'Михаил Орлов',
      uz: 'Mixail Orlov',
    },
    category: 'philosophy',
    collectionIds: ['nocturne-philosophy', 'spatial-monographs'],
    editionLanguage: 'ru',
    availableLanguages: ['ru', 'en'],
    publishedYear: 2024,
    pages: 304,
    publisher: {
      en: 'Nocturne Press',
      ru: 'Издательство «Ноктюрн»',
      uz: 'Nocturne Press',
    },
    dimensions: '145 × 215 mm',
    paperStock: {
      en: '115gsm Natural Tactile Wove',
      ru: '115 г/м² тактильная немелованная бумага',
      uz: '115 g/m² taktil tabiiy qog‘oz',
    },
    rating: 4.9,
    reviewCount: 31,
    featured: false,
    coverStyle: {
      bgFrom: '#2C2824',
      bgTo: '#161412',
      foilColor: '#CFA968',
      motif: 'seal',
      imprint: 'NOCTURNE',
    },
    editions: [
      {
        format: 'hardcover',
        price: 35,
        isbn: '978-5-907612-08-4',
        inStock: true,
        stockCount: 15,
        weightGrams: 590,
      },
      {
        format: 'paperback',
        price: 22,
        isbn: '978-5-907612-09-1',
        inStock: true,
        stockCount: 25,
        weightGrams: 390,
      },
    ],
    synopsis: {
      en: 'An intimate portrait of twelve workshops from Rishtan to Geneva where precision cannot be hurried. Explores what manual mastery teaches software designers, writers, and leaders working in an accelerated age.',
      ru: 'Тонкий портрет двенадцати мастерских — от Риштана до Женевы — где точность не терпит спешки. О том, чему ручное мастерство учит современных дизайнеров, писателей и инженеров.',
      uz: 'Rishtondan Jenevagacha bo‘lgan o‘n ikki ustaxona haqida samimiy suhbatlar: qo‘l mehnati aniqligi tezkor davr dizaynerlari va yozuvchilariga nimalarni o‘rgatadi.',
    },
    editorialNote: {
      en: 'Set in classic serif proportions with generous outer margins designed for handwritten reflections.',
      ru: 'Классическая вёрстка с широкими внешними полями для читательских заметок.',
      uz: 'Qaydlar yozish uchun keng hoshiyali klassik sahifalash.',
    },
    excerptChapterTitle: {
      en: 'Conversation IV · The Rishtan Kiln',
      ru: 'Беседа IV · Печь Риштана',
      uz: 'IV suhbat · Rishton xumdoni',
    },
    excerpt: {
      en: 'When the glaze settles over raw clay, you cannot negotiate with the fire. Either you prepared the earth honestly two weeks ago, or the kiln reveals your impatience.',
      ru: 'Когда глазурь ложится на сырую глину, с огнём невозможно договориться. Либо ты честно подготовил землю две недели назад, либо печь раскроет твою спешку.',
      uz: 'Sir xom loyga tushganda olov bilan savdolashib bo‘lmaydi: yo ikki hafta avval tuproqni halol tayyorlagansiz, yo xumdon shoshqaloqligingizni fosh qiladi.',
    },
    reviews: [],
  },
  {
    id: 'book-10',
    slug: 'algorithm-and-astrolabe',
    title: {
      en: 'Algorithm & Astrolabe',
      ru: 'Алгоритм и астролябия',
      uz: 'Algoritm va usturlob',
    },
    subtitle: {
      en: 'From Al-Khwarizmi’s Compendious Book to Modern Computation',
      ru: 'От трактата Аль-Хорезми до современных вычислений',
      uz: 'Al-Xorazmiy risolasidan zamonaviy hisoblash fanigacha',
    },
    author: {
      en: 'Dr. Azizbek Mirzayev',
      ru: 'Д-р Азизбек Мирзаев',
      uz: 'Dr. Azizbek Mirzayev',
    },
    category: 'science',
    collectionIds: ['silk-road-canon', 'nocturne-philosophy'],
    editionLanguage: 'en',
    availableLanguages: ['en', 'uz', 'ru'],
    publishedYear: 2026,
    pages: 416,
    publisher: {
      en: 'BookVerse Science & History',
      ru: 'BookVerse Science & History',
      uz: 'BookVerse Science & History',
    },
    dimensions: '160 × 236 mm',
    paperStock: {
      en: '115gsm Archival Matte Cream',
      ru: '115 г/м² архивная матовая бумага',
      uz: '115 g/m² arxiv mat qog‘oz',
    },
    rating: 4.9,
    reviewCount: 47,
    featured: false,
    newRelease: true,
    coverStyle: {
      bgFrom: '#1C2938',
      bgTo: '#0D141C',
      foilColor: '#D4B26E',
      motif: 'astrolabe',
      imprint: 'BV · SCIENCE',
    },
    editions: [
      {
        format: 'hardcover',
        price: 42,
        isbn: '978-9943-8122-4-9',
        inStock: true,
        stockCount: 20,
        weightGrams: 720,
      },
      {
        format: 'paperback',
        price: 25,
        isbn: '978-9943-8122-5-6',
        inStock: true,
        stockCount: 36,
        weightGrams: 480,
      },
      {
        format: 'ebook',
        price: 15,
        isbn: '978-9943-8122-6-3',
        inStock: true,
        stockCount: 999,
      },
    ],
    synopsis: {
      en: 'A sweeping intellectual history connecting ninth-century Khwarazm and Baghdad’s House of Wisdom with Turing machines, symbolic logic, and contemporary machine reasoning. Written for both engineers and curious humanists.',
      ru: 'Масштабная интеллектуальная история, соединяющая Хорезм IX века и багдадский Дом мудрости с машинами Тьюринга, символической логикой и современными вычислениями.',
      uz: 'IX asr Xorazmi va Bag‘doddagi Bayt ul-Hikmadan Tyuring mashinalari, ramziy mantiq va zamonaviy hisoblash fanigacha bo‘lgan keng qamrovli ilmiy tarix.',
    },
    editorialNote: {
      en: 'Includes bilingual visual diagrams comparing ninth-century geometric proofs with modern algorithmic structures.',
      ru: 'Включает наглядные схемы, сопоставляющие геометрические доказательства IX века с современными алгоритмами.',
      uz: 'IX asr geometrik isbotlarini zamonaviy algoritmik tuzilmalar bilan qiyoslovchi chizmalarni o‘z ichiga oladi.',
    },
    excerptChapterTitle: {
      en: 'Chapter I · Balancing and Restoration',
      ru: 'Глава I · Восполнение и противопоставление',
      uz: 'I bob · Al-jabr va al-muqobala',
    },
    excerpt: {
      en: 'Before algebra became a syntax of letters, it was a verb—al-jabr, the act of restoring a broken equilibrium. Every computation remains an exercise in bringing scattered parts back into proportion.',
      ru: 'До того как алгебра стала языком букв, она была действием — аль-джабр, искусством восстанавливать нарушенное равновесие.',
      uz: 'Algebra harflar tiliga aylanishidan oldin harakat edi — al-jabr, ya’ni buzilgan muvozanatni tiklash san’ati.',
    },
    reviews: [],
  },
  {
    id: 'book-11',
    slug: 'the-winter-correspondence',
    title: {
      en: 'The Winter Correspondence',
      ru: 'Зимняя переписка',
      uz: 'Qishki yozishmalar',
    },
    subtitle: {
      en: 'Selected Letters Between Two Translators (1978–1994)',
      ru: 'Избранные письма двух переводчиков (1978–1994)',
      uz: 'Ikki tarjimonning tanlangan maktublari (1978–1994)',
    },
    author: {
      en: 'Irina Belova & Oskar Weiss',
      ru: 'Ирина Белова и Оскар Вайсс',
      uz: 'Irina Belova va Oskar Vayss',
    },
    category: 'classics',
    collectionIds: ['contemporary-letters'],
    editionLanguage: 'ru',
    availableLanguages: ['ru', 'en'],
    publishedYear: 2024,
    pages: 336,
    publisher: {
      en: 'Silver Leaf Editions',
      ru: 'Издательство «Серебряный лист»',
      uz: 'Silver Leaf Editions',
    },
    dimensions: '136 × 208 mm',
    paperStock: {
      en: '105gsm Laid Ivory Paper',
      ru: '105 г/м² верже цвета слоновой кости',
      uz: '105 g/m² fil suyagi rangli verje qog‘oz',
    },
    rating: 4.8,
    reviewCount: 21,
    featured: false,
    coverStyle: {
      bgFrom: '#2F2C38',
      bgTo: '#16141C',
      foilColor: '#D9CFC1',
      motif: 'cypress',
      imprint: 'SILVER LEAF',
    },
    editions: [
      {
        format: 'hardcover',
        price: 34,
        isbn: '978-5-907411-55-2',
        inStock: true,
        stockCount: 9,
        weightGrams: 510,
      },
      {
        format: 'paperback',
        price: 21,
        isbn: '978-5-907411-56-9',
        inStock: false,
        stockCount: 0,
        weightGrams: 340,
      },
    ],
    synopsis: {
      en: 'Sixteen years of letters exchanged between Vienna and Tashkent debating poetry translation, exile, music, and how a single untranslatable word can preserve an entire childhood.',
      ru: 'Шестнадцать лет переписки между Веной и Ташкентом о переводе поэзии, музыке, памяти и о том, как одно непереводимое слово хранит целое детство.',
      uz: 'Vena va Toshkent o‘rtasida o‘n olti yil davom etgan, she’r tarjimasi, musiqa va xotira haqidagi ta’sirli maktublar to‘plami.',
    },
    editorialNote: {
      en: 'Printed on subtly ribbed laid paper evoking vintage airmail stationery.',
      ru: 'Отпечатано на тонкой бумаге верже, напоминающей классическую почтовую бумагу.',
      uz: 'Klassik maktub qog‘ozini eslatuvchi nozik verje qog‘ozida bosilgan.',
    },
    excerptChapterTitle: {
      en: 'Letter 14 · Tashkent, December 1982',
      ru: 'Письмо 14 · Ташкент, декабрь 1982',
      uz: '14-maktub · Toshkent, 1982-yil dekabr',
    },
    excerpt: {
      en: 'Do not strive to make the translation sound effortless if the original trembled. Loyalty to syntax is sometimes less faithful than loyalty to hesitation.',
      ru: 'Не стремитесь сделать перевод безупречно гладким, если в оригинале дрожал голос. Верность паузе порой важнее верности словарю.',
      uz: 'Asl nusxada ovoz titragan bo‘lsa, tarjimani silliq qilishga shoshilmang. Ba’zan sukunatga sadoqat lug‘atga sadoqatdan muhimroqdir.',
    },
    reviews: [],
  },
  {
    id: 'book-12',
    slug: 'atlas-of-silent-libraries',
    title: {
      en: 'Atlas of Silent Libraries',
      ru: 'Атлас тихих библиотек',
      uz: 'Sokin kutubxonalar atlasi',
    },
    subtitle: {
      en: 'Forty Architectural Sanctuaries of Reading Around the World',
      ru: 'Сорок архитектурных святилищ чтения по всему миру',
      uz: 'Dunyodagi qirqta noyob mutolaa maskani',
    },
    author: {
      en: 'Claire Beaumont',
      ru: 'Клер Бомон',
      uz: 'Kler Bomon',
    },
    category: 'architecture',
    collectionIds: ['spatial-monographs'],
    editionLanguage: 'en',
    availableLanguages: ['en', 'ru', 'uz'],
    publishedYear: 2026,
    pages: 360,
    publisher: {
      en: 'Atelier Nord / BookVerse Editions',
      ru: 'Atelier Nord / BookVerse Editions',
      uz: 'Atelier Nord / BookVerse Editions',
    },
    dimensions: '230 × 295 mm',
    paperStock: {
      en: '160gsm GardaPat Kiara Archival',
      ru: '160 г/м² GardaPat Kiara архивная бумага',
      uz: '160 g/m² GardaPat Kiara arxiv qog‘ozi',
    },
    rating: 4.9,
    reviewCount: 38,
    featured: false,
    bestseller: true,
    coverStyle: {
      bgFrom: '#2B241E',
      bgTo: '#14100D',
      foilColor: '#D6B676',
      motif: 'arch',
      imprint: 'ATELIER NORD',
    },
    editions: [
      {
        format: 'hardcover',
        price: 74,
        isbn: '978-3-907214-95-0',
        inStock: true,
        stockCount: 8,
        weightGrams: 1620,
      },
      {
        format: 'collectors',
        price: 125,
        isbn: '978-3-907214-96-7',
        inStock: true,
        stockCount: 2,
        weightGrams: 1950,
      },
    ],
    synopsis: {
      en: 'From wooden reading domes in Zurich and Kyoto to historic manuscript halls in Bukhara and Alexandria, Claire Beaumont documents forty spaces built expressly to honor human stillness and collective memory.',
      ru: 'От деревянных читальных куполов Цюриха и Киото до исторических рукописных залов Бухары и Александрии — сорок пространств, созданных во имя тишины и человеческой памяти.',
      uz: 'Syurix va Kiotoning yog‘och gumbazli zallaridan Buxoro va Iskandariyaning qo‘lyozma xazinalarigacha — inson sukunati va xotirasiga bag‘ishlangan qirq maskan.',
    },
    editorialNote: {
      en: 'Oversized coffee-table monograph housed in dark bronze cloth with gilded floor-plan endpapers.',
      ru: 'Крупноформатная монография в тёмно-бронзовой ткани с позолоченными форзацами.',
      uz: 'To‘q bronza mato muqovali va oltin chizmali forzasga ega yirik monografiya.',
    },
    excerptChapterTitle: {
      en: 'Preface · Architecture for Unhurried Thought',
      ru: 'Предисловие · Архитектура неспешной мысли',
      uz: 'Muqaddima · Shoshilmas tafakkur me’morchiligi',
    },
    excerpt: {
      en: 'Walk into a great library and your shoulders drop before you consciously notice the ceiling height. Good rooms calibrate the speed of our thinking.',
      ru: 'Войдите в настоящую библиотеку — и плечи опустятся раньше, чем вы осознаете высоту потолка. Подлинная архитектура настраивает ритм нашей мысли.',
      uz: 'Ulug‘ kutubxonaga kirganingizda, shift balandligini sezishdan avvalroq yelkangiz bo‘shashadi. Yaxshi makon fikrlashimiz maromini sozlaydi.',
    },
    reviews: [],
  },
];

const CORE_BOOKS: Book[] = RAW_CORE_BOOKS.map((book) => {
  const primaryEdition = book.editions.find((e) => e.inStock) ?? book.editions[0];
  return {
    ...book,
    categoryId: `cat-${book.category}`,
    published: true,
    price: primaryEdition.price,
    stock: primaryEdition.stockCount,
    isbn: primaryEdition.isbn,
  };
});

export const BOOKS: Book[] = [...CORE_BOOKS, ...EXTRA_SEED_BOOKS];

export interface ReaderTestimonial {
  id: string;
  name: string;
  role: LocalizedText;
  city: LocalizedText;
  quote: LocalizedText;
}

export const TESTIMONIALS: ReaderTestimonial[] = [
  {
    id: 'test-1',
    name: 'Malika Rakhimova',
    role: {
      en: 'Principal Architect, Studio Qora',
      ru: 'Ведущий архитектор, Studio Qora',
      uz: 'Bosh me’mor, Studio Qora',
    },
    city: {
      en: 'Tashkent',
      ru: 'Ташкент',
      uz: 'Toshkent',
    },
    quote: {
      en: 'We furnished our entire studio reference shelf through BookVerse. Every monograph arrived with intact corners and curatorial notes that introduced us to presses we had never encountered.',
      ru: 'Мы собрали всю библиотеку нашей архитектурной студии в BookVerse. Каждая монография пришла в безупречном состоянии, а редакционные подборки открыли нам редкие европейские издательства.',
      uz: 'Studiyamiz kutubxonasini to‘liq BookVerse orqali jamladik. Har bir monografiya burchaklari shikastlanmay yetib keldi, kuratorlar tavsiyalari esa bizga yangi nashriyotlarni ochib berdi.',
    },
  },
  {
    id: 'test-2',
    name: 'Andrey Sokolov',
    role: {
      en: 'Literary Translator & Essayist',
      ru: 'Литературный переводчик и эссеист',
      uz: 'Adabiy tarjimon va esseist',
    },
    city: {
      en: 'Almaty',
      ru: 'Алматы',
      uz: 'Olmaota',
    },
    quote: {
      en: 'Finding serious editions in Russian, Uzbek, and English under one quiet roof—without algorithmic clutter—makes BookVerse my first stop every season.',
      ru: 'Возможность находить достойные издания на русском, узбекском и английском в одном спокойном пространстве без рекламного шума делает BookVerse моим главным книжным адресом.',
      uz: 'O‘zbek, rus va ingliz tillaridagi jiddiy nashrlarni reklama shovqinisiz bir maskanda topish BookVerse’ni har mavsumdagi ilk manzilimga aylantirdi.',
    },
  },
  {
    id: 'test-3',
    name: 'Dr. Farrukh Alimov',
    role: {
      en: 'Historian of Science',
      ru: 'Историк науки',
      uz: 'Fan tarixchisi',
    },
    city: {
      en: 'Samarkand',
      ru: 'Самарканд',
      uz: 'Samarqand',
    },
    quote: {
      en: 'Their heritage press editions rival university presses in Oxford and Leiden. The paper weight, footnote clarity, and sewn bindings are made to last generations.',
      ru: 'Их издания по наследию Шёлкового пути не уступают университетским издательствам Оксфорда и Лейдена. Плотность бумаги, точность комментариев и переплёт рассчитаны на десятилетия.',
      uz: 'Ularning meros seriyasidagi kitoblari Oksford va Leyden universitet nashriyotlari bilan bemalol bellasha oladi. Qog‘oz sifati va tikma muqovasi avlodlarga xizmat qiladi.',
    },
  },
];

export const FAQ_ITEMS: Array<{ question: LocalizedText; answer: LocalizedText }> = [
  {
    question: {
      en: 'How are books packaged for international and local shipping?',
      ru: 'Как упаковываются книги для местной и международной доставки?',
      uz: 'Kitoblar mahalliy va xalqaro yetkazib berish uchun qanday qadoqlanadi?',
    },
    answer: {
      en: 'Every volume is wrapped in acid-free tissue paper and sealed inside a custom double-walled rigid book mailer with reinforced corner guards so hardcover boards arrive immaculate.',
      ru: 'Каждый том заворачивается в бескислотную папиросную бумагу и помещается в жёсткую двухслойную упаковку с защитой углов.',
      uz: 'Har bir kitob kislotasiz yupqa qog‘ozga o‘ralib, burchaklari mustahkamlangan ikki qavatli qattiq qadoqqa joylanadi.',
    },
  },
  {
    question: {
      en: 'Can I request a specific edition language (EN, RU, or UZ)?',
      ru: 'Можно ли выбрать конкретный язык издания (RU, UZ или EN)?',
      uz: 'Nashr tilini (UZ, RU yoki EN) tanlash mumkinmi?',
    },
    answer: {
      en: 'Yes. Use the Edition Language filter in the Catalog to browse books printed in English, Russian, or Uzbek, or write to our concierge desk for parallel translations.',
      ru: 'Да. Воспользуйтесь фильтром «Язык издания» в каталоге для поиска книг на русском, узбекском или английском языках, либо напишите в редакцию.',
      uz: 'Ha. Katalogdagi «Nashr tili» filtridan foydalanib o‘zbek, rus yoki ingliz tilidagi kitoblarni saralashingiz mumkin.',
    },
  },
  {
    question: {
      en: 'Is this checkout charging real cards?',
      ru: 'Списываются ли реальные деньги при оформлении заказа?',
      uz: 'Buyurtma rasmiylashtirilganda haqiqiy pul yechiladimi?',
    },
    answer: {
      en: 'No. This BookVerse frontend runs a complete local test checkout with promo codes (BOOKVERSE10, FREESHIP), order validation, and printable receipts saved in your browser.',
      ru: 'Нет. В текущей версии работает полноценный тестовый чекаут с промокодами (BOOKVERSE10, FREESHIP), валидацией и сохранением чеков в браузере.',
      uz: 'Yo‘q. Hozirgi versiyada promokodlar (BOOKVERSE10, FREESHIP), tekshiruv va brauzerda saqlanuvchi kvitansiyalar bilan to‘liq test checkout ishlaydi.',
    },
  },
];

export const FREE_SHIPPING_THRESHOLD = 60;

export const PROMO_CODES: Record<
  string,
  { type: 'percent' | 'freeship'; value: number; description: LocalizedText }
> = {
  BOOKVERSE10: {
    type: 'percent',
    value: 10,
    description: {
      en: '10% off your reading bag',
      ru: 'Скидка 10% на всю корзину',
      uz: 'Savatga 10% chegirma',
    },
  },
  FREESHIP: {
    type: 'freeship',
    value: 0,
    description: {
      en: 'Complimentary standard or express delivery',
      ru: 'Бесплатная стандартная или экспресс-доставка',
      uz: 'Bepul standart yoki ekspress yetkazib berish',
    },
  },
};

export function getBookById(id: string): Book | undefined {
  return BOOKS.find((b) => b.id === id);
}

export function getBookBySlug(slug: string): Book | undefined {
  return BOOKS.find((b) => b.slug === slug);
}

export function getDefaultEdition(book: Book) {
  return book.editions.find((e) => e.inStock) ?? book.editions[0];
}
