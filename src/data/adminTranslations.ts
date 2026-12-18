import type { Locale, OrderStatus, PaymentStatus } from '../types/book';

export interface AdminTranslations {
  nav: {
    signIn: string;
    account: string;
    profile: string;
    admin: string;
    signOut: string;
  };
  auth: {
    kicker: string;
    signInTitle: string;
    registerTitle: string;
    resetTitle: string;
    subtitle: string;
    tabSignIn: string;
    tabRegister: string;
    tabReset: string;
    continueWithGoogle: string;
    orDivider: string;
    displayName: string;
    email: string;
    password: string;
    submitSignIn: string;
    submitRegister: string;
    submitReset: string;
    forgotPassword: string;
    resetSent: string;
    alreadySignedIn: string;
    goToProfile: string;
    goToAdmin: string;
    emailAuthNotEnabledHint: string;
    processing: string;
  };
  profile: {
    kicker: string;
    title: string;
    subtitle: string;
    avatarSection: string;
    uploadAvatar: string;
    uploading: string;
    avatarHint: string;
    avatarUpdated: string;
    personalInfo: string;
    displayName: string;
    email: string;
    phone: string;
    country: string;
    city: string;
    address: string;
    postalCode: string;
    saveChanges: string;
    saving: string;
    savedMessage: string;
    roleLabel: string;
    roleAdmin: string;
    roleCustomer: string;
    emailVerified: string;
    emailUnverified: string;
    quickLinks: string;
    viewOrders: string;
    openAdminPanel: string;
    signOutButton: string;
    signInRequiredTitle: string;
    signInRequiredBody: string;
    telegram: {
      sectionTitle: string;
      subtitle: string;
      linkedBadge: string;
      notLinkedBadge: string;
      chatIdLabel: string;
      generateCode: string;
      generating: string;
      copyCommand: string;
      copied: string;
      openInTelegram: string;
      expiresHint: string;
      refreshStatus: string;
      unlinkButton: string;
      unlinking: string;
      unlinkedToast: string;
      codeGeneratedToast: string;
      commandsHint: string;
    };
  };
  admin: {
    kicker: string;
    title: string;
    subtitle: string;
    tabs: {
      dashboard: string;
      books: string;
      categories: string;
      orders: string;
      users: string;
    };
    accessDeniedTitle: string;
    accessDeniedBody: string;
    signInAsAdmin: string;
    verifyingAccess: string;
    backendVerified: string;
    backendUnverified: string;
    refreshData: string;
    dashboard: {
      totalBooks: string;
      publishedBooks: string;
      totalUsers: string;
      totalOrders: string;
      simulatedRevenue: string;
      salesByCategory: string;
      orderStatusBreakdown: string;
      recentOrders: string;
      noOrdersYet: string;
      seedTitle: string;
      seedBody: string;
      seedButton: string;
      seeding: string;
      seedSuccess: string;
      catalogSourceFirestore: string;
      catalogSourceSeed: string;
      unitsSold: string;
    };
    books: {
      heading: string;
      addBook: string;
      editBook: string;
      searchPlaceholder: string;
      tableTitle: string;
      tableCategory: string;
      tablePrice: string;
      tableStock: string;
      tableStatus: string;
      tableActions: string;
      published: string;
      draft: string;
      featured: string;
      inStock: string;
      outOfStock: string;
      deleteConfirm: string;
      bookSaved: string;
      bookDeleted: string;
      coverUploadLabel: string;
      coverUploadHint: string;
      coverUrlLabel: string;
      uploadCoverBtn: string;
      uploadingCover: string;
      slugLabel: string;
      categoryLabel: string;
      languageLabel: string;
      priceLabel: string;
      stockLabel: string;
      isbnLabel: string;
      pagesLabel: string;
      yearLabel: string;
      dimensionsLabel: string;
      titleEn: string;
      titleRu: string;
      titleUz: string;
      subtitleEn: string;
      subtitleRu: string;
      subtitleUz: string;
      authorEn: string;
      authorRu: string;
      authorUz: string;
      synopsisEn: string;
      synopsisRu: string;
      synopsisUz: string;
      publishToggle: string;
      featuredToggle: string;
      saveBook: string;
      cancel: string;
    };
    categories: {
      heading: string;
      addCategory: string;
      editCategory: string;
      slugLabel: string;
      orderLabel: string;
      nameEn: string;
      nameRu: string;
      nameUz: string;
      descEn: string;
      descRu: string;
      descUz: string;
      publishedToggle: string;
      saveCategory: string;
      categorySaved: string;
      categoryDeleted: string;
      deleteConfirm: string;
      booksCount: string;
    };
    orders: {
      heading: string;
      filterAll: string;
      orderNumber: string;
      customer: string;
      date: string;
      total: string;
      orderStatus: string;
      paymentStatus: string;
      actions: string;
      inspect: string;
      detailsTitle: string;
      updateOrder: string;
      orderUpdated: string;
      shippingInfo: string;
      itemsList: string;
      estimatedDelivery: string;
      simulatedNotice: string;
      close: string;
    };
    users: {
      heading: string;
      name: string;
      email: string;
      role: string;
      location: string;
      joined: string;
      actions: string;
      promoteToAdmin: string;
      demoteToCustomer: string;
      currentUserTag: string;
      bootstrappedTag: string;
      roleUpdated: string;
      securityNote: string;
    };
    orderStatuses: Record<OrderStatus, string>;
    paymentStatuses: Record<PaymentStatus, string>;
  };
}

