import type { Locale } from '../types/book';

export interface TranslationDictionary {
  nav: {
    catalog: string;
    collections: string;
    about: string;
    contact: string;
    bag: string;
    orders: string;
    menu: string;
    close: string;
  };
  home: {
    kicker: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    exploreCatalog: string;
    browseCollections: string;
    heroCaptionTitle: string;
    heroCaptionMeta: string;
    featuredHeading: string;
    featuredSubtitle: string;
    viewAllBooks: string;
    collectionsHeading: string;
    collectionsSubtitle: string;
    exploreCollection: string;
    craftHeading: string;
    craftLead: string;
    craftBody: string;
    craftPoint1Title: string;
    craftPoint1Body: string;
    craftPoint2Title: string;
    craftPoint2Body: string;
    craftPoint3Title: string;
    craftPoint3Body: string;
    readersHeading: string;
    readAbout: string;
  };
  categories: {
    all: string;
    fiction: string;
    heritage: string;
    architecture: string;
    philosophy: string;
    science: string;
    classics: string;
  };
  formats: {
    all: string;
    hardcover: string;
    paperback: string;
    collectors: string;
    ebook: string;
  };
  languages: {
    all: string;
    en: string;
    ru: string;
    uz: string;
  };
  catalog: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    resultsCount: string;
    sortBy: string;
    sortFeatured: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortRating: string;
    sortNewest: string;
    filterCategory: string;
    filterLanguage: string;
    filterFormat: string;
    inStockOnly: string;
    clearFilters: string;
    noResultsTitle: string;
    noResultsBody: string;
    quickAdd: string;
    added: string;
    outOfStock: string;
    limitedRun: string;
    newEdition: string;
    bestseller: string;
    browsingCollection: string;
  };
  collections: {
    title: string;
    subtitle: string;
    curatedBy: string;
    editionsCount: string;
    openShelf: string;
  };
  bookDetail: {
    backToCatalog: string;
    selectEdition: string;
    inStock: string;
    lowStock: string;
    outOfStock: string;
    addToBag: string;
    saveToList: string;
    savedToList: string;
    freeDeliveryNote: string;
    tabOverview: string;
    tabExcerpt: string;
    tabSpecs: string;
    tabReviews: string;
    editorialNote: string;
    readExcerpt: string;
    specsPublisher: string;
    specsYear: string;
    specsPages: string;
    specsDimensions: string;
    specsPaper: string;
    specsLanguage: string;
    specsIsbn: string;
    specsBinding: string;
    reviewsHeading: string;
    verifiedReader: string;
    writeReview: string;
    reviewName: string;
    reviewLocation: string;
    reviewTitle: string;
    reviewComment: string;
    reviewRating: string;
    submitReview: string;
    reviewSubmitted: string;
    relatedHeading: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
  cart: {
    drawerTitle: string;
    pageTitle: string;
    pageSubtitle: string;
    emptyTitle: string;
    emptyBody: string;
    continueShopping: string;
    freeShippingUnlocked: string;
    freeShippingRemaining: string;
    subtotal: string;
    shipping: string;
    shippingCalculated: string;
    shippingFree: string;
    discount: string;
    total: string;
    remove: string;
    viewBag: string;
    checkout: string;
    promoLabel: string;
    promoPlaceholder: string;
    applyPromo: string;
    removePromo: string;
    promoHint: string;
    promoInvalid: string;
    promoApplied: string;
    savedListHeading: string;
    moveToBag: string;
    orderSummary: string;
  };
  checkout: {
    title: string;
    subtitle: string;
    testModeNotice: string;
    autofillDemo: string;
    sectionContact: string;
    sectionShipping: string;
    sectionDelivery: string;
    sectionPayment: string;
    fullName: string;
    email: string;
    phone: string;
    country: string;
    city: string;
    address: string;
    postalCode: string;
    orderNotes: string;
    deliveryStandard: string;
    deliveryStandardDesc: string;
    deliveryExpress: string;
    deliveryExpressDesc: string;
    deliveryPickup: string;
    deliveryPickupDesc: string;
    paymentCard: string;
    paymentCardDesc: string;
    paymentUzcard: string;
    paymentUzcardDesc: string;
    paymentCod: string;
    paymentCodDesc: string;
    noCardDetailsNotice: string;
    simulationOutcomeLabel: string;
    outcomeSuccessful: string;
    outcomeSuccessfulDesc: string;
    outcomePending: string;
    outcomePendingDesc: string;
    outcomeFailed: string;
    outcomeFailedDesc: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    signInButton: string;
    serverVerifiedBadge: string;
    placeOrder: string;
    processing: string;
    validationError: string;
    emptyCartRedirect: string;
  };
  confirmation: {
    kicker: string;
    kickerPending: string;
    kickerFailed: string;
    title: string;
    titlePending: string;
    titleFailed: string;
    subtitle: string;
    subtitlePending: string;
    subtitleFailed: string;
    orderNumber: string;
    date: string;
    estimatedDelivery: string;
    status: string;
    paymentStatusLabel: string;
    paymentRefLabel: string;
    inventoryUpdatedLabel: string;
    inventoryReservedLabel: string;
    statusPreparing: string;
    shippingTo: string;
    paymentMethod: string;
    itemsOrdered: string;
    retryPaymentTitle: string;
    retryPaymentBody: string;
    completeSimulatedPayment: string;
    retryAsFailed: string;
    retryingPayment: string;
    printReceipt: string;
    viewOrderHistory: string;
    backToStore: string;
    notFoundTitle: string;
  };
  orders: {
    title: string;
    subtitle: string;
    tabOrders: string;
    tabSaved: string;
    noOrdersTitle: string;
    noOrdersBody: string;
    signInToViewOrders: string;
    noSavedTitle: string;
    noSavedBody: string;
    viewReceipt: string;
    itemsCount: string;
  };
  about: {
    kicker: string;
    title: string;
    lead: string;
    manifestoTitle: string;
    manifestoP1: string;
    manifestoP2: string;
    pillarsTitle: string;
    pillar1Title: string;
    pillar1Desc: string;
    pillar2Title: string;
    pillar2Desc: string;
    pillar3Title: string;
    pillar3Desc: string;
    salonTitle: string;
    salonBody: string;
    salonAddress: string;
    salonHours: string;
    ctaCatalog: string;
  };
  contact: {
    kicker: string;
    title: string;
    subtitle: string;
    formTitle: string;
    nameLabel: string;
    emailLabel: string;
    topicLabel: string;
    topicGeneral: string;
    topicRareBook: string;
    topicCorporate: string;
    topicOrder: string;
    messageLabel: string;
    messagePlaceholder: string;
    sendMessage: string;
    sentTitle: string;
    sentBody: string;
    sendAnother: string;
    showroomTitle: string;
    addressLabel: string;
    hoursLabel: string;
    emailContactLabel: string;
    phoneLabel: string;
    faqTitle: string;
  };
  footer: {
    description: string;
    colExplore: string;
    colCollections: string;
    colService: string;
    readingListAndOrders: string;
    showroomLine: string;
    rights: string;
    languageLabel: string;
  };
  toast: {
    addedToBag: string;
    removedFromBag: string;
    savedBook: string;
    removedSaved: string;
    demoFilled: string;
  };
  notFound: {
    title: string;
    body: string;
    backHome: string;
  };
}

