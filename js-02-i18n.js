/* ===== كتلة 3 ===== */
window.I18N = (function () {
  const EN = {
    'مرحباً بك — شاشة التثبيت': 'Welcome — Setup',
    'جهّز البرنامج حسب متجرك. تقدر تغيّر أي شي لاحقاً من الإعدادات.':
      'Set up the app for your store. You can change anything later in Settings.',
    '١. اسم الشركة': '1. Company name',
    '٢. العملة': '2. Currency',
    '٣. لغة البرنامج': '3. App language',
    '٤. المظهر وحجم الخط والأيقونات': '4. Theme, font size and icon size',
    'ابدأ الاستخدام': 'Start using the app',
    'حفظ وإغلاق': 'Save and close',
    'العملة': 'Currency',
    'حجم الخط': 'Font size',
    'ابحث عن العملة أو اكتب رمزها': 'Search for a currency or type its code',
    'مثال': 'Example',
    'اختر عملة من القائمة': 'Choose a currency from the list',
    'شاشة التثبيت (الإعداد الأولي)': 'Setup screen (first-run wizard)',
    'الثيمات': 'Themes',
    'العربية': 'Arabic',
    'إحساس': 'Feels like',
    'رطوبة': 'Humidity',
    'رياح': 'Wind',
    'صافٍ': 'Clear',
    'غائم جزئياً': 'Partly cloudy',
    'غائم': 'Cloudy',
    'ضباب': 'Fog',
    'عاصفة رعدية': 'Thunderstorm',
    'ثلوج': 'Snow',
    'زخات مطر': 'Showers',
    'مطر': 'Rain',
    'رذاذ': 'Drizzle',
    'جاري تحميل الطقس...': 'Loading weather...',
    'تعذر تحميل الطقس': 'Weather unavailable',
    'إعادة المحاولة': 'Retry',
    'مبيعات اليوم': 'Today sales',
    'الساعة والتاريخ': 'Clock & date',
    'تنبيه المخزون': 'Low stock',
    'لا يوجد نقص': 'No shortages',
    'ودجات الشاشة الرئيسية': 'Home widgets',
    'الطقس': 'Weather',
    'تم': 'Done',
    '+ إضافة / إزالة ودجات': '+ Add / remove widgets',
    '+ إضافة ودجات': '+ Add widgets',
    'موقع الطقس': 'Weather location',
    'تلقائي (حسب موقعي)': 'Auto (my location)',
    'الموقع': 'Location',
    'عمّان': 'Amman',
    'إربد': 'Irbid',
    'الزرقاء': 'Zarqa',
    'العقبة': 'Aqaba',
    'السلط': 'Salt',
    'مادبا': 'Madaba',
    'الكرك': 'Karak',
    'معان': 'Maan',
    'جرش': 'Jerash',
    'عجلون': 'Ajloun',
    'المفرق': 'Mafraq',
    'الطفيلة': 'Tafilah',
    'مسح الباركود بالكاميرا': 'Scan barcode with camera',
    'التقاط صورة': 'Take photo',
    'ثيمات البرنامج': 'App themes',
    'الافتراضي': 'Default',
    'المحيط': 'Ocean',
    'الغروب': 'Sunset',
    'الغابة': 'Forest',
    'الملكي': 'Royal',
    'الورد': 'Rose',
    'زجاج أبيض': 'Glass white',
    'الشفق (زجاج ملوّن)': 'Aurora (colored glass)',
    'زجاج أبيض وأسود (مخصص)': 'Glass black & white (custom)',
    'إضافة عميل': 'Add customer',
    '+ إضافة عميل': '+ Add customer',
    'المجموع الفرعي': 'Subtotal',
    'إغلاق الفاتورة': 'Close invoice',
    'تعليق الفاتورة (F3)': 'Hold invoice (F3)',
    'تحديث الشاشة': 'Refresh screen',
    'تأكيد': 'Confirm',
    'بدون عميل': 'No customer',
    'المحاسبة': 'Accounting',
    'الأرباح والخسائر': 'Profit & Loss',
    'المشتريات': 'Purchases',
    'المصاريف': 'Expenses',
    'أرباح المواد': 'Item profit',
    'المخزون والذمم': 'Inventory & receivables',
    'قائمة الدخل': 'Income statement',
    'المبيعات الإجمالية': 'Gross sales',
    'صافي المبيعات': 'Net sales',
    'تكلفة البضاعة المباعة': 'Cost of goods sold',
    'مجمل الربح': 'Gross profit',
    'صافي الربح': 'Net profit',
    'صافي الخسارة': 'Net loss',
    'مصروف جديد': 'New expense',
    'تصدير Excel': 'Export Excel',
    'استيراد البيانات': 'Import data',
    'تنزيل النموذج': 'Download template',
    'رفع الملف': 'Upload file',
    'فواتير المشتريات': 'Purchase invoices',
    'فواتير مردودات المبيعات': 'Sales return invoices',
    'فواتير المبيعات': 'Sales invoices',
    'تعذّر الاستيراد — صحّح الأسطر التالية': 'Import failed — fix these rows',
    'استيراد': 'Import',
    'تأكيد الاستيراد': 'Confirm import',
    'بيانات العميل (اختياري)': 'Customer details (optional)',
    'رقم الهاتف': 'Phone number',
    'اسم العميل': 'Customer name',
    'تخطي': 'Skip',
    'العملاء': 'Customers',
    'ابحث برقم الهاتف أو الاسم': 'Search by phone or name',
    'لا يوجد عملاء': 'No customers',
    'بدون اسم': 'No name',
    'تعديل الاسم': 'Edit name',
    'حذف العميل': 'Delete customer',
    'تعديل العميل': 'Edit customer',
    'رقم الهاتف غير صحيح': 'Invalid phone number',
    'هاتف العميل': 'Customer phone',
    '،': ',',
    'من': 'from',
    'إلى': 'to',
    'بيع': 'Sell',
    'جرد': 'Stocktake',
    'حذف': 'Delete',
    'حفظ': 'Save',
    'دين': 'Debt',
    'قطع': 'pcs',
    'كاش': 'Cash',
    'POS — شاشة البيع': 'POS — Checkout',
    'مستوردة من البرنامج القديم — للعرض فقط': 'Imported from the old system — view only',
    '% عن نفس الوقت أمس': '% vs same time yesterday',
    'مقسّم': 'Split',
    'طريقة إرجاع المبلغ': 'Refund method',
    'كشف': 'Statement',
    'ملف': 'File',
    'وسط': 'Medium',
    'جديد': 'new',
    'داكن': 'Dark',
    'دخول': 'Login',
    'رجوع': 'Back',
    'سطر:': 'row:',
    'صغير': 'Small',
    'صنف)': 'categories)',
    'فاتح': 'Light',
    'فيزا': 'Visa',
    'قطعة': 'pc',
    'كبير': 'Large',
    'مادة': 'item',
    'إغلاق': 'Close',
    'إلغاء': 'Cancel',
    'الاسم': 'Name',
    'الدفع': 'Payment',
    'الربح': 'Profit',
    'السعر': 'Price',
    'الصنف': 'Category',
    'القسم': 'Section',
    'الكود': 'Code',
    'النوع': 'Type',
    'الوقت': 'Time',
    'اليوم': 'Today',
    'تاريخ': 'Date',
    'تحديث': 'Refresh',
    'تسديد': 'Payment',
    'تعديل': 'Edit',
    'تكلفة': 'Cost',
    'جديد،': 'new,',
    'جرد —': 'Stocktake —',
    'طباعة': 'Print',
    'مرتجع': 'Return',
    'موافق': 'OK',
    '🔒 قفل': '🔒 Lock',
    'البيان': 'Description',
    'الديون': 'Debts',
    'الرصيد': 'Balance',
    'الزبون': 'Customer',
    'الكمية': 'Qty',
    'المادة': 'Item',
    'المبلغ': 'Amount',
    'المظهر': 'Appearance',
    'المواد': 'Items',
    'باركود': 'Barcode',
    'تلقائي': 'auto',
    'فاتورة': 'Invoice',
    'فواتير': 'Invoices',
    'متابعة': 'Continue',
    '← رجوع': '← Back',
    '● متصل': '● Online',
    '● محلي': '● Local',
    '(الرصيد': '(Balance',
    '(المسجل': '(Recorded',
    '(مرتجع)': '(Return)',
    'إغلاق ×': 'Close ×',
    'الأصناف': 'Categories',
    'التاريخ': 'Date',
    'التكلفة': 'Cost',
    'الجديدة': 'new',
    'الحالية': 'current',
    'الصندوق': 'Cash box',
    'الكمية:': 'Qty:',
    'المجموع': 'Total',
    'المخزون': 'Stock',
    'تعليمات': 'Instructions',
    'لا يوجد': 'None',
    '— مرتجع': '— Return',
    'الباركود': 'Barcode',
    'التقارير': 'Reports',
    'الرئيسية': 'Home',
    'الفاتورة': 'Invoice',
    'الفواتير': 'Invoices',
    'المبيعات': 'Sales',
    'المتبقي:': 'Remaining:',
    'المجموعة': 'Group',
    'بدون صنف': 'No category',
    'تسديد من': 'Payment from',
    'تم تعديل': 'Adjusted',
    'جرد صنف:': 'Category stocktake:',
    'صنف جديد': 'New category',
    'فاتورة #': 'Invoice #',
    'لون مخصص': 'Custom color',
    'من تاريخ': 'From date',
    '— اختر —': '— Select —',
    '— مرفوض:': '— Rejected:',
    'إغلاق كاش': 'Close Cash',
    'إلى تاريخ': 'To date',
    'استخدم زر': 'use the button',
    'اسم الصنف': 'Category name',
    'الإعدادات': 'Settings',
    'الافتتاحي': 'Opening',
    'المرتجعات': 'Returns',
    'تم الحفظ:': 'Saved:',
    'جرد الصنف': 'Category stocktake',
    'حذف الصنف': 'Delete category',
    'رمز الصنف': 'Category code',
    'سعر البيع': 'Sale price',
    'غير معرّف': 'is not defined',
    'فتح صندوق': 'Open Cash Box',
    'قبل تاريخ': 'before date',
    'كبير جداً': 'Extra large',
    'كشف حساب:': 'Account statement:',
    'كل المواد': 'All items',
    'كود الصنف': 'Category code',
    'مسح البحث': 'Clear search',
    'وقت الفتح': 'Opened at',
    '— المتبقي': '— Remaining',
    '+ صنف جديد': '+ New category',
    'سيتم رفض': 'will be rejected:',
    'اسم الزبون': 'Customer name',
    'اسم المادة': 'Item name',
    'اكتب الاسم': 'Enter the name',
    'السعر (JD)': 'Price (JD)',
    'الملف فارغ': 'The file is empty',
    'تعديل مادة': 'Edit item',
    'تم استيراد': 'Imported',
    'تم التغيير': 'Changed',
    'جرد المادة': 'Item stocktake',
    'جرد المواد': 'Stocktake',
    'حد التنبيه': 'Alert level',
    'صباح الخير': 'Good morning',
    'مادة جديدة': 'New item',
    'مساء الخير': 'Good evening',
    '— الآن في:': '— now in:',
    '← المبيعات': '← Sales',
    'أعد كتابتها': 'Re-enter it',
    'الحد الأدنى': 'Minimum',
    'الفواتير من': 'Invoices from',
    'بدون مجموعة': 'No group',
    'تعديل الصنف': 'Edit category',
    'تغيير السعر': 'Change price',
    'حركة المادة': 'Item movement',
    'طريقة الجرد': 'Stocktake method',
    'طريقة الدفع': 'Payment method',
    'كلمة المرور': 'Password',
    'مبيعات CliQ': 'CliQ sales',
    'مثال: GRAND': 'Example: GRAND',
    'ملف للطباعة': 'Print file',
    'نتيجة البحث': 'Search result',
    'وقت الإغلاق': 'Closed at',
    '← الإعدادات': '← Settings',
    '+ مادة جديدة': '+ New item',
    'إجمالي الربح': 'Total profit',
    'ابحث عن زبون': 'Search customer',
    'اختر التاريخ': 'Select date',
    'اسم المجموعة': 'Group name',
    'الصندوق مغلق': 'Cash box is closed',
    'بدون كود صنف': 'No category code',
    'تغيير المادة': 'Change item',
    'بحث عن المادة': 'Search item',
    'بحث عن المجموعة': 'Search group',
    '— اختر المجموعة أو الصنف —': '— Choose group or category —',
    'اختر مادة أو مجموعة': 'Choose an item or a group',
    'من اللوحة على اليمين لعرض حركتها': 'from the side panel to see its movement',
    'الفترة': 'Period',
    'كل التواريخ': 'All dates',
    'الاسم أو الباركود': 'Name or barcode',
    'اضغط على أي مادة لعرض حركتها بالتفصيل.': 'Click any item to see its detailed movement.',
    'البداية': 'Opening',
    'مرتجعات': 'Returns',
    'الصافي': 'Net',
    'الإجمالي': 'Total',
    'حذف المجموعة': 'Delete group',
    'حذف من السلة': 'Remove from cart',
    'حفظ الفاتورة': 'Save invoice',
    'ديون الزبائن': 'Customer debts',
    'رجوع للأصناف': 'Back to categories',
    'رفع من Excel': 'Upload from Excel',
    'رقم الفاتورة': 'Invoice no.',
    'طريقة الجرد:': 'Stocktake method:',
    'عدد الفواتير': 'Number of invoices',
    'فاتورة سابقة': 'Previous invoice',
    'فواتير اليوم': "Today's invoices",
    'كود المجموعة': 'Group code',
    'كود غير صحيح': 'Invalid code',
    'لا توجد مواد': 'No items',
    'لا يوجد ديون': 'No debts',
    'لصق من Excel': 'Paste from Excel',
    'لم يتم الحفظ': 'Not saved',
    'لون البرنامج': 'App color',
    'مبيعات الدين': 'Debt sales',
    'مبيعات الكاش': 'Cash sales',
    'مجموعة جديدة': 'New group',
    'مسح الفاتورة': 'Clear invoice',
    'ملخص الصندوق': 'Cash box summary',
    '⚠️ حذف الصنف': '⚠️ Delete category',
    '2 - جرد الصنف': '2 - Category stocktake',
    'إغلاق الصندوق': 'Close Cash Box',
    'الانتظار (F3)': 'Hold (F3)',
    'البحث عن مادة': 'Search for an item',
    'الكاش المعدود': 'Counted cash',
    'تأكيد الجديدة': 'Confirm new',
    'تغيير السعر —': 'Change price —',
    'تغيير الطريقة': 'Change method',
    'تفاصيل المواد': 'Item details',
    'تكلفة المخزون': 'Stock cost',
    'حفظ التعديلات': 'Save changes',
    'رجوع للرئيسية': 'Back to home',
    'عدد الفواتير:': 'Invoices:',
    'لا توجد أصناف': 'No categories',
    'لا توجد نتائج': 'No results',
    'مبيعات الفيزا': 'Visa sales',
    'ملخص المبيعات': 'Sales summary',
    'نتائج البحث (': 'Search results (',
    '→ كل التقارير': '→ All reports',
    '⚠️ حذف المادة': '⚠️ Delete item',
    '+ مجموعة جديدة': '+ New group',
    '1 - جرد المادة': '1 - Item stocktake',
    'إعدادات الصفحة': 'Page settings',
    'اختر التاريخين': 'Select both dates',
    'اكتب اسم الصنف': 'Enter the category name',
    'التاريخ والوقت': 'Date and time',
    'الحركة اليومية': 'Daily movement',
    'السعر الإفرادي': 'Unit price',
    'الصنف (تلقائي)': 'Category (auto)',
    'الفاتورة فارغة': 'The invoice is empty',
    'الكمية الفعلية': 'Actual qty',
    'المجموع الكامل': 'Grand total',
    'تاريخ الفاتورة': 'Invoice date',
    'تعديل المجموعة': 'Edit group',
    'تعديل فاتورة #': 'Edit invoice #',
    'تم فتح الصندوق': 'Cash box opened',
    'سعر البيع (JD)': 'Sale price (JD)',
    'طباعة الفاتورة': 'Print invoice',
    'فاتورة مشتريات': 'Purchase invoice',
    'فواتير البيع (': 'Sales invoices (',
    'لا توجد فاتورة': 'No invoice',
    'لا توجد فروقات': 'No differences',
    'لا توجد فواتير': 'No invoices',
    'مجموع المبيعات': 'Total sales',
    'إجمالي المبيعات': 'Total sales',
    'اكتب اسم الزبون': 'Enter the customer name',
    'النسخ الاحتياطي': 'Backup',
    'برنامج المبيعات': 'Sales Program',
    'تم تحديث الشاشة': 'Screen refreshed',
    'تم حفظ الفاتورة': 'Invoice saved',
    'جاري التحميل...': 'Loading...',
    'حفظ ملف للطباعة': 'Save a print file',
    'عرض هذه القائمة': 'Show this list',
    'مستخدم لصنف آخر': 'is used by another category',
    'مواد بدون صنف (': 'Items without a category (',
    '← إلغاء التعديل': '← Cancel editing',
    '● الصندوق مفتوح': '● Cash box open',
    '⚠️ حذف المجموعة': '⚠️ Delete group',
    'أدخل كلمة المرور': 'Enter the password',
    'اختر طريقة الجرد': 'Choose the stocktake method',
    'استيراد المواد —': 'Import items —',
    'الأكواد المعتمدة': 'Approved codes',
    'الفرق عن المتوقع': 'Difference from expected',
    'المبلغ الافتتاحي': 'Opening amount',
    'تعذر قراءة الملف': 'Could not read the file',
    'تم حفظ التعديلات': 'Changes saved',
    'فاتورة مشتريات #': 'Purchase invoice #',
    'فواتير المرتجع (': 'Return invoices (',
    'قيمته بسعر البيع': 'value at sale price',
    'وضع فاتورة مرتجع': 'Return invoice mode',
    '← قائمة الفواتير': '← Invoice list',
    '+ صنف في المجموعة': '+ Category in group',
    'اختصارات الكيبورد': 'Keyboard shortcuts',
    'اكتب اسم المجموعة': 'Enter the group name',
    'الإغلاقات السابقة': 'Previous closings',
    'السعر الجديد (JD)': 'New price (JD)',
    'الصندوق مفتوح منذ': 'Cash box open since',
    'تأكيد كلمة المرور': 'Confirm password',
    'تعديل طريقة الدفع': 'Edit payment method',
    'تغيير كلمة المرور': 'Change password',
    'تنزيل نموذج Excel': 'Download Excel template',
    'كلمة المرور خاطئة': 'Wrong password',
    'لا توجد أصناف بعد': 'No categories yet',
    'ملخص حركة الصندوق': 'Cash box movement summary',
    'نوع الفاتورة: بيع': 'Invoice type: Sale',
    'اختيار طريقة الجرد': 'Choosing the stocktake method',
    'اسم الزبون (للدين)': 'Customer name (for debt)',
    'افتح الصندوق أولاً': 'Open the cash box first',
    'الباركود (اختياري)': 'Barcode (optional)',
    'التنقل بين الشاشات': 'Switch between screens',
    'الحفظ غير متاح هنا': 'Saving is not available here',
    'الفاتورة السابقة ▶': 'Previous invoice ▶',
    'كود الصنف (إجباري)': 'Category code (required)',
    'ملخص إغلاق الصندوق': 'Cash box closing summary',
    'نسخة احتياطية الآن': 'Back up now',
    '◀ الفاتورة التالية': '◀ Next invoice',
    'إغلاق الفاتورة (F2)': 'Close Invoice (F2)',
    'اختر التاريخ والوقت': 'Select date and time',
    'اختر تاريخ الفاتورة': 'Select the invoice date',
    'السعر الإفرادي (JD)': 'Unit price (JD)',
    'تم النسخ الاحتياطي:': 'Backup done:',
    'كلمة المرور الجديدة': 'New password',
    'لا توجد مادة مطابقة': 'No matching item',
    'نوع الفاتورة: مرتجع': 'Invoice type: Return',
    'اسم المورد (اختياري)': 'Supplier name (optional)',
    'المتوقع كاش بالصندوق': 'Expected cash in the box',
    'تم إنشاء كلمة المرور': 'Password created',
    'صافي الكمية المباعة:': 'Net quantity sold:',
    'فتح الصندوق — إجباري': 'Open the cash box — required',
    'لا توجد فواتير اليوم': 'No invoices today',
    'ليس حرفاً من A إلى Z': 'is not a letter from A to Z',
    'من الإغلاقات السابقة': 'in Previous closings',
    'ابحث عن مادة لإضافتها': 'Search for an item to add',
    'الانتظار (شاشة البيع)': 'Hold (sales screen)',
    'المبالغ لا تكون سالبة': 'Amounts cannot be negative',
    'المبلغ الافتتاحي (JD)': 'Opening amount (JD)',
    'بحث برقم فاتورة اليوم': "Search by today's invoice number",
    'تعليمات تعبئة النموذج': 'Template filling instructions',
    'اختر طريقة الجرد للبدء': 'Choose the stocktake method to start',
    'الكاش المتوقع بالصندوق': 'Expected cash in the box',
    'حذف الفاتورة المعلّقة؟': 'Delete the held invoice?',
    'فتح الصندوق وبدء البيع': 'Open the cash box and start selling',
    'لا توجد فاتورة للطباعة': 'No invoice to print',
    'اختيار النتيجة المظلّلة': 'Select the highlighted result',
    'فاتورة مقسمة — الإجمالي': 'Split invoice — Total',
    'مراجعة الفواتير السابقة': 'Review previous invoices',
    'بحث باسم المادة أو الكود': 'Search by item name or code',
    'فواتير المشتريات السابقة': 'Previous purchase invoices',
    'كلمة المرور الحالية خاطئة': 'The current password is wrong',
    'لا توجد مواد صالحة بالملف': 'No valid items in the file',
    'نهائياً. لا يمكن التراجع.': 'permanently. This cannot be undone.',
    'إعادة الألوان والحجم للأصل': 'Reset colors and size to default',
    'إغلاق النافذة أو مسح البحث': 'Close the window or clear the search',
    'الرجوع للفاتورة التي قبلها': 'Go back to the previous invoice',
    'تفاصيل حركة البيع والمرتجع': 'Sales and returns movement details',
    'كلمتا المرور غير متطابقتين': 'The passwords do not match',
    'لا توجد حركة في هذه الفترة': 'No movement in this period',
    'إغلاق الفاتورة (شاشة البيع)': 'Close invoice (sales screen)',
    'اختر مادة من الفاتورة أولاً': 'Select an item from the invoice first',
    'جاري التحميل، حاول بعد لحظة': 'Loading, try again in a moment',
    'سطر (كود الصنف إجباري): سطر': 'rows (category code is required): row',
    'أنشئ كلمة مرور الأقسام أولاً': 'Create the sections password first',
    'ابحث باسم المادة أو الباركود': 'Search by item name or barcode',
    'اضغط على اليوم لعرض فواتيره.': 'Press Today to show its invoices.',
    'كلمة المرور 4 أحرف على الأقل': 'The password must be at least 4 characters',
    'لا توجد فواتير في هذه الفترة': 'No invoices in this period',
    'أدخل كلمة المرور لتأكيد الحذف': 'Enter the password to confirm deletion',
    'جرد المواد — اختر طريقة الجرد': 'Stocktake — choose the stocktake method',
    'شاشة المبيعات وإنشاء الفواتير': 'Sales screen and creating invoices',
    'الكمية يجب أن تكون أكبر من صفر': 'The quantity must be greater than zero',
    'نهائياً. المواد تبقى بدون صنف.': 'permanently. Items stay without a category.',
    'أدخل قيمة الكاش الفعلي بالصندوق': 'Enter the actual cash in the box',
    'إنشاء كلمة مرور للأقسام المحمية': 'Create a password for the protected sections',
    'بحث برقم الفاتورة (كل التواريخ)': 'Search by invoice number (all dates)',
    'ابحث عن مادة (الاسم أو الباركود)': 'Search for an item (name or barcode)',
    'الجديدة غير صالحة أو غير متطابقة': 'is invalid or does not match',
    'تم تنزيل الملف في مجلد التنزيلات': 'The file was downloaded to the Downloads folder',
    'كلمة المرور خاطئة — لم يتم الحذف': 'Wrong password — nothing was deleted',
    'كود الصنف (حرف واحد A–Z، إجباري)': 'Category code (one letter A–Z, required)',
    'الصندوق والمواد والتقارير والمزيد': 'Cash box, items, reports and more',
    'أنشئ كلمة مرور للدخول إلى البرنامج': 'Create a password to enter the program',
    'إغلاق الصندوق وعرض تفاصيل المبيعات': 'Close the cash box and show the sales details',
    'تغيير سعر المادة المحددة بالفاتورة': 'Change the price of the selected item on the invoice',
    'لا توجد حركة خلال فترة فتح الصندوق': 'No movement while the cash box was open',
    'مجموع المبيعات (بعد خصم المرتجعات)': 'Total sales (after deducting returns)',
    'نهائياً. الأصناف تبقى بدون مجموعة.': 'permanently. Categories stay without a group.',
    'أدخل مبلغاً صحيحاً (يمكن أن يكون 0)': 'Enter a valid amount (can be 0)',
    'اختيار نوع البيع عند إغلاق الفاتورة': 'Choosing the sale type when closing the invoice',
    'التنقل بين النتائج أو مواد الفاتورة': 'Move between results or invoice items',
    'مسح الفاتورة الحالية وتحديث الشاشة؟': 'Clear the current invoice and refresh the screen?',
    'تعذر الحفظ — تحقق من صلاحيات الكتابة': 'Could not save — check write permissions',
    'لا توجد مواد — أضفها من تبويب المواد': 'No items — add them from the Items tab',
    'اختر التاريخين (من / إلى) لعرض الحركة': 'Select both dates (from / to) to show the movement',
    'تم تعليق الفاتورة — ابدأ فاتورة جديدة': 'Invoice held — start a new invoice',
    'كود الصنف إجباري: حرف واحد من A إلى Z': 'Category code is required: one letter from A to Z',
    'كل التواريخ (بدون التقيّد بـ من / إلى)': 'All dates (ignoring from / to)',
    'تعديل الفواتير — أدخل كلمة مرور الأقسام': 'Edit invoices — enter the sections password',
    'لا توجد مبيعات لهذه المادة في هذه الفترة': 'No sales for this item in this period',
    'تعذر تحميل مكتبة Excel — تحقق من الإنترنت': 'Could not load the Excel library — check the internet',
    'تعذر النسخ الاحتياطي — تحقق من مجلد البرنامج': 'Backup failed — check the program folder',
    'مثال على سطر: بدلة رسمية | 1001 | A | 45 | 3': 'Example row: Formal suit | 1001 | A | 45 | 3',
    'حجم الأيقونات (الرئيسية والإعدادات والتقارير)': 'Icon size (home, settings and reports)',
    'مسح الشاشة والفاتورة الحالية وإعادة ضبط الوضع': 'Clear the screen and current invoice and reset',
    'تم حفظ فاتورة المشتريات وإضافة الكميات للمخزون': 'Purchase invoice saved and quantities added to stock',
    'أنشئ كلمة مرور الأقسام أولاً: افتح تبويب المواد': 'Create the sections password first: open the Items tab',
    'الدفع لا يطابق الإجمالي الجديد — اختر طريقة الدفع':
      'Payment does not match the new total — choose the payment method',
    'اسم الشركة (يظهر بشاشة المبيعات وعلى فواتير البيع)':
      'Company name (shown on the sales screen and on sales invoices)',
    'اختر الأصناف (بحروف الكود) التي تنتمي لهذه المجموعة:':
      'Select the categories (by code letter) that belong to this group:',
    'الكاش الفعلي الموجود بالصندوق بعد العدّ (JD) — إجباري': 'Actual cash in the box after counting (JD) — required',
    '2. الاسم إجباري. الباركود والصنف وحد التنبيه اختيارية.':
      '2. Name is required. Barcode, category and alert level are optional.',
    'تم إغلاق الصندوق — إذا لم تظهر نافذة الطباعة استخدم زر':
      'Cash box closed — if the print window does not appear, use the button',
    'اختر المواد من الأعلى — اضغط على السطر لتعديل الكمية والسعر':
      'Choose items from above — press a row to edit the quantity and price',
    '5. المادة الموجودة (نفس الباركود أو الاسم) بتتحدّث بدل ما تتكرر.':
      '5. An existing item (same barcode or name) is updated instead of duplicated.',
    '4. الكمية والتكلفة ما إلها أعمدة، لأنها بتنزل من فاتورة المشتريات.':
      '4. Quantity and cost have no columns, because they come from the purchase invoice.',
    'لم يتم استيراد أي مادة — كود الصنف إجباري (حرف A–Z معرّف في شاشة المواد).':
      'No items were imported — the category code is required (a letter A–Z defined on the Items screen).',
    'ابحث باسم المادة أو اكتب جزءاً من الكود لتظهر المواد — أو اضغط F4 لعرض المجموعات':
      'Search by item name or type part of the code to show items — or press F4 to browse groups',
    'عند كل إغلاق صندوق تُحفظ نسخة تلقائياً بملفات Excel داخل مجلد البرنامج (Data':
      'On every cash box closing a copy is saved automatically as Excel files inside the program folder (Data',
    '1. عبّي الورقة الأولى (المواد) تحت العناوين، كل مادة بسطر، ولا تغيّر أسماء العناوين.':
      '1. Fill in the first sheet (Items) under the headings, one item per row, and do not change the heading names.',
    'لا يمكن البدء بالبيع قبل فتح الصندوق. أدخل المبلغ الافتتاحي (الكاش الموجود بالصندوق).':
      'You cannot start selling before opening the cash box. Enter the opening amount (the cash in the box).',
    'انسخ الأعمدة (الاسم، الباركود، كود الصنف [إجباري، من أكوادك المعرّفة]، سعر البيع، حد التنبيه) مع صف العناوين من Excel والصقها هنا. يمكن تضمين صف العناوين.':
      'Copy the columns (Name, Barcode, Category code [letter A–Z, required], Sale price, Alert level) with the heading row from Excel and paste them here. The heading row may be included.',
    '3. كود الصنف إجباري، ويجب أن يكون من الأكواد التي عرّفتها أنت في شاشة المواد (انظر العمودين H وI في الورقة الأولى وورقة الأصناف). السطر بدون كود أو بكود غير معرّف يتم رفضه مع ذكر رقم السطر.':
      "3. The category code is required: a single letter from A to Z for the item's category (see the Categories sheet). A row without a code or with an undefined code is rejected with its row number. Define the categories and their codes on the Items screen before uploading.",
    '| سيتم رفض': '| will be rejected:',
    'أرشفة سنة قديمة': 'Archive an old year',
    'أرشفة سنة': 'Archive a year',
    'تنقل فواتير ومشتريات السنة المختارة إلى ملف Excel منفصل داخل مجلد Data':
      "Moves the selected year's invoices and purchases to a separate Excel file inside the Data folder",
    'وتحذفها من البرنامج لتخفيف الحجم. تؤخذ نسخة احتياطية كاملة قبل النقل.':
      'and removes them from the program to keep it light. A full backup is taken before moving.',
    'لا توجد سنوات قديمة للأرشفة': 'No old years to archive',
    'تمت الأرشفة:': 'Archived:',
    'تعذرت الأرشفة — أغلق ملف Excel وحاول مجدداً': 'Archiving failed — close the Excel file and try again'
  };
  const keys = Object.keys(EN).sort((a, b) => b.length - a.length),
    esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
    RX = new RegExp('(?<![\\u0600-\\u06FF])(?:' + keys.map(esc).join('|') + ')(?![\\u0600-\\u06FF])', 'g'),
    AR = /[\u0600-\u06FF]/;
  let lang = 'ar',
    mo = null;
  const ot = new WeakMap(),
    AT = ['placeholder', 'title', 'aria-label'];
  const tr = s => {
    const c = window.CUR;
    if (c && c != 'JD' && s.indexOf(c) >= 0)
      return s
        .split(c)
        .join('JD')
        .replace(RX, m => EN[m])
        .split('JD')
        .join(c);
    return s.replace(RX, m => EN[m]);
  };
  function walk(n, rev) {
    if (n.nodeType == 3) {
      const p = n.parentNode && n.parentNode.nodeName;
      if (p == 'SCRIPT' || p == 'STYLE') return;
      if (rev) {
        if (ot.has(n)) {
          n.nodeValue = ot.get(n);
          ot.delete(n);
        }
        return;
      }
      const v = n.nodeValue;
      if (AR.test(v)) {
        const t = tr(v);
        if (t !== v) {
          if (!ot.has(n)) ot.set(n, v);
          n.nodeValue = t;
        }
      }
      return;
    }
    if (n.nodeType != 1 || n.nodeName == 'SCRIPT' || n.nodeName == 'STYLE') return;
    for (const a of AT) {
      const k = 'data-ar-' + a;
      if (rev) {
        if (n.hasAttribute(k)) {
          n.setAttribute(a, n.getAttribute(k));
          n.removeAttribute(k);
        }
      } else if (n.hasAttribute(a)) {
        const v = n.getAttribute(a);
        if (AR.test(v)) {
          const t = tr(v);
          if (t !== v) {
            if (!n.hasAttribute(k)) n.setAttribute(k, v);
            n.setAttribute(a, t);
          }
        }
      }
    }
    for (let c = n.firstChild; c; c = c.nextSibling) walk(c, rev);
  }
  function run(rev) {
    if (!document.body) return;
    if (mo) mo.disconnect();
    walk(document.body, rev);
    if (!rev && document.title && AR.test(document.title)) document.title = tr(document.title);
    if (!rev && mo)
      mo.observe(document.body, {
        childList: true,
        subtree: true,
        characterData: true,
        attributes: true,
        attributeFilter: AT
      });
  }
  function set(l) {
    l = l == 'en' ? 'en' : 'ar';
    try {
      localStorage.setItem('shoplang', l);
    } catch (x) {}
    if (l == lang && (mo != null || l == 'ar')) return;
    const was = lang;
    lang = l;
    const h = document.documentElement;
    h.dir = l == 'en' ? 'ltr' : 'rtl';
    h.lang = l;
    if (l == 'en') {
      if (!mo)
        mo = new MutationObserver(() => {
          if (lang == 'en') run(false);
        });
      run(false);
    } else {
      if (mo) mo.disconnect();
      run(true);
      document.title = 'برنامج المبيعات';
    }
  }
  const I = {
    sync: l => set(l),
    now: () => {
      if (lang == 'en') run(false);
    },
    get lang() {
      return lang;
    },
    tr: s => (lang == 'en' ? tr(String(s)) : s),
    html: s => (lang == 'en' ? String(s).replace(/>([^<]+)</g, (m, t) => '>' + tr(t) + '<') : s),
    wb: wb => {
      if (lang != 'en') return wb;
      const N = [],
        S = {};
      wb.SheetNames.forEach(n => {
        const w = wb.Sheets[n];
        for (const k in w) {
          const c = w[k];
          if (k[0] == '!' || !c) continue;
          if (typeof c.v == 'string') c.v = tr(c.v);
          if (c.f) c.f = tr(c.f);
        }
        const nn = tr(n);
        N.push(nn);
        S[nn] = w;
      });
      wb.SheetNames = N;
      wb.Sheets = S;
      return wb;
    }
  };
  try {
    const l = localStorage.getItem('shoplang');
    if (l == 'en') document.addEventListener('DOMContentLoaded', () => set('en'));
  } catch (x) {}
  return I;
})();