export const ADMIN_TRANSLATIONS: Record<Locale, AdminTranslations> = {
  en: {
    nav: {
      signIn: 'Sign In',
      account: 'Account',
      profile: 'Profile',
      admin: 'Admin',
      signOut: 'Sign Out',
    },
    auth: {
      kicker: 'BookVerse Reader Account',
      signInTitle: 'Sign in to BookVerse',
      registerTitle: 'Create your reader account',
      resetTitle: 'Reset your password',
      subtitle: 'Sync your bag, saved reading list, and order receipts across devices via Firebase.',
      tabSignIn: 'Sign In',
      tabRegister: 'Register',
      tabReset: 'Reset',
      continueWithGoogle: 'Continue with Google',
      orDivider: 'or use email and password',
      displayName: 'Full name',
      email: 'Email address',
      password: 'Password (min. 6 characters)',
      submitSignIn: 'Sign In',
      submitRegister: 'Create Account',
      submitReset: 'Send Reset Email',
      forgotPassword: 'Forgot password?',
      resetSent: 'Password reset link sent. Please check your inbox.',
      alreadySignedIn: 'You are signed in as',
      goToProfile: 'Open Profile',
      goToAdmin: 'Open Admin Panel',
      emailAuthNotEnabledHint:
        'Enable Email/Password sign-in in Firebase Console (Authentication → Sign-in method) or use Google Sign-In.',
      processing: 'Processing…',
    },
    profile: {
      kicker: 'Reader Profile',
      title: 'Your BookVerse Account',
      subtitle: 'Manage your contact details, default shipping address, and optional profile portrait.',
      avatarSection: 'Profile Portrait',
      uploadAvatar: 'Upload Photo',
      uploading: 'Uploading…',
      avatarHint: 'JPEG, PNG, or WebP · max 2 MB · stored in Firebase Storage',
      avatarUpdated: 'Profile photo updated.',
      personalInfo: 'Personal & Shipping Details',
      displayName: 'Full name',
      email: 'Email address',
      phone: 'Phone number',
      country: 'Country',
      city: 'City',
      address: 'Street address',
      postalCode: 'Postal code',
      saveChanges: 'Save Profile',
      saving: 'Saving…',
      savedMessage: 'Profile details saved to Cloud Firestore.',
      roleLabel: 'Account role',
      roleAdmin: 'Administrator',
      roleCustomer: 'Reader',
      emailVerified: 'Verified email',
      emailUnverified: 'Unverified email',
      quickLinks: 'Account Shortcuts',
      viewOrders: 'Order History & Saved List',
      openAdminPanel: 'BookVerse Admin Panel',
      signOutButton: 'Sign Out',
      signInRequiredTitle: 'Sign in to view your profile',
      signInRequiredBody:
        'Access your saved reading list, order receipts, and shipping details across devices.',
      telegram: {
        sectionTitle: 'Telegram Bot & Order Alerts',
        subtitle:
          'Link your Telegram chat to view your BookVerse orders with /orders and receive instant status updates.',
        linkedBadge: 'Connected',
        notLinkedBadge: 'Not linked',
        chatIdLabel: 'Chat ID',
        generateCode: 'Generate Link Code',
        generating: 'Generating…',
        copyCommand: 'Copy Command',
        copied: 'Copied',
        openInTelegram: 'Open in Telegram',
        expiresHint: 'One-time code valid for 15 minutes. Send the command above to the BookVerse bot.',
        refreshStatus: 'Check Link Status',
        unlinkButton: 'Disconnect Telegram',
        unlinking: 'Disconnecting…',
        unlinkedToast: 'Telegram chat disconnected from your account.',
        codeGeneratedToast: 'One-time Telegram link code created.',
        commandsHint: 'Bot commands: /start · /help · /catalog · /orders · /contact',
      },
    },
    admin: {
      kicker: 'BookVerse Editorial Administration',
      title: 'Admin Console',
      subtitle: 'Manage editions, categories, simulated orders, and user roles backed by Firebase.',
      tabs: {
        dashboard: 'Dashboard',
        books: 'Books',
        categories: 'Categories',
        orders: 'Orders',
        users: 'Users',
      },
      accessDeniedTitle: 'Administrator Authorization Required',
      accessDeniedBody:
        'This section is protected by Firebase Security Rules and backend Firebase Admin SDK token verification. Sign in with an authorized administrator account.',
      signInAsAdmin: 'Sign in with Admin Account',
      verifyingAccess: 'Verifying administrator credentials…',
      backendVerified: 'Backend Admin SDK Verified',
      backendUnverified: 'Firestore Rules Authorized',
      refreshData: 'Refresh',
      dashboard: {
        totalBooks: 'Total Books',
        publishedBooks: 'published in catalog',
        totalUsers: 'Registered Users',
        totalOrders: 'Total Orders',
        simulatedRevenue: 'Simulated Revenue',
        salesByCategory: 'Simulated Revenue by Category',
        orderStatusBreakdown: 'Orders by Status',
        recentOrders: 'Recent Orders',
        noOrdersYet: 'No orders recorded in Firestore yet. Place a test order in checkout to populate analytics.',
        seedTitle: 'Initialize Firestore Catalog',
        seedBody:
          'Insert all 6 multilingual categories and 20 curated BookVerse editions into Cloud Firestore (idempotent — skips existing IDs).',
        seedButton: 'Seed 6 Categories & 20 Books',
        seeding: 'Seeding Firestore…',
        seedSuccess: 'Catalog synchronized to Cloud Firestore.',
        catalogSourceFirestore: 'Live Cloud Firestore Catalog',
        catalogSourceSeed: 'Local Seed Fallback (Firestore Empty)',
        unitsSold: 'units',
      },
      books: {
        heading: 'Book Editions',
        addBook: 'New Book',
        editBook: 'Edit Book',
        searchPlaceholder: 'Search by title, author, or ISBN…',
        tableTitle: 'Edition',
        tableCategory: 'Category',
        tablePrice: 'Price',
        tableStock: 'Stock',
        tableStatus: 'Status',
        tableActions: 'Actions',
        published: 'Published',
        draft: 'Draft',
        featured: 'Featured',
        inStock: 'In stock',
        outOfStock: 'Out of stock',
        deleteConfirm: 'Delete this book permanently from Cloud Firestore?',
        bookSaved: 'Book saved to Cloud Firestore.',
        bookDeleted: 'Book deleted from Cloud Firestore.',
        coverUploadLabel: 'Book Cover Image (Firebase Storage)',
        coverUploadHint: 'JPEG, PNG, or WebP · max 5 MB',
        coverUrlLabel: 'Or external / asset cover URL',
        uploadCoverBtn: 'Upload Cover',
        uploadingCover: 'Uploading…',
        slugLabel: 'URL Slug',
        categoryLabel: 'Category',
        languageLabel: 'Primary Language',
        priceLabel: 'Base Price (USD)',
        stockLabel: 'Stock Quantity',
        isbnLabel: 'ISBN',
        pagesLabel: 'Pages',
        yearLabel: 'Published Year',
        dimensionsLabel: 'Dimensions',
        titleEn: 'Title (EN)',
        titleRu: 'Title (RU)',
        titleUz: 'Title (UZ)',
        subtitleEn: 'Subtitle (EN)',
        subtitleRu: 'Subtitle (RU)',
        subtitleUz: 'Subtitle (UZ)',
        authorEn: 'Author (EN)',
        authorRu: 'Author (RU)',
        authorUz: 'Author (UZ)',
        synopsisEn: 'Synopsis (EN)',
        synopsisRu: 'Synopsis (RU)',
        synopsisUz: 'Synopsis (UZ)',
        publishToggle: 'Published in storefront',
        featuredToggle: 'Featured on homepage',
        saveBook: 'Save Book',
        cancel: 'Cancel',
      },
      categories: {
        heading: 'Catalog Categories',
        addCategory: 'New Category',
        editCategory: 'Edit Category',
        slugLabel: 'Slug',
        orderLabel: 'Display Order',
        nameEn: 'Name (EN)',
        nameRu: 'Name (RU)',
        nameUz: 'Name (UZ)',
        descEn: 'Description (EN)',
        descRu: 'Description (RU)',
        descUz: 'Description (UZ)',
        publishedToggle: 'Visible in catalog',
        saveCategory: 'Save Category',
        categorySaved: 'Category saved to Cloud Firestore.',
        categoryDeleted: 'Category deleted.',
        deleteConfirm: 'Delete this category permanently?',
        booksCount: 'books',
      },
      orders: {
        heading: 'Simulated Orders & Payments',
        filterAll: 'All statuses',
        orderNumber: 'Order #',
        customer: 'Customer',
        date: 'Date',
        total: 'Total',
        orderStatus: 'Fulfillment',
        paymentStatus: 'Simulated Payment',
        actions: 'Details',
        inspect: 'Manage',
        detailsTitle: 'Order Management',
        updateOrder: 'Update Order Status',
        orderUpdated: 'Order and simulated payment status updated.',
        shippingInfo: 'Recipient & Delivery',
        itemsList: 'Ordered Editions',
        estimatedDelivery: 'Estimated Delivery',
        simulatedNotice: 'Test-only payment record — no real financial transaction occurred.',
        close: 'Close',
      },
      users: {
        heading: 'Registered Users & Access Control',
        name: 'Reader',
        email: 'Email',
        role: 'Role',
        location: 'City',
        joined: 'Joined',
        actions: 'Role Control',
        promoteToAdmin: 'Grant Admin',
        demoteToCustomer: 'Revoke Admin',
        currentUserTag: 'Current session',
        bootstrappedTag: 'Primary admin',
        roleUpdated: 'User role updated in Cloud Firestore.',
        securityNote:
          'Role changes update both /users/{uid} and /admins/{uid} atomically. Users can never promote themselves; Firestore Security Rules and backend validation enforce admin authorization.',
      },
      orderStatuses: {
        pending: 'Pending',
        confirmed: 'Confirmed',
        preparing: 'Preparing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
      },
      paymentStatuses: {
        pending: 'Pending',
        successful: 'Successful',
        failed: 'Failed',
        refunded: 'Refunded',
      },
    },
  },
  ru: {
    nav: {
      signIn: 'Войти',
      account: 'Аккаунт',
      profile: 'Профиль',
      admin: 'Админ',
      signOut: 'Выйти',
    },
    auth: {
      kicker: 'Аккаунт читателя BookVerse',
      signInTitle: 'Вход в BookVerse',
      registerTitle: 'Регистрация аккаунта',
      resetTitle: 'Восстановление пароля',
      subtitle: 'Синхронизируйте корзину, список чтения и заказы между устройствами через Firebase.',
      tabSignIn: 'Вход',
      tabRegister: 'Регистрация',
      tabReset: 'Сброс',
      continueWithGoogle: 'Войти через Google',
      orDivider: 'или по email и паролю',
      displayName: 'Имя и фамилия',
      email: 'Электронная почта',
      password: 'Пароль (мин. 6 символов)',
      submitSignIn: 'Войти',
      submitRegister: 'Создать аккаунт',
      submitReset: 'Отправить ссылку',
      forgotPassword: 'Забыли пароль?',
      resetSent: 'Письмо для сброса пароля отправлено. Проверьте почту.',
      alreadySignedIn: 'Вы вошли как',
      goToProfile: 'Открыть профиль',
      goToAdmin: 'Панель администратора',
      emailAuthNotEnabledHint:
        'Включите Email/Password в Firebase Console (Authentication → Sign-in method) или войдите через Google.',
      processing: 'Выполняется…',
    },
    profile: {
      kicker: 'Профиль читателя',
      title: 'Ваш аккаунт BookVerse',
      subtitle: 'Управляйте контактами, адресом доставки по умолчанию и фотографией профиля.',
      avatarSection: 'Фотография профиля',
      uploadAvatar: 'Загрузить фото',
      uploading: 'Загрузка…',
      avatarHint: 'JPEG, PNG или WebP · до 2 МБ · хранится в Firebase Storage',
      avatarUpdated: 'Фотография профиля обновлена.',
      personalInfo: 'Личные данные и доставка',
      displayName: 'Имя и фамилия',
      email: 'Электронная почта',
      phone: 'Телефон',
      country: 'Страна',
      city: 'Город',
      address: 'Адрес доставки',
      postalCode: 'Почтовый индекс',
      saveChanges: 'Сохранить профиль',
      saving: 'Сохранение…',
      savedMessage: 'Данные профиля сохранены в Cloud Firestore.',
      roleLabel: 'Роль аккаунта',
      roleAdmin: 'Администратор',
      roleCustomer: 'Читатель',
      emailVerified: 'Email подтверждён',
      emailUnverified: 'Email не подтверждён',
      quickLinks: 'Быстрые переходы',
      viewOrders: 'Заказы и список чтения',
      openAdminPanel: 'Панель администратора BookVerse',
      signOutButton: 'Выйти из аккаунта',
      signInRequiredTitle: 'Войдите для просмотра профиля',
      signInRequiredBody:
        'Получите доступ к сохранённому списку книг, заказам и настройкам доставки.',
      telegram: {
        sectionTitle: 'Telegram-бот и уведомления',
        subtitle:
          'Привяжите Telegram, чтобы смотреть заказы командой /orders и получать уведомления об изменении статуса.',
        linkedBadge: 'Подключён',
        notLinkedBadge: 'Не привязан',
        chatIdLabel: 'ID чата',
        generateCode: 'Создать код привязки',
        generating: 'Создание…',
        copyCommand: 'Скопировать команду',
        copied: 'Скопировано',
        openInTelegram: 'Открыть в Telegram',
        expiresHint: 'Одноразовый код действует 15 минут. Отправьте эту команду боту BookVerse.',
        refreshStatus: 'Проверить статус',
        unlinkButton: 'Отключить Telegram',
        unlinking: 'Отключение…',
        unlinkedToast: 'Telegram-чат отвязан от вашего аккаунта.',
        codeGeneratedToast: 'Одноразовый код привязки Telegram создан.',
        commandsHint: 'Команды бота: /start · /help · /catalog · /orders · /contact',
      },
    },
    admin: {
      kicker: 'Администрирование BookVerse',
      title: 'Панель администратора',
      subtitle: 'Управление изданиями, категориями, тестовыми заказами и ролями на базе Firebase.',
      tabs: {
        dashboard: 'Дашборд',
        books: 'Книги',
        categories: 'Категории',
        orders: 'Заказы',
        users: 'Пользователи',
      },
      accessDeniedTitle: 'Требуются права администратора',
      accessDeniedBody:
        'Раздел защищён Firebase Security Rules и проверкой токена через Firebase Admin SDK на сервере. Войдите под учётной записью администратора.',
      signInAsAdmin: 'Войти как администратор',
      verifyingAccess: 'Проверка прав администратора…',
      backendVerified: 'Проверено Firebase Admin SDK',
      backendUnverified: 'Подтверждено Firestore Rules',
      refreshData: 'Обновить',
      dashboard: {
        totalBooks: 'Всего книг',
        publishedBooks: 'опубликовано в каталоге',
        totalUsers: 'Пользователи',
        totalOrders: 'Всего заказов',
        simulatedRevenue: 'Тестовая выручка',
        salesByCategory: 'Тестовые продажи по категориям',
        orderStatusBreakdown: 'Заказы по статусам',
        recentOrders: 'Последние заказы',
        noOrdersYet: 'В Firestore пока нет заказов. Оформите тестовый заказ, чтобы увидеть статистику.',
        seedTitle: 'Инициализация каталога Firestore',
        seedBody:
          'Добавит 6 мультиязычных категорий и 20 изданий BookVerse в Cloud Firestore (существующие записи не перезаписываются).',
        seedButton: 'Загрузить 6 категорий и 20 книг',
        seeding: 'Загрузка в Firestore…',
        seedSuccess: 'Каталог синхронизирован с Cloud Firestore.',
        catalogSourceFirestore: 'Активный каталог Cloud Firestore',
        catalogSourceSeed: 'Локальный резервный каталог (Firestore пуст)',
        unitsSold: 'шт.',
      },
      books: {
        heading: 'Управление книгами',
        addBook: 'Новая книга',
        editBook: 'Редактировать книгу',
        searchPlaceholder: 'Поиск по названию, автору или ISBN…',
        tableTitle: 'Издание',
        tableCategory: 'Категория',
        tablePrice: 'Цена',
        tableStock: 'Остаток',
        tableStatus: 'Статус',
        tableActions: 'Действия',
        published: 'Опубликовано',
        draft: 'Черновик',
        featured: 'Избранное',
        inStock: 'В наличии',
        outOfStock: 'Нет в наличии',
        deleteConfirm: 'Удалить эту книгу безвозвратно из Cloud Firestore?',
        bookSaved: 'Книга сохранена в Cloud Firestore.',
        bookDeleted: 'Книга удалена из Cloud Firestore.',
        coverUploadLabel: 'Обложка книги (Firebase Storage)',
        coverUploadHint: 'JPEG, PNG или WebP · макс. 5 МБ',
        coverUrlLabel: 'Или URL обложки',
        uploadCoverBtn: 'Загрузить обложку',
        uploadingCover: 'Загрузка…',
        slugLabel: 'URL Slug',
        categoryLabel: 'Категория',
        languageLabel: 'Основной язык',
        priceLabel: 'Базовая цена (USD)',
        stockLabel: 'Количество на складе',
        isbnLabel: 'ISBN',
        pagesLabel: 'Страниц',
        yearLabel: 'Год издания',
        dimensionsLabel: 'Формат (мм)',
        titleEn: 'Название (EN)',
        titleRu: 'Название (RU)',
        titleUz: 'Название (UZ)',
        subtitleEn: 'Подзаголовок (EN)',
        subtitleRu: 'Подзаголовок (RU)',
        subtitleUz: 'Подзаголовок (UZ)',
        authorEn: 'Автор (EN)',
        authorRu: 'Автор (RU)',
        authorUz: 'Автор (UZ)',
        synopsisEn: 'Описание (EN)',
        synopsisRu: 'Описание (RU)',
        synopsisUz: 'Описание (UZ)',
        publishToggle: 'Опубликовано в витрине',
        featuredToggle: 'Показывать на главной',
        saveBook: 'Сохранить книгу',
        cancel: 'Отмена',
      },
      categories: {
        heading: 'Управление категориями',
        addCategory: 'Новая категория',
        editCategory: 'Редактировать категорию',
        slugLabel: 'Slug',
        orderLabel: 'Порядок сортировки',
        nameEn: 'Название (EN)',
        nameRu: 'Название (RU)',
        nameUz: 'Название (UZ)',
        descEn: 'Описание (EN)',
        descRu: 'Описание (RU)',
        descUz: 'Описание (UZ)',
        publishedToggle: 'Показывать в каталоге',
        saveCategory: 'Сохранить категорию',
        categorySaved: 'Категория сохранена в Cloud Firestore.',
        categoryDeleted: 'Категория удалена.',
        deleteConfirm: 'Удалить эту категорию безвозвратно?',
        booksCount: 'книг',
      },
      orders: {
        heading: 'Тестовые заказы и оплаты',
        filterAll: 'Все статусы',
        orderNumber: 'Заказ №',
        customer: 'Покупатель',
        date: 'Дата',
        total: 'Сумма',
        orderStatus: 'Статус заказа',
        paymentStatus: 'Тестовая оплата',
        actions: 'Детали',
        inspect: 'Управлять',
        detailsTitle: 'Управление заказом',
        updateOrder: 'Сохранить статусы',
        orderUpdated: 'Статусы заказа и тестовой оплаты обновлены.',
        shippingInfo: 'Получатель и доставка',
        itemsList: 'Состав заказа',
        estimatedDelivery: 'Ожидаемая доставка',
        simulatedNotice: 'Тестовая запись оплаты — реальная транзакция не проводилась.',
        close: 'Закрыть',
      },
      users: {
        heading: 'Пользователи и управление ролями',
        name: 'Читатель',
        email: 'Email',
        role: 'Роль',
        location: 'Город',
        joined: 'Регистрация',
        actions: 'Роль',
        promoteToAdmin: 'Сделать админом',
        demoteToCustomer: 'Снять права',
        currentUserTag: 'Текущая сессия',
        bootstrappedTag: 'Главный админ',
        roleUpdated: 'Роль пользователя обновлена в Cloud Firestore.',
        securityNote:
          'Смена роли атомарно обновляет /users/{uid} и /admins/{uid}. Пользователи не могут самостоятельно назначить себе роль администратора.',
      },
      orderStatuses: {
        pending: 'Ожидает',
        confirmed: 'Подтверждён',
        preparing: 'Собирается',
        shipped: 'Отправлен',
        delivered: 'Доставлен',
        cancelled: 'Отменён',
      },
      paymentStatuses: {
        pending: 'Ожидает оплаты',
        successful: 'Оплачено (тест)',
        failed: 'Ошибка оплаты',
        refunded: 'Возврат (тест)',
      },
    },
  },
  uz: {
    nav: {
      signIn: 'Kirish',
      account: 'Hisob',
      profile: 'Profil',
      admin: 'Admin',
      signOut: 'Chiqish',
    },
    auth: {
      kicker: 'BookVerse kitobxon hisobi',
      signInTitle: 'BookVerse hisobiga kirish',
      registerTitle: 'Yangi hisob yaratish',
      resetTitle: 'Parolni tiklash',
      subtitle: 'Savat, saqlangan kitoblar va buyurtmalarni Firebase orqali barcha qurilmalarda sinxronlang.',
      tabSignIn: 'Kirish',
      tabRegister: 'Ro‘yxatdan o‘tish',
      tabReset: 'Tiklash',
      continueWithGoogle: 'Google orqali davom etish',
      orDivider: 'yoki email va parol orqali',
      displayName: 'Ism va familiya',
      email: 'Elektron pochta',
      password: 'Parol (kamida 6 belgi)',
      submitSignIn: 'Kirish',
      submitRegister: 'Hisob yaratish',
      submitReset: 'Tiklash havolasini yuborish',
      forgotPassword: 'Parolni unutdingizmi?',
      resetSent: 'Parolni tiklash havolasi yuborildi. Pochtangizni tekshiring.',
      alreadySignedIn: 'Siz quyidagi hisob bilan kirgansiz:',
      goToProfile: 'Profilni ochish',
      goToAdmin: 'Admin panelini ochish',
      emailAuthNotEnabledHint:
        'Firebase Console (Authentication → Sign-in method) bo‘limida Email/Password usulini yoqing yoki Google orqali kiring.',
      processing: 'Bajarilmoqda…',
    },
    profile: {
      kicker: 'Kitobxon profili',
      title: 'BookVerse shaxsiy hisobingiz',
      subtitle: 'Aloqa ma’lumotlari, standart yetkazib berish manzili va profil suratini boshqaring.',
      avatarSection: 'Profil surati',
      uploadAvatar: 'Surat yuklash',
      uploading: 'Yuklanmoqda…',
      avatarHint: 'JPEG, PNG yoki WebP · maks. 2 MB · Firebase Storage’da saqlanadi',
      avatarUpdated: 'Profil surati yangilandi.',
      personalInfo: 'Shaxsiy va yetkazib berish ma’lumotlari',
      displayName: 'Ism va familiya',
      email: 'Elektron pochta',
      phone: 'Telefon raqami',
      country: 'Mamlakat',
      city: 'Shahar',
      address: 'Ko‘cha va uy manzili',
      postalCode: 'Pochta indeksi',
      saveChanges: 'Profilni saqlash',
      saving: 'Saqlanmoqda…',
      savedMessage: 'Profil ma’lumotlari Cloud Firestore’ga saqlandi.',
      roleLabel: 'Hisob roli',
      roleAdmin: 'Administrator',
      roleCustomer: 'Kitobxon',
      emailVerified: 'Email tasdiqlangan',
      emailUnverified: 'Email tasdiqlanmagan',
      quickLinks: 'Tezkor bo‘limlar',
      viewOrders: 'Buyurtmalar va saqlangan kitoblar',
      openAdminPanel: 'BookVerse Admin Paneli',
      signOutButton: 'Hisobdan chiqish',
      signInRequiredTitle: 'Profilni ko‘rish uchun tizimga kiring',
      signInRequiredBody:
        'Saqlangan kitoblar ro‘yxati, buyurtma cheklari va manzillaringizga kiring.',
      telegram: {
        sectionTitle: 'Telegram bot va xabarnomalar',
        subtitle:
          'Buyurtmalaringizni /orders orqali ko‘rish va holat o‘zgarishi haqida xabar olish uchun Telegram hisobingizni ulang.',
        linkedBadge: 'Ulangan',
        notLinkedBadge: 'Ulanmagan',
        chatIdLabel: 'Chat ID',
        generateCode: 'Ulash kodini yaratish',
        generating: 'Yaratilmoqda…',
        copyCommand: 'Buyruqni nusxalash',
        copied: 'Nusxalandi',
        openInTelegram: 'Telegram’da ochish',
        expiresHint: 'Bir martalik kod 15 daqiqa amal qiladi. Yuqoridagi buyruqni BookVerse botiga yuboring.',
        refreshStatus: 'Holatni tekshirish',
        unlinkButton: 'Telegram’ni uzish',
        unlinking: 'Uzilmoqda…',
        unlinkedToast: 'Telegram chat hisobingizdan uzildi.',
        codeGeneratedToast: 'Bir martalik Telegram ulash kodi yaratildi.',
        commandsHint: 'Bot buyruqlari: /start · /help · /catalog · /orders · /contact',
      },
    },
    admin: {
      kicker: 'BookVerse boshqaruv tizimi',
      title: 'Administrator paneli',
      subtitle: 'Nashrlar, toifalar, test buyurtmalari va foydalanuvchi rollarini Firebase orqali boshqaring.',
      tabs: {
        dashboard: 'Bosh sahifa',
        books: 'Kitoblar',
        categories: 'Toifalar',
        orders: 'Buyurtmalar',
        users: 'Foydalanuvchilar',
      },
      accessDeniedTitle: 'Administrator ruxsati talab qilinadi',
      accessDeniedBody:
        'Ushbu bo‘lim Firebase Security Rules va serverdagi Firebase Admin SDK token tekshiruvi bilan himoyalangan. Administrator hisobi bilan kiring.',
      signInAsAdmin: 'Admin hisobi bilan kirish',
      verifyingAccess: 'Administrator huquqlari tekshirilmoqda…',
      backendVerified: 'Firebase Admin SDK tasdiqlangan',
      backendUnverified: 'Firestore Rules tasdiqlangan',
      refreshData: 'Yangilash',
      dashboard: {
        totalBooks: 'Jami kitoblar',
        publishedBooks: 'katalogda chop etilgan',
        totalUsers: 'Foydalanuvchilar',
        totalOrders: 'Jami buyurtmalar',
        simulatedRevenue: 'Test tushumi',
        salesByCategory: 'Toifalar bo‘yicha test savdosi',
        orderStatusBreakdown: 'Holat bo‘yicha buyurtmalar',
        recentOrders: 'So‘nggi buyurtmalar',
        noOrdersYet: 'Firestore’da hali buyurtmalar yo‘q. Statistikani ko‘rish uchun test buyurtma bering.',
        seedTitle: 'Firestore katalogini boshlash',
        seedBody:
          'Cloud Firestore’ga 6 ta ko‘p tilli toifa va 20 ta BookVerse nashrini kiritadi (mavjud ID’lar saqlanib qoladi).',
        seedButton: '6 toifa va 20 kitobni yuklash',
        seeding: 'Firestore’ga yuklanmoqda…',
        seedSuccess: 'Katalog Cloud Firestore bilan sinxronlandi.',
        catalogSourceFirestore: 'Jonli Cloud Firestore katalogi',
        catalogSourceSeed: 'Mahalliy zaxira katalogi (Firestore bo‘sh)',
        unitsSold: 'dona',
      },
      books: {
        heading: 'Kitob nashrlari',
        addBook: 'Yangi kitob',
        editBook: 'Kitobni tahrirlash',
        searchPlaceholder: 'Nomi, muallif yoki ISBN bo‘yicha qidirish…',
        tableTitle: 'Nashr',
        tableCategory: 'Toifa',
        tablePrice: 'Narx',
        tableStock: 'Zaxira',
        tableStatus: 'Holat',
        tableActions: 'Amallar',
        published: 'Chop etilgan',
        draft: 'Qoralama',
        featured: 'Tanlangan',
        inStock: 'Mavjud',
        outOfStock: 'Tugagan',
        deleteConfirm: 'Ushbu kitob Cloud Firestore’dan butunlay o‘chirilsinmi?',
        bookSaved: 'Kitob Cloud Firestore’ga saqlandi.',
        bookDeleted: 'Kitob Cloud Firestore’dan o‘chirildi.',
        coverUploadLabel: 'Kitob muqovasi (Firebase Storage)',
        coverUploadHint: 'JPEG, PNG yoki WebP · maks. 5 MB',
        coverUrlLabel: 'Yoki muqova URL manzili',
        uploadCoverBtn: 'Muqova yuklash',
        uploadingCover: 'Yuklanmoqda…',
        slugLabel: 'URL Slug',
        categoryLabel: 'Toifa',
        languageLabel: 'Asosiy til',
        priceLabel: 'Asosiy narx (USD)',
        stockLabel: 'Ombordagi soni',
        isbnLabel: 'ISBN',
        pagesLabel: 'Sahifalar',
        yearLabel: 'Nashr yili',
        dimensionsLabel: 'O‘lchami',
        titleEn: 'Nomi (EN)',
        titleRu: 'Nomi (RU)',
        titleUz: 'Nomi (UZ)',
        subtitleEn: 'Qo‘shimcha nom (EN)',
        subtitleRu: 'Qo‘shimcha nom (RU)',
        subtitleUz: 'Qo‘shimcha nom (UZ)',
        authorEn: 'Muallif (EN)',
        authorRu: 'Muallif (RU)',
        authorUz: 'Muallif (UZ)',
        synopsisEn: 'Tavsif (EN)',
        synopsisRu: 'Tavsif (RU)',
        synopsisUz: 'Tavsif (UZ)',
        publishToggle: 'Do‘konda ko‘rsatish',
        featuredToggle: 'Bosh sahifada ajratib ko‘rsatish',
        saveBook: 'Kitobni saqlash',
        cancel: 'Bekor qilish',
      },
      categories: {
        heading: 'Katalog toifalari',
        addCategory: 'Yangi toifa',
        editCategory: 'Toifani tahrirlash',
        slugLabel: 'Slug',
        orderLabel: 'Tartib raqami',
        nameEn: 'Nomi (EN)',
        nameRu: 'Nomi (RU)',
        nameUz: 'Nomi (UZ)',
        descEn: 'Tavsif (EN)',
        descRu: 'Tavsif (RU)',
        descUz: 'Tavsif (UZ)',
        publishedToggle: 'Katalogda ko‘rsatish',
        saveCategory: 'Toifani saqlash',
        categorySaved: 'Toifa Cloud Firestore’ga saqlandi.',
        categoryDeleted: 'Toifa o‘chirildi.',
        deleteConfirm: 'Ushbu toifa butunlay o‘chirilsinmi?',
        booksCount: 'kitob',
      },
      orders: {
        heading: 'Test buyurtmalar va to‘lovlar',
        filterAll: 'Barcha holatlar',
        orderNumber: 'Buyurtma №',
        customer: 'Mijoz',
        date: 'Sana',
        total: 'Jami',
        orderStatus: 'Holat',
        paymentStatus: 'Test to‘lovi',
        actions: 'Tafsilot',
        inspect: 'Boshqarish',
        detailsTitle: 'Buyurtmani boshqarish',
        updateOrder: 'Holatni yangilash',
        orderUpdated: 'Buyurtma va test to‘lovi holati yangilandi.',
        shippingInfo: 'Qabul qiluvchi va manzil',
        itemsList: 'Buyurtmadagi kitoblar',
        estimatedDelivery: 'Taxminiy yetkazish',
        simulatedNotice: 'Faqat test to‘lov yozuvi — haqiqiy moliyaviy operatsiya amalga oshirilmagan.',
        close: 'Yopish',
      },
      users: {
        heading: 'Ro‘yxatdan o‘tgan foydalanuvchilar',
        name: 'Kitobxon',
        email: 'Email',
        role: 'Rol',
        location: 'Shahar',
        joined: 'Ro‘yxat sanasi',
        actions: 'Rol boshqaruvi',
        promoteToAdmin: 'Admin berish',
        demoteToCustomer: 'Adminni olish',
        currentUserTag: 'Joriy sessiya',
        bootstrappedTag: 'Asosiy admin',
        roleUpdated: 'Foydalanuvchi roli Cloud Firestore’da yangilandi.',
        securityNote:
          'Rol o‘zgarishi /users/{uid} va /admins/{uid} hujjatlarini bir vaqtda yangilaydi. Foydalanuvchilar o‘zlarini administrator qilib tayinlay olmaydilar.',
      },
      orderStatuses: {
        pending: 'Kutilmoqda',
        confirmed: 'Tasdiqlangan',
        preparing: 'Tayyorlanmoqda',
        shipped: 'Yuborilgan',
        delivered: 'Yetkazilgan',
        cancelled: 'Bekor qilingan',
      },
      paymentStatuses: {
        pending: 'Kutilmoqda',
        successful: 'Muvaffaqiyatli',
        failed: 'Rad etilgan',
        refunded: 'Qaytarilgan',
      },
    },
  },
};