export const translations: Record<Locale, TranslationDictionary> = {
  en: {
    nav: {
      catalog: 'Catalog',
      collections: 'Collections',
      about: 'About',
      contact: 'Contact',
      bag: 'Bag',
      orders: 'Orders & Saved',
      menu: 'Menu',
      close: 'Close',
    },
    home: {
      kicker: 'Tashkent Editorial Salon · Worldwide Editions',
      heroTitle: 'Enduring books for unhurried minds.',
      heroSubtitle:
        'An independent literary house curating fine hardcover editions, architectural monographs, and Silk Road scholarship in English, Russian, and Uzbek.',
      searchPlaceholder: 'Search by title, author, or ISBN...',
      exploreCatalog: 'Explore Catalog',
      browseCollections: 'Curated Shelves',
      heroCaptionTitle: 'Autumn Reading Room Selection',
      heroCaptionMeta: 'Smyth-sewn clothbound editions · Archival cotton paper',
      featuredHeading: 'Selected Editions',
      featuredSubtitle:
        'Twelve thoughtfully chosen volumes spanning contemporary fiction, Central Asian heritage, philosophy, and spatial design.',
      viewAllBooks: 'View full catalog',
      collectionsHeading: 'Curated Literary Worlds',
      collectionsSubtitle:
        'Thematic shelves assembled by our editorial board across three literary languages.',
      exploreCollection: 'Open collection',
      craftHeading: 'The Materiality of Reading',
      craftLead:
        'Every volume at BookVerse is chosen for both intellectual longevity and physical permanence.',
      craftBody:
        'From archival 120gsm Munken cream stock to linen-wrapped boards and sewn signatures that open completely flat, we partner with independent presses across Europe, Japan, and Central Asia.',
      craftPoint1Title: '01. Three-Language Curation',
      craftPoint1Body:
        'Parallel and original editions in English, Russian, and Uzbek, bridging regional heritage with international thought.',
      craftPoint2Title: '02. Archival Binding Standards',
      craftPoint2Body:
        'Smyth-sewn spines, acid-free paper, and protective dust wrappers inspected individually before dispatch.',
      craftPoint3Title: '03. Climate-Safe Global Delivery',
      craftPoint3Body:
        'Custom rigid book mailers with corner protection, free standard shipping on orders above $60, and same-day Tashkent courier.',
      readersHeading: 'Notes from Readers',
      readAbout: 'Read our manifesto',
    },
    categories: {
      all: 'All Genres',
      fiction: 'Literary Fiction',
      heritage: 'Silk Road & Heritage',
      architecture: 'Architecture & Design',
      philosophy: 'Philosophy & Essays',
      science: 'Science & Cosmos',
      classics: 'World Classics',
    },
    formats: {
      all: 'All Formats',
      hardcover: 'Hardcover',
      paperback: 'Paperback',
      collectors: "Collector's Edition",
      ebook: 'Digital Edition',
    },
    languages: {
      all: 'All Languages',
      en: 'English',
      ru: 'Russian',
      uz: 'Uzbek',
    },
    catalog: {
      title: 'The Catalog',
      subtitle: 'Search across curated editions in English, Russian, and Uzbek.',
      searchPlaceholder: 'Search titles, authors, topics, or ISBN...',
      resultsCount: 'editions',
      sortBy: 'Sort by',
      sortFeatured: 'Editorial Featured',
      sortPriceAsc: 'Price: Low to High',
      sortPriceDesc: 'Price: High to Low',
      sortRating: 'Highest Rated',
      sortNewest: 'Newest Published',
      filterCategory: 'Genre',
      filterLanguage: 'Edition Language',
      filterFormat: 'Binding',
      inStockOnly: 'In stock only',
      clearFilters: 'Clear filters',
      noResultsTitle: 'No matching editions found',
      noResultsBody:
        'Try broadening your search terms or clearing active language and binding filters.',
      quickAdd: 'Add to bag',
      added: 'Added',
      outOfStock: 'Sold out',
      limitedRun: 'Limited Run',
      newEdition: 'New Edition',
      bestseller: 'Reader Favorite',
      browsingCollection: 'Collection',
    },
    collections: {
      title: 'Curated Collections',
      subtitle:
        'Four permanent thematic shelves curated by our editors to spark dialogue across epochs and disciplines.',
      curatedBy: 'Curated by',
      editionsCount: 'volumes',
      openShelf: 'Browse shelf in catalog',
    },
    bookDetail: {
      backToCatalog: 'Back to Catalog',
      selectEdition: 'Select Binding & Format',
      inStock: 'In stock · Dispatches within 24 hours',
      lowStock: 'Limited copies remaining',
      outOfStock: 'Currently out of print',
      addToBag: 'Add to Bag',
      saveToList: 'Save to Reading List',
      savedToList: 'Saved in Reading List',
      freeDeliveryNote: 'Complimentary standard shipping on orders over $60.',
      tabOverview: 'Synopsis & Editorial Note',
      tabExcerpt: 'Chapter Excerpt',
      tabSpecs: 'Edition Details',
      tabReviews: 'Reader Reviews',
      editorialNote: 'From the BookVerse Editorial Desk',
      readExcerpt: 'Opening Excerpt',
      specsPublisher: 'Publisher',
      specsYear: 'Publication Year',
      specsPages: 'Extent',
      specsDimensions: 'Dimensions',
      specsPaper: 'Paper Stock',
      specsLanguage: 'Edition Language',
      specsIsbn: 'ISBN-13',
      specsBinding: 'Selected Format',
      reviewsHeading: 'Reader Reflections',
      verifiedReader: 'Verified Reader',
      writeReview: 'Add a Reader Note',
      reviewName: 'Your Name',
      reviewLocation: 'City',
      reviewTitle: 'Headline',
      reviewComment: 'Your reflection on this edition',
      reviewRating: 'Rating',
      submitReview: 'Publish Note',
      reviewSubmitted: 'Thank you. Your reflection has been added to this edition.',
      relatedHeading: 'Companion Volumes',
      notFoundTitle: 'Edition not found',
      notFoundBody: 'The requested volume could not be located in our current archive.',
    },
    cart: {
      drawerTitle: 'Shopping Bag',
      pageTitle: 'Your Reading Bag',
      pageSubtitle: 'Review your selected editions before proceeding to test checkout.',
      emptyTitle: 'Your bag is currently empty',
      emptyBody: 'Explore our catalog of fine hardcover, heritage, and contemporary editions.',
      continueShopping: 'Explore Catalog',
      freeShippingUnlocked: 'Complimentary standard delivery unlocked.',
      freeShippingRemaining: 'away from complimentary standard delivery.',
      subtotal: 'Subtotal',
      shipping: 'Estimated Delivery',
      shippingCalculated: 'Calculated at checkout',
      shippingFree: 'Complimentary',
      discount: 'Promo Discount',
      total: 'Total',
      remove: 'Remove',
      viewBag: 'View Full Bag',
      checkout: 'Proceed to Checkout',
      promoLabel: 'Promotional Code',
      promoPlaceholder: 'Enter code (e.g. BOOKVERSE10)',
      applyPromo: 'Apply',
      removePromo: 'Remove',
      promoHint: 'Test codes: BOOKVERSE10 (10% off) · FREESHIP (Free express delivery)',
      promoInvalid: 'Unrecognized code. Try BOOKVERSE10 or FREESHIP.',
      promoApplied: 'Code applied',
      savedListHeading: 'From Your Saved Reading List',
      moveToBag: 'Add to Bag',
      orderSummary: 'Order Summary',
    },
    checkout: {
      title: 'Checkout',
      subtitle: 'Complete your simulated BookVerse order with instant receipt generation.',
      testModeNotice:
        'Test Checkout Environment — All interactions, validations, and order confirmations are simulated locally. No real payment is processed.',
      autofillDemo: 'Fill Demo Details',
      sectionContact: '01. Contact Information',
      sectionShipping: '02. Delivery Address',
      sectionDelivery: '03. Delivery Method',
      sectionPayment: '04. Test Payment Method',
      fullName: 'Full Name',
      email: 'Email Address',
      phone: 'Phone Number',
      country: 'Country',
      city: 'City',
      address: 'Street Address & Apartment',
      postalCode: 'Postal Code',
      orderNotes: 'Delivery Instructions (Optional)',
      deliveryStandard: 'Standard Insured Mailer',
      deliveryStandardDesc: '3–5 business days · Free over $60 ($8 otherwise)',
      deliveryExpress: 'Express Courier Dispatch',
      deliveryExpressDesc: '1–2 business days · Priority protective packaging ($16)',
      deliveryPickup: 'Tashkent Salon Pickup',
      deliveryPickupDesc: 'Ready within 2 hours at Amir Temur Ave 42 · Complimentary',
      paymentCard: 'Test Card (Visa / Mastercard)',
      paymentCardDesc: 'Simulated card authorization — no live charge',
      paymentUzcard: 'UzCard / Humo (Simulated)',
      paymentUzcardDesc: 'Simulated local payment confirmation — no real card required',
      paymentCod: 'Pay on Delivery (Simulated Pending)',
      paymentCodDesc: 'Creates a pending payment record settled upon courier delivery',
      noCardDetailsNotice:
        'Demonstration checkout only: BookVerse does not connect real payment gateways and never asks for or stores bank card numbers, expiry dates, or CVC codes.',
      simulationOutcomeLabel: 'Simulated Payment Outcome (Demo Control)',
      outcomeSuccessful: 'Successful',
      outcomeSuccessfulDesc: 'Confirms order immediately and safely deducts inventory',
      outcomePending: 'Pending',
      outcomePendingDesc: 'Saves order awaiting payment verification (inventory held)',
      outcomeFailed: 'Failed',
      outcomeFailedDesc: 'Records a declined demo payment (cart kept, inventory untouched)',
      signInRequiredTitle: 'Sign in to complete secure checkout',
      signInRequiredBody:
        'Orders are validated on the Express backend and protected in Cloud Firestore so only you can access your order history and payment records.',
      signInButton: 'Sign In to Checkout',
      serverVerifiedBadge: 'Prices & stock verified server-side before saving to Cloud Firestore',
      placeOrder: 'Submit Simulated Order',
      processing: 'Validating prices & stock...',
      validationError: 'Please complete all highlighted required fields.',
      emptyCartRedirect: 'Your bag is empty. Add an edition before checking out.',
    },
    confirmation: {
      kicker: 'Order Confirmed · Payment Successful',
      kickerPending: 'Order Saved · Payment Pending',
      kickerFailed: 'Order Recorded · Simulated Payment Failed',
      title: 'Thank you for your order.',
      titlePending: 'Your order is awaiting simulated payment.',
      titleFailed: 'Simulated payment was declined.',
      subtitle:
        'Your volumes are being inspected and prepared in archival protective packaging.',
      subtitlePending:
        'Your order and pending simulated payment record have been saved to Cloud Firestore. You may complete the simulated payment below.',
      subtitleFailed:
        'No real charge occurred and inventory was not deducted. You can retry the simulated payment below or adjust your bag.',
      orderNumber: 'Order Reference',
      date: 'Date Placed',
      estimatedDelivery: 'Estimated Arrival',
      status: 'Order Status',
      paymentStatusLabel: 'Simulated Payment',
      paymentRefLabel: 'Payment Reference',
      inventoryUpdatedLabel: 'Inventory updated safely after payment confirmation',
      inventoryReservedLabel: 'Inventory will update once simulated payment succeeds',
      statusPreparing: 'Confirmed · Preparing Shipment',
      shippingTo: 'Delivery Destination',
      paymentMethod: 'Payment Method',
      itemsOrdered: 'Ordered Editions',
      retryPaymentTitle: 'Complete or Retry Simulated Payment',
      retryPaymentBody:
        'Re-validates live stock on the Express backend and updates both the order and payment record in Cloud Firestore.',
      completeSimulatedPayment: 'Simulate Successful Payment',
      retryAsFailed: 'Simulate Declined Payment',
      retryingPayment: 'Processing simulated payment...',
      printReceipt: 'Print Receipt',
      viewOrderHistory: 'View Order History',
      backToStore: 'Continue Browsing',
      notFoundTitle: 'Order receipt not found',
    },
    orders: {
      title: 'Orders & Reading List',
      subtitle: 'Inspect your personal Cloud Firestore orders, simulated payment records, and saved editions.',
      tabOrders: 'Order History',
      tabSaved: 'Saved Reading List',
      noOrdersTitle: 'No orders placed yet',
      noOrdersBody: 'Orders placed through simulated checkout will appear here with full receipts.',
      signInToViewOrders: 'Sign in to access your protected order history in Cloud Firestore.',
      noSavedTitle: 'Your reading list is empty',
      noSavedBody: 'Bookmark editions from any book page to keep them here for later.',
      viewReceipt: 'View Receipt',
      itemsCount: 'items',
    },
    about: {
      kicker: 'Our House & Manifesto',
      title: 'A sanctuary for serious readers across three languages.',
      lead: 'Founded in Tashkent as an independent editorial salon, BookVerse bridges Central Asian literary heritage with international contemporary publishing.',
      manifestoTitle: 'Why BookVerse Exists',
      manifestoP1:
        'In an era of algorithmic feeds and disposable print runs, we believe a bookshop should act as a thoughtful filter. Every edition on our shelves is read, debated, and vetted by our editors—not ranked by paid placement.',
      manifestoP2:
        'Because our community thinks and reads effortlessly across Uzbek, Russian, and English, our catalog treats multilingualism as a literary strength. Classics of Samarkand astronomy sit naturally alongside modern architectural theory and translated world fiction.',
      pillarsTitle: 'Curatorial Standards',
      pillar1Title: '01. Editorial Independence',
      pillar1Desc:
        'We stock small runs from university presses, independent ateliers, and regional heritage publishers alongside essential world canons.',
      pillar2Title: '02. Tactile Craft',
      pillar2Desc:
        'We prioritize thread-sewn signatures, uncoated archival paper, legible serif typography, and cloth bindings meant to outlast decades.',
      pillar3Title: '03. Living Dialogue',
      pillar3Desc:
        'Our Tashkent reading room hosts translator salons, architectural monograph launches, and quiet late-evening reading hours.',
      salonTitle: 'Visit the Tashkent Salon',
      salonBody:
        'Browse archival editions under warm brass light, enjoy single-origin pour-over coffee, and consult with our rare-book librarians.',
      salonAddress: '42 Amir Temur Avenue, Yunusabad District, Tashkent',
      salonHours: 'Tuesday – Sunday, 10:00 – 21:00',
      ctaCatalog: 'Explore the Collection',
    },
    contact: {
      kicker: 'Concierge & Rare Book Desk',
      title: 'Speak with our editors.',
      subtitle:
        'Request an out-of-print edition, arrange corporate library curation, or inquire about an order.',
      formTitle: 'Send an Inquiry',
      nameLabel: 'Full Name',
      emailLabel: 'Email Address',
      topicLabel: 'Inquiry Subject',
      topicGeneral: 'General Question',
      topicRareBook: 'Rare / Out-of-Print Sourcing',
      topicCorporate: 'Private or Architectural Library Curation',
      topicOrder: 'Order & Delivery Inquiry',
      messageLabel: 'Message',
      messagePlaceholder:
        'Tell us the title, language preference, or curation needs you have in mind...',
      sendMessage: 'Send Message',
      sentTitle: 'Inquiry Received',
      sentBody:
        'Thank you for writing to BookVerse. Our editorial concierge responds within one business day.',
      sendAnother: 'Send another message',
      showroomTitle: 'Reading Room & Desk',
      addressLabel: 'Salon Address',
      hoursLabel: 'Opening Hours',
      emailContactLabel: 'Editorial Desk',
      phoneLabel: 'Telephone',
      faqTitle: 'Frequently Asked Questions',
    },
    footer: {
      description:
        'An independent dark-salon bookstore curating clothbound editions, heritage scholarship, and contemporary literature in English, Russian, and Uzbek.',
      colExplore: 'Navigation',
      colCollections: 'Collections',
      colService: 'Reader Services',
      readingListAndOrders: 'Orders & Reading List',
      showroomLine: 'Tashkent Salon · 42 Amir Temur Ave',
      rights: '© 2026 BookVerse Editorial House. All rights reserved.',
      languageLabel: 'Language',
    },
    toast: {
      addedToBag: 'Added to bag',
      removedFromBag: 'Removed from bag',
      savedBook: 'Saved to reading list',
      removedSaved: 'Removed from reading list',
      demoFilled: 'Demo checkout details filled',
    },
    notFound: {
      title: 'Page not found',
      body: 'The page or shelf you requested does not exist in our archive.',
      backHome: 'Return Home',
    },
  },

  ru: {
    nav: {
      catalog: 'Каталог',
      collections: 'Коллекции',
      about: 'О нас',
      contact: 'Контакты',
      bag: 'Корзина',
      orders: 'Заказы и избранное',
      menu: 'Меню',
      close: 'Закрыть',
    },
    home: {
      kicker: 'Ташкентский книжный салон · Издания мира',
      heroTitle: 'Книги вне времени для вдумчивого чтения.',
      heroSubtitle:
        'Независимый книжный дом: коллекционные издания в тканевом переплёте, архитектурные монографии и наследие Шёлкового пути на русском, узбекском и английском языках.',
      searchPlaceholder: 'Поиск по названию, автору или ISBN...',
      exploreCatalog: 'Открыть каталог',
      browseCollections: 'Кураторские полки',
      heroCaptionTitle: 'Осенняя подборка читального зала',
      heroCaptionMeta: 'Ниточный переплёт · Архивная хлопковая бумага',
      featuredHeading: 'Избранные издания',
      featuredSubtitle:
        'Двенадцать тщательно отобранных томов: современная проза, наследие Центральной Азии, философия и теория архитектуры.',
      viewAllBooks: 'Весь каталог',
      collectionsHeading: 'Кураторские коллекции',
      collectionsSubtitle:
        'Тематические полки, составленные нашей редакцией на трёх литературных языках.',
      exploreCollection: 'Открыть коллекцию',
      craftHeading: 'Материальность книги',
      craftLead:
        'Каждый том в BookVerse отбирается ради интеллектуальной глубины и долговечности исполнения.',
      craftBody:
        'От небликующей кремовой бумаги Munken 120 г/м² до льняных переплётов с шитьём нитками — мы работаем с независимыми издательствами Европы, Японии и Центральной Азии.',
      craftPoint1Title: '01. Трёхъязычное кураторство',
      craftPoint1Body:
        'Оригинальные и параллельные издания на русском, узбекском и английском языках в едином культурном пространстве.',
      craftPoint2Title: '02. Архивный переплёт',
      craftPoint2Body:
        'Прошитые корешки, бескислотная бумага и ручная проверка каждого экземпляра перед отправкой.',
      craftPoint3Title: '03. Бережная доставка',
      craftPoint3Body:
        'Жёсткая противоударная упаковка, бесплатная стандартная доставка от $60 и курьер по Ташкенту в день заказа.',
      readersHeading: 'Отзывы читателей',
      readAbout: 'Читать манифест',
    },
    categories: {
      all: 'Все жанры',
      fiction: 'Художественная проза',
      heritage: 'Шёлковый путь и история',
      architecture: 'Архитектура и дизайн',
      philosophy: 'Философия и эссе',
      science: 'Наука и космос',
      classics: 'Мировая классика',
    },
    formats: {
      all: 'Все форматы',
      hardcover: 'Твёрдый переплёт',
      paperback: 'Мягкая обложка',
      collectors: 'Коллекционное издание',
      ebook: 'Электронная версия',
    },
    languages: {
      all: 'Все языки',
      en: 'Английский',
      ru: 'Русский',
      uz: 'Узбекский',
    },
    catalog: {
      title: 'Каталог изданий',
      subtitle: 'Поиск и фильтрация по кураторской библиотеке на русском, узбекском и английском языках.',
      searchPlaceholder: 'Название, автор, тема или ISBN...',
      resultsCount: 'изданий',
      sortBy: 'Сортировка',
      sortFeatured: 'Выбор редакции',
      sortPriceAsc: 'Сначала дешевле',
      sortPriceDesc: 'Сначала дороже',
      sortRating: 'По рейтингу',
      sortNewest: 'Новинки',
      filterCategory: 'Жанр',
      filterLanguage: 'Язык издания',
      filterFormat: 'Переплёт',
      inStockOnly: 'Только в наличии',
      clearFilters: 'Сбросить фильтры',
      noResultsTitle: 'Подходящие издания не найдены',
      noResultsBody:
        'Попробуйте изменить поисковый запрос или сбросить активные фильтры языка и переплёта.',
      quickAdd: 'В корзину',
      added: 'Добавлено',
      outOfStock: 'Нет в наличии',
      limitedRun: 'Ограниченный тираж',
      newEdition: 'Новое издание',
      bestseller: 'Выбор читателей',
      browsingCollection: 'Коллекция',
    },
    collections: {
      title: 'Кураторские коллекции',
      subtitle:
        'Четыре тематические полки, объединяющие эпохи, школы мысли и изобразительную культуру.',
      curatedBy: 'Куратор',
      editionsCount: 'томов',
      openShelf: 'Открыть полку в каталоге',
    },
    bookDetail: {
      backToCatalog: 'Вернуться в каталог',
      selectEdition: 'Выберите издание и переплёт',
      inStock: 'В наличии · Отправка в течение 24 часов',
      lowStock: 'Осталось несколько экземпляров',
      outOfStock: 'Тираж временно распродан',
      addToBag: 'Добавить в корзину',
      saveToList: 'Сохранить в список',
      savedToList: 'В списке чтения',
      freeDeliveryNote: 'Бесплатная стандартная доставка при заказе от $60.',
      tabOverview: 'Аннотация и заметка редактора',
      tabExcerpt: 'Фрагмент текста',
      tabSpecs: 'Характеристики',
      tabReviews: 'Отзывы читателей',
      editorialNote: 'Комментарий редакции BookVerse',
      readExcerpt: 'Избранный отрывок',
      specsPublisher: 'Издательство',
      specsYear: 'Год издания',
      specsPages: 'Объём',
      specsDimensions: 'Формат',
      specsPaper: 'Бумага',
      specsLanguage: 'Язык издания',
      specsIsbn: 'ISBN-13',
      specsBinding: 'Выбранный формат',
      reviewsHeading: 'Мнения читателей',
      verifiedReader: 'Подтверждённый читатель',
      writeReview: 'Оставить отзыв',
      reviewName: 'Ваше имя',
      reviewLocation: 'Город',
      reviewTitle: 'Заголовок',
      reviewComment: 'Ваши впечатления об издании',
      reviewRating: 'Оценка',
      submitReview: 'Опубликовать',
      reviewSubmitted: 'Спасибо! Ваш отзыв добавлен на страницу книги.',
      relatedHeading: 'Сопутствующие тома',
      notFoundTitle: 'Издание не найдено',
      notFoundBody: 'Запрошенная книга не найдена в текущем каталоге.',
    },
    cart: {
      drawerTitle: 'Корзина',
      pageTitle: 'Ваша корзина',
      pageSubtitle: 'Проверьте выбранные издания перед переходом к тестовому оформлению заказа.',
      emptyTitle: 'Корзина пока пуста',
      emptyBody: 'Перейдите в каталог, чтобы выбрать издания в твёрдом или коллекционном переплёте.',
      continueShopping: 'Перейти в каталог',
      freeShippingUnlocked: 'Бесплатная стандартная доставка активирована.',
      freeShippingRemaining: 'до бесплатной стандартной доставки.',
      subtotal: 'Сумма',
      shipping: 'Доставка',
      shippingCalculated: 'Рассчитывается при оформлении',
      shippingFree: 'Бесплатно',
      discount: 'Скидка по промокоду',
      total: 'Итого',
      remove: 'Удалить',
      viewBag: 'Открыть корзину',
      checkout: 'Оформить заказ',
      promoLabel: 'Промокод',
      promoPlaceholder: 'Введите код (например, BOOKVERSE10)',
      applyPromo: 'Применить',
      removePromo: 'Убрать',
      promoHint: 'Тестовые коды: BOOKVERSE10 (−10%) · FREESHIP (Бесплатный экспресс)',
      promoInvalid: 'Код не найден. Попробуйте BOOKVERSE10 или FREESHIP.',
      promoApplied: 'Промокод применён',
      savedListHeading: 'Из вашего списка чтения',
      moveToBag: 'В корзину',
      orderSummary: 'Сводка заказа',
    },
    checkout: {
      title: 'Оформление заказа',
      subtitle: 'Завершите тестовый заказ BookVerse и получите мгновенную квитанцию.',
      testModeNotice:
        'Тестовый режим оформления — все проверки и подтверждения заказа работают локально. Реальные средства не списываются.',
      autofillDemo: 'Заполнить демо-данные',
      sectionContact: '01. Контактные данные',
      sectionShipping: '02. Адрес доставки',
      sectionDelivery: '03. Способ доставки',
      sectionPayment: '04. Тестовая оплата',
      fullName: 'Имя и фамилия',
      email: 'Электронная почта',
      phone: 'Телефон',
      country: 'Страна',
      city: 'Город',
      address: 'Улица, дом, квартира',
      postalCode: 'Почтовый индекс',
      orderNotes: 'Комментарий курьеру (необязательно)',
      deliveryStandard: 'Стандартная защищённая доставка',
      deliveryStandardDesc: '3–5 рабочих дней · Бесплатно от $60 (иначе $8)',
      deliveryExpress: 'Экспресс-курьер',
      deliveryExpressDesc: '1–2 рабочих дня · Приоритетная упаковка ($16)',
      deliveryPickup: 'Самовывоз из салона в Ташкенте',
      deliveryPickupDesc: 'Готов через 2 часа · пр. Амира Темура, 42 · Бесплатно',
      paymentCard: 'Симуляция онлайн-оплаты (Visa / Mastercard)',
      paymentCardDesc: 'Демонстрационное подтверждение без ввода данных банковской карты',
      paymentUzcard: 'UzCard / Humo (Симуляция)',
      paymentUzcardDesc: 'Имитация локального шлюза — реальная карта не требуется',
      paymentCod: 'Оплата при получении (Ожидает оплаты)',
      paymentCodDesc: 'Создаёт запись платежа в статусе ожидания до доставки курьером',
      noCardDetailsNotice:
        'Только демонстрационный режим: BookVerse не подключает реальные платёжные шлюзы и не запрашивает и не хранит номера банковских карт, сроки действия или CVC.',
      simulationOutcomeLabel: 'Сценарий симуляции платежа (Демо)',
      outcomeSuccessful: 'Успешно',
      outcomeSuccessfulDesc: 'Подтверждает заказ и безопасно обновляет остатки',
      outcomePending: 'Ожидает',
      outcomePendingDesc: 'Сохраняет заказ в ожидании подтверждения оплаты',
      outcomeFailed: 'Ошибка',
      outcomeFailedDesc: 'Фиксирует отклонённый тестовый платёж (корзина сохраняется)',
      signInRequiredTitle: 'Войдите для оформления заказа',
      signInRequiredBody:
        'Заказы проверяются на сервере Express (цены и остатки) и защищены в Cloud Firestore, чтобы доступ к ним был только у вас.',
      signInButton: 'Войти и оформить заказ',
      serverVerifiedBadge: 'Цены и остатки проверяются на сервере перед записью в Cloud Firestore',
      placeOrder: 'Оформить тестовый заказ',
      processing: 'Проверка цен и остатков...',
      validationError: 'Пожалуйста, заполните все обязательные поля.',
      emptyCartRedirect: 'Корзина пуста. Добавьте книги перед оформлением.',
    },
    confirmation: {
      kicker: 'Заказ подтверждён · Оплата успешна',
      kickerPending: 'Заказ сохранён · Ожидает оплаты',
      kickerFailed: 'Заказ записан · Тестовая оплата отклонена',
      title: 'Благодарим за заказ.',
      titlePending: 'Заказ ожидает подтверждения оплаты.',
      titleFailed: 'Симуляция оплаты завершилась ошибкой.',
      subtitle: 'Ваши тома проходят проверку и готовятся к бережной упаковке.',
      subtitlePending:
        'Заказ и платёж в статусе ожидания сохранены в Cloud Firestore. Вы можете завершить тестовую оплату ниже.',
      subtitleFailed:
        'Реального списания не было, а остатки на складе не изменены. Вы можете повторить симуляцию оплаты ниже.',
      orderNumber: 'Номер заказа',
      date: 'Дата оформления',
      estimatedDelivery: 'Ожидаемая доставка',
      status: 'Статус заказа',
      paymentStatusLabel: 'Статус оплаты',
      paymentRefLabel: 'Код платежа',
      inventoryUpdatedLabel: 'Остатки на складе безопасно обновлены после оплаты',
      inventoryReservedLabel: 'Остатки обновятся после успешного подтверждения оплаты',
      statusPreparing: 'Подтверждён · Готовится к отправке',
      shippingTo: 'Адрес доставки',
      paymentMethod: 'Способ оплаты',
      itemsOrdered: 'Состав заказа',
      retryPaymentTitle: 'Завершить или повторить тестовую оплату',
      retryPaymentBody:
        'Повторно проверяет наличие на сервере Express и обновляет заказ и запись платежа в Cloud Firestore.',
      completeSimulatedPayment: 'Симулировать успешную оплату',
      retryAsFailed: 'Симулировать ошибку оплаты',
      retryingPayment: 'Обработка тестовой оплаты...',
      printReceipt: 'Распечатать чек',
      viewOrderHistory: 'История заказов',
      backToStore: 'Вернуться в каталог',
      notFoundTitle: 'Чек заказа не найден',
    },
    orders: {
      title: 'Заказы и список чтения',
      subtitle: 'Ваши личные заказы, записи тестовых платежей в Cloud Firestore и сохранённые книги.',
      tabOrders: 'История заказов',
      tabSaved: 'Список чтения',
      noOrdersTitle: 'Заказов пока нет',
      noOrdersBody: 'Оформленные тестовые заказы появятся здесь вместе с квитанциями.',
      signInToViewOrders: 'Войдите, чтобы просмотреть вашу защищённую историю заказов в Cloud Firestore.',
      noSavedTitle: 'Список чтения пуст',
      noSavedBody: 'Сохраняйте понравившиеся книги со страницы издания.',
      viewReceipt: 'Открыть чек',
      itemsCount: 'поз.',
    },
    about: {
      kicker: 'О доме и манифест',
      title: 'Пространство для вдумчивого чтения на трёх языках.',
      lead: 'Основанный в Ташкенте как независимый книжный салон, BookVerse соединяет литературное наследие Центральной Азии с лучшими мировыми издательствами.',
      manifestoTitle: 'Философия BookVerse',
      manifestoP1:
        'В эпоху алгоритмических лент книжный магазин должен оставаться честным интеллектуальным фильтром. Каждая книга в нашем каталоге прочитана и отобрана редакцией без платных полок.',
      manifestoP2:
        'Наши читатели свободно живут в пространстве узбекского, русского и английского языков. Поэтому классика самаркандской науки естественно соседствует с современной архитектурной теорией и переводной прозой.',
      pillarsTitle: 'Принципы отбора',
      pillar1Title: '01. Редакционная независимость',
      pillar1Desc:
        'Мы привозим малые тиражи университетских издательств, независимых мастерских и региональных архивов.',
      pillar2Title: '02. Культура переплёта',
      pillar2Desc:
        'Приоритет отдаётся ниточному шитью, тактильной бумаге, классической типографике и тканевым обложкам.',
      pillar3Title: '03. Живой диалог',
      pillar3Desc:
        'В нашем ташкентском читальном зале проходят встречи с переводчиками, презентации монографий и тихие вечерние чтения.',
      salonTitle: 'Посетите салон в Ташкенте',
      salonBody:
        'Полистайте редкие тома под мягким светом латунных ламп, попробуйте фильтр-кофе и обсудите подборку с нашими кураторами.',
      salonAddress: 'Ташкент, Юнусабадский район, пр. Амира Темура, 42',
      salonHours: 'Вторник – Воскресенье, 10:00 – 21:00',
      ctaCatalog: 'Перейти к каталогу',
    },
    contact: {
      kicker: 'Редакция и поиск редких книг',
      title: 'Свяжитесь с нашими редакторами.',
      subtitle:
        'Закажите поиск редкого издания, комплектацию частной библиотеки или уточните детали доставки.',
      formTitle: 'Написать обращение',
      nameLabel: 'Имя и фамилия',
      emailLabel: 'Электронная почта',
      topicLabel: 'Тема обращения',
      topicGeneral: 'Общий вопрос',
      topicRareBook: 'Поиск редкого издания',
      topicCorporate: 'Комплектация частной или студийной библиотеки',
      topicOrder: 'Вопрос по заказу и доставке',
      messageLabel: 'Сообщение',
      messagePlaceholder: 'Укажите название книги, желаемый язык издания или ваш запрос...',
      sendMessage: 'Отправить сообщение',
      sentTitle: 'Обращение отправлено',
      sentBody: 'Благодарим за письмо. Редакция BookVerse ответит в течение одного рабочего дня.',
      sendAnother: 'Отправить ещё одно сообщение',
      showroomTitle: 'Читальный зал и редакция',
      addressLabel: 'Адрес салона',
      hoursLabel: 'Часы работы',
      emailContactLabel: 'Почта редакции',
      phoneLabel: 'Телефон',
      faqTitle: 'Частые вопросы',
    },
    footer: {
      description:
        'Независимый книжный салон с кураторской коллекцией изданий на русском, узбекском и английском языках.',
      colExplore: 'Навигация',
      colCollections: 'Коллекции',
      colService: 'Читателям',
      readingListAndOrders: 'Заказы и список чтения',
      showroomLine: 'Салон в Ташкенте · пр. Амира Темура, 42',
      rights: '© 2026 BookVerse Editorial House. Все права защищены.',
      languageLabel: 'Язык',
    },
    toast: {
      addedToBag: 'Добавлено в корзину',
      removedFromBag: 'Удалено из корзины',
      savedBook: 'Сохранено в список чтения',
      removedSaved: 'Удалено из списка чтения',
      demoFilled: 'Демо-данные заполнены',
    },
    notFound: {
      title: 'Страница не найдена',
      body: 'Запрошенная страница или полка отсутствует в нашем архиве.',
      backHome: 'На главную',
    },
  },

  uz: {
    nav: {
      catalog: 'Katalog',
      collections: 'To‘plamlar',
      about: 'Biz haqimizda',
      contact: 'Aloqa',
      bag: 'Savat',
      orders: 'Buyurtmalar va saqlanganlar',
      menu: 'Menyu',
      close: 'Yopish',
    },
    home: {
      kicker: 'Toshkent kitob saloni · Jahon nashrlari',
      heroTitle: 'Chuqur mutolaa uchun abadiy kitoblar.',
      heroSubtitle:
        'Mustaqil adabiy uy: mato muqovali kolleksiya nashrlari, me’moriy monografiyalar va Ipak yo‘li merosi o‘zbek, rus va ingliz tillarida.',
      searchPlaceholder: 'Nom, muallif yoki ISBN bo‘yicha qidirish...',
      exploreCatalog: 'Katalogni ochish',
      browseCollections: 'Saralangan javonlar',
      heroCaptionTitle: 'Kuzgi mutolaa zali tanlovi',
      heroCaptionMeta: 'Ip bilan tikilgan muqova · Arxiv paxta qog‘ozi',
      featuredHeading: 'Tanlangan nashrlar',
      featuredSubtitle:
        'Zamonaviy nasr, Markaziy Osiyo merosi, falsafa va me’morchilikka bag‘ishlangan o‘n ikkita saralangan jild.',
      viewAllBooks: 'To‘liq katalog',
      collectionsHeading: 'Saralangan adabiy olamlar',
      collectionsSubtitle:
        'Tahririyatimiz tomonidan uch tilda jamlangan mavzuli kitob javonlari.',
      exploreCollection: 'To‘plamni ochish',
      craftHeading: 'Kitobning moddiy madaniyati',
      craftLead:
        'BookVerse javonidagi har bir jild mazmun teranligi va nashr sifati bo‘yicha saralanadi.',
      craftBody:
        '120 g/m² krem rangli Munken qog‘ozidan tortib zig‘ir matoli tikma muqovalargacha — Yevropa, Yaponiya va Markaziy Osiyoning yetakchi mustaqil nashriyotlari bilan hamkorlik qilamiz.',
      craftPoint1Title: '01. Uch tilli saralash',
      craftPoint1Body:
        'O‘zbek, rus va ingliz tillaridagi asl va tarjima nashrlar yagona madaniy maydonda.',
      craftPoint2Title: '02. Arxiv muqova standarti',
      craftPoint2Body:
        'Ip bilan tikilgan jildlar, kislotasiz qog‘oz va jo‘natishdan oldin qo‘lda sifat nazorati.',
      craftPoint3Title: '03. Xavfsiz yetkazib berish',
      craftPoint3Body:
        'Qattiq himoya qadoqlash, $60 dan yuqori buyurtmalarga bepul yetkazib berish va Toshkent bo‘ylab tezkor kuryer.',
      readersHeading: 'Kitobxonlar fikrlari',
      readAbout: 'Manifestni o‘qish',
    },
    categories: {
      all: 'Barcha janrlar',
      fiction: 'Badiiy nasr',
      heritage: 'Ipak yo‘li va meros',
      architecture: 'Me’morchilik va dizayn',
      philosophy: 'Falsafa va esselar',
      science: 'Fan va koinot',
      classics: 'Jahon klassikasi',
    },
    formats: {
      all: 'Barcha formatlar',
      hardcover: 'Qattiq muqova',
      paperback: 'Yumshoq muqova',
      collectors: 'Kolleksiya nashri',
      ebook: 'Elektron nashr',
    },
    languages: {
      all: 'Barcha tillar',
      en: 'Inglizcha',
      ru: 'Ruscha',
      uz: 'O‘zbekcha',
    },
    catalog: {
      title: 'Kitoblar katalogi',
      subtitle: 'O‘zbek, rus va ingliz tillaridagi saralangan nashrlar bo‘yicha qidiruv.',
      searchPlaceholder: 'Kitob nomi, muallif, mavzu yoki ISBN...',
      resultsCount: 'ta nashr',
      sortBy: 'Saralash',
      sortFeatured: 'Tahririyat tanlovi',
      sortPriceAsc: 'Avval arzonlari',
      sortPriceDesc: 'Avval qimmatlari',
      sortRating: 'Yuqori reyting',
      sortNewest: 'Yangi nashrlar',
      filterCategory: 'Janr',
      filterLanguage: 'Nashr tili',
      filterFormat: 'Muqova turi',
      inStockOnly: 'Faqat mavjudlari',
      clearFilters: 'Filtrlarni tozalash',
      noResultsTitle: 'Mos nashrlar topilmadi',
      noResultsBody:
        'Qidiruv so‘zini o‘zgartiring yoki faol til va muqova filtrlarini tozalang.',
      quickAdd: 'Savatga',
      added: 'Qo‘shildi',
      outOfStock: 'Tugagan',
      limitedRun: 'Cheklangan tiraj',
      newEdition: 'Yangi nashr',
      bestseller: 'Ommabop',
      browsingCollection: 'To‘plam',
    },
    collections: {
      title: 'Saralangan to‘plamlar',
      subtitle:
        'Davrlar va fanlar o‘rtasida muloqot uyg‘otuvchi to‘rtta doimiy tahririyat javoni.',
      curatedBy: 'Kurator',
      editionsCount: 'ta jild',
      openShelf: 'Javonni katalogda ko‘rish',
    },
    bookDetail: {
      backToCatalog: 'Katalogga qaytish',
      selectEdition: 'Muqova va formatni tanlang',
      inStock: 'Mavjud · 24 soat ichida jo‘natiladi',
      lowStock: 'Kam nusxa qoldi',
      outOfStock: 'Hozircha sotuvda yo‘q',
      addToBag: 'Savatga qo‘shish',
      saveToList: 'Ro‘yxatga saqlash',
      savedToList: 'Ro‘yxatda saqlangan',
      freeDeliveryNote: '$60 dan yuqori buyurtmalarga standart yetkazib berish bepul.',
      tabOverview: 'Annotatsiya va muharrir izohi',
      tabExcerpt: 'Asardan parcha',
      tabSpecs: 'Nashr tafsilotlari',
      tabReviews: 'Kitobxonlar sharhlari',
      editorialNote: 'BookVerse tahririyatidan izoh',
      readExcerpt: 'Kirish parchasi',
      specsPublisher: 'Nashriyot',
      specsYear: 'Nashr yili',
      specsPages: 'Sahifalar soni',
      specsDimensions: 'O‘lchami',
      specsPaper: 'Qog‘oz turi',
      specsLanguage: 'Nashr tili',
      specsIsbn: 'ISBN-13',
      specsBinding: 'Tanlangan format',
      reviewsHeading: 'Kitobxonlar mulohazalari',
      verifiedReader: 'Tasdiqlangan kitobxon',
      writeReview: 'Sharh qoldirish',
      reviewName: 'Ismingiz',
      reviewLocation: 'Shahar',
      reviewTitle: 'Sarlavha',
      reviewComment: 'Ushbu nashr haqidagi taassurotlaringiz',
      reviewRating: 'Baho',
      submitReview: 'Sharhni joylash',
      reviewSubmitted: 'Rahmat! Sharhingiz ushbu kitob sahifasiga qo‘shildi.',
      relatedHeading: 'O‘xshash nashrlar',
      notFoundTitle: 'Nashr topilmadi',
      notFoundBody: 'So‘ralgan kitob joriy katalogimizda topilmadi.',
    },
    cart: {
      drawerTitle: 'Savat',
      pageTitle: 'Sizning savatingiz',
      pageSubtitle: 'Test buyurtmani rasmiylashtirishdan oldin tanlangan nashrlarni ko‘rib chiqing.',
      emptyTitle: 'Savatingiz hozircha bo‘sh',
      emptyBody: 'Katalogimizdan qattiq muqovali va nodir nashrlarni tanlang.',
      continueShopping: 'Katalogga o‘tish',
      freeShippingUnlocked: 'Bepul standart yetkazib berish faollashdi.',
      freeShippingRemaining: 'bepul standart yetkazib berishgacha qoldi.',
      subtotal: 'Oraliq summa',
      shipping: 'Yetkazib berish',
      shippingCalculated: 'Rasmiylashtirishda hisoblanadi',
      shippingFree: 'Bepul',
      discount: 'Promokod chegirmasi',
      total: 'Jami',
      remove: 'O‘chirish',
      viewBag: 'Savatni ochish',
      checkout: 'Rasmiylashtirish',
      promoLabel: 'Promokod',
      promoPlaceholder: 'Kodni kiriting (masalan, BOOKVERSE10)',
      applyPromo: 'Qo‘llash',
      removePromo: 'Bekor qilish',
      promoHint: 'Test kodlari: BOOKVERSE10 (10% chegirma) · FREESHIP (Bepul ekspress)',
      promoInvalid: 'Noto‘g‘ri kod. BOOKVERSE10 yoki FREESHIP kodini sinab ko‘ring.',
      promoApplied: 'Kod qo‘llandi',
      savedListHeading: 'Saqlangan mutolaa ro‘yxatingizdan',
      moveToBag: 'Savatga qo‘shish',
      orderSummary: 'Buyurtma xulosasi',
    },
    checkout: {
      title: 'Buyurtmani rasmiylashtirish',
      subtitle: 'BookVerse test buyurtmasini yakunlang va darhol kvitansiya oling.',
      testModeNotice:
        'Test rasmiylashtirish rejimi — barcha tekshiruvlar va buyurtma tasdiqlari brauzerda bajariladi. Haqiqiy to‘lov yechilmaydi.',
      autofillDemo: 'Demo ma’lumotlarni to‘ldirish',
      sectionContact: '01. Aloqa ma’lumotlari',
      sectionShipping: '02. Yetkazib berish manzili',
      sectionDelivery: '03. Yetkazib berish usuli',
      sectionPayment: '04. Test to‘lov usuli',
      fullName: 'Ism va familiya',
      email: 'Elektron pochta',
      phone: 'Telefon raqami',
      country: 'Davlat',
      city: 'Shahar',
      address: 'Ko‘cha, uy va xonadon',
      postalCode: 'Pochta indeksi',
      orderNotes: 'Kuryer uchun izoh (ixtiyoriy)',
      deliveryStandard: 'Standart himoyalangan yetkazib berish',
      deliveryStandardDesc: '3–5 ish kuni · $60 dan yuqori bepul (aks holda $8)',
      deliveryExpress: 'Ekspress kuryer',
      deliveryExpressDesc: '1–2 ish kuni · Tezkor maxsus qadoqlash ($16)',
      deliveryPickup: 'Toshkent salonidan olib ketish',
      deliveryPickupDesc: '2 soatda tayyor · Amir Temur shoh ko‘chasi, 42 · Bepul',
      paymentCard: 'Onlayn to‘lov simulyatsiyasi (Visa / Mastercard)',
      paymentCardDesc: 'Bank kartasi ma’lumotlarisiz demo to‘lov tasdig‘i',
      paymentUzcard: 'UzCard / Humo (Simulyatsiya)',
      paymentUzcardDesc: 'Mahalliy tizim simulyatsiyasi — haqiqiy karta talab qilinmaydi',
      paymentCod: 'Qabulda to‘lov (Kutilmoqda)',
      paymentCodDesc: 'Kuryer yetkazib bergunga qadar kutilayotgan to‘lov yozuvini yaratadi',
      noCardDetailsNotice:
        'Faqat namoyish rejimi: BookVerse haqiqiy to‘lov tizimlariga ulanmaydi va bank karta raqamlari, amal muddati yoki CVC kodlarini so‘ramaydi va saqlamaydi.',
      simulationOutcomeLabel: 'Test to‘lov natijasi (Demo boshqaruv)',
      outcomeSuccessful: 'Muvaffaqiyatli',
      outcomeSuccessfulDesc: 'Buyurtmani tasdiqlaydi va ombor qoldig‘ini xavfsiz yangilaydi',
      outcomePending: 'Kutilmoqda',
      outcomePendingDesc: 'Buyurtmani to‘lov tasdig‘ini kutish holatida saqlaydi',
      outcomeFailed: 'Rad etilgan',
      outcomeFailedDesc: 'Muvaffaqiyatsiz test to‘lovini qayd etadi (savat saqlanadi)',
      signInRequiredTitle: 'Buyurtmani yakunlash uchun tizimga kiring',
      signInRequiredBody:
        'Narxlar va qoldiq Express serverida tekshiriladi, buyurtmalar esa Cloud Firestore’da faqat sizga ochiq bo‘ladi.',
      signInButton: 'Kirish va rasmiylashtirish',
      serverVerifiedBadge: 'Narx va ombor qoldig‘i Cloud Firestore’ga yozishdan oldin serverda tekshiriladi',
      placeOrder: 'Test buyurtmani yuborish',
      processing: 'Narx va qoldiq tekshirilmoqda...',
      validationError: 'Iltimos, barcha majburiy maydonlarni to‘ldiring.',
      emptyCartRedirect: 'Savat bo‘sh. Rasmiylashtirishdan oldin kitob qo‘shing.',
    },
    confirmation: {
      kicker: 'Buyurtma tasdiqlandi · To‘lov muvaffaqiyatli',
      kickerPending: 'Buyurtma saqlandi · To‘lov kutilmoqda',
      kickerFailed: 'Buyurtma qayd etildi · Test to‘lov rad etildi',
      title: 'Buyurtmangiz uchun rahmat.',
      titlePending: 'Buyurtmangiz test to‘lov tasdig‘ini kutmoqda.',
      titleFailed: 'Test to‘lov rad etildi.',
      subtitle: 'Kitoblaringiz tekshirilmoqda va maxsus himoya qadoqqa joylanmoqda.',
      subtitlePending:
        'Buyurtma va kutilayotgan test to‘lov yozuvi Cloud Firestore’ga saqlandi. Quyida to‘lovni yakunlashingiz mumkin.',
      subtitleFailed:
        'Haqiqiy pul yechilmadi va ombor qoldig‘i o‘zgartirilmadi. Quyida test to‘lovni qayta sinab ko‘rishingiz mumkin.',
      orderNumber: 'Buyurtma raqami',
      date: 'Sana',
      estimatedDelivery: 'Taxminiy yetkazib berish',
      status: 'Buyurtma holati',
      paymentStatusLabel: 'To‘lov holati',
      paymentRefLabel: 'To‘lov kodi',
      inventoryUpdatedLabel: 'To‘lov tasdiqlangach ombor qoldig‘i xavfsiz yangilandi',
      inventoryReservedLabel: 'Ombor qoldig‘i to‘lov muvaffaqiyatli bo‘lgach yangilanadi',
      statusPreparing: 'Tasdiqlandi · Jo‘natishga tayyorlanmoqda',
      shippingTo: 'Yetkazib berish manzili',
      paymentMethod: 'To‘lov usuli',
      itemsOrdered: 'Buyurtma tarkibi',
      retryPaymentTitle: 'Test to‘lovni yakunlash yoki qayta urinish',
      retryPaymentBody:
        'Express serverida jonli qoldiqni qayta tekshiradi va Cloud Firestore’dagi buyurtma hamda to‘lov holatini yangilaydi.',
      completeSimulatedPayment: 'Muvaffaqiyatli to‘lovni simulyatsiya qilish',
      retryAsFailed: 'Rad etilgan to‘lovni simulyatsiya qilish',
      retryingPayment: 'Test to‘lov bajarilmoqda...',
      printReceipt: 'Chekni chop etish',
      viewOrderHistory: 'Buyurtmalar tarixi',
      backToStore: 'Katalogga qaytish',
      notFoundTitle: 'Buyurtma cheki topilmadi',
    },
    orders: {
      title: 'Buyurtmalar va mutolaa ro‘yxati',
      subtitle: 'Cloud Firestore’dagi shaxsiy buyurtmalaringiz, test to‘lov yozuvlari va tanlangan kitoblar.',
      tabOrders: 'Buyurtmalar tarixi',
      tabSaved: 'Mutolaa ro‘yxati',
      noOrdersTitle: 'Hali buyurtmalar yo‘q',
      noOrdersBody: 'Test checkout orqali berilgan buyurtmalar to‘liq cheki bilan shu yerda ko‘rinadi.',
      signInToViewOrders: 'Cloud Firestore’dagi himoyalangan buyurtmalar tarixini ko‘rish uchun tizimga kiring.',
      noSavedTitle: 'Mutolaa ro‘yxati bo‘sh',
      noSavedBody: 'Keyinroq qaytish uchun istalgan kitob sahifasidan nashrni saqlang.',
      viewReceipt: 'Chekni ko‘rish',
      itemsCount: 'ta kitob',
    },
    about: {
      kicker: 'Uyimiz va manifest',
      title: 'Uch tilda jiddiy mutolaa qiluvchilar makoni.',
      lead: 'Toshkentda mustaqil adabiy salon sifatida tashkil etilgan BookVerse Markaziy Osiyo merosini jahon nashriyot madaniyati bilan bog‘laydi.',
      manifestoTitle: 'BookVerse falsafasi',
      manifestoP1:
        'Algoritmik lentalar davrida kitob do‘koni halol intellektual filtr bo‘lishi kerak. Javonimizdagi har bir kitob muharrirlarimiz tomonidan o‘qib chiqilgan va tanlangan.',
      manifestoP2:
        'Jamiyatimiz o‘zbek, rus va ingliz tillarida erkin fikrlaydi. Shu bois Samarqand ilmiy merosi zamonaviy me’morchilik nazariyasi va jahon nasri bilan tabiiy uyg‘unlashadi.',
      pillarsTitle: 'Saralash mezonlari',
      pillar1Title: '01. Tahririy mustaqillik',
      pillar1Desc:
        'Universitet nashriyotlari, mustaqil ustaxonalar va mintaqaviy arxivlarning noyob tirajlarini taqdim etamiz.',
      pillar2Title: '02. Muqova san’ati',
      pillar2Desc:
        'Ip bilan tikilgan bloklar, ko‘zni charchatmaydigan arxiv qog‘ozi va mato muqovalarga ustuvorlik beramiz.',
      pillar3Title: '03. Jonli muloqot',
      pillar3Desc:
        'Toshkentdagi mutolaa zalimizda tarjimonlar bilan uchrashuvlar, taqdimotlar va sokin kechki o‘qishlar o‘tkaziladi.',
      salonTitle: 'Toshkent saloniga tashrif buyuring',
      salonBody:
        'Iliq jez chiroqlar ostida nodir jildlarni varaqlang, filtr-qahvadan bahramand bo‘ling va kuratorlarimiz bilan suhbatlashing.',
      salonAddress: 'Toshkent, Yunusobod tumani, Amir Temur shoh ko‘chasi, 42',
      salonHours: 'Seshanba – Yakshanba, 10:00 – 21:00',
      ctaCatalog: 'Katalogni ko‘rish',
    },
    contact: {
      kicker: 'Tahririyat va nodir kitoblar bo‘limi',
      title: 'Muharrirlarimiz bilan bog‘laning.',
      subtitle:
        'Nodir nashr izlash, shaxsiy kutubxona jamlash yoki buyurtma bo‘yicha savol yo‘llang.',
      formTitle: 'Murojaat yuborish',
      nameLabel: 'Ism va familiya',
      emailLabel: 'Elektron pochta',
      topicLabel: 'Murojaat mavzusi',
      topicGeneral: 'Umumiy savol',
      topicRareBook: 'Nodir kitob izlash',
      topicCorporate: 'Shaxsiy yoki studiya kutubxonasini jamlash',
      topicOrder: 'Buyurtma va yetkazib berish',
      messageLabel: 'Xabar',
      messagePlaceholder: 'Kitob nomi, til afzalligi yoki talabingizni yozing...',
      sendMessage: 'Xabarni yuborish',
      sentTitle: 'Murojaat qabul qilindi',
      sentBody:
        'BookVerse’ga yozganingiz uchun rahmat. Tahririyatimiz bir ish kuni ichida javob beradi.',
      sendAnother: 'Yana xabar yuborish',
      showroomTitle: 'Mutolaa zali va tahririyat',
      addressLabel: 'Salon manzili',
      hoursLabel: 'Ish vaqti',
      emailContactLabel: 'Tahririyat pochtasi',
      phoneLabel: 'Telefon',
      faqTitle: 'Ko‘p so‘raladigan savollar',
    },
    footer: {
      description:
        'O‘zbek, rus va ingliz tillaridagi mato muqovali nashrlar, meros tadqiqotlari va zamonaviy adabiyot saloni.',
      colExplore: 'Sahifalar',
      colCollections: 'To‘plamlar',
      colService: 'Xizmatlar',
      readingListAndOrders: 'Buyurtmalar va ro‘yxat',
      showroomLine: 'Toshkent saloni · Amir Temur shoh ko‘chasi, 42',
      rights: '© 2026 BookVerse Editorial House. Barcha huquqlar himoyalangan.',
      languageLabel: 'Til',
    },
    toast: {
      addedToBag: 'Savatga qo‘shildi',
      removedFromBag: 'Savatdan olib tashlandi',
      savedBook: 'Mutolaa ro‘yxatiga saqlandi',
      removedSaved: 'Ro‘yxatdan olib tashlandi',
      demoFilled: 'Demo ma’lumotlar to‘ldirildi',
    },
    notFound: {
      title: 'Sahifa topilmadi',
      body: 'So‘ralgan sahifa yoki kitob javoni arxivimizda mavjud emas.',
      backHome: 'Bosh sahifaga qaytish',
    },
  },
};
