/**
 * English and Hindi text for the pharmacy website and dashboard.
 * Missing Hindi strings fall back to English.
 */

/** @type {Record<'en'|'hi', Record<string, string>>} */
export const DICT = {
  en: {
    langSwitch: 'हिंदी',
    demoBanner: 'Demonstration website: fictional pharmacy and sample stock. Built by Xalveriq.',
    demoBannerLink: 'About Pharmacy Solutions',
    previewBanner: 'Preview of unpublished changes. Customers cannot see this yet.',
    previewBack: 'Back to dashboard',
    searchTitle: 'Check medicine availability',
    searchSub: 'Search our stock list before you visit. No online orders, just call or walk in.',
    searchLabel: 'Medicine name, salt or category',
    searchPlaceholder: 'e.g. Paracetamol, cough syrup, ORS',
    categoryLabel: 'Category',
    categoryAll: 'All categories',
    inStockOnly: 'Show available only',
    results: '{n} medicines',
    resultsOne: '1 medicine',
    noResults: 'No match in our list. Please call us: we may have it or can get it for you.',
    showMore: 'Show more',
    status_in_stock: 'In stock',
    status_low: 'Low stock',
    status_out_of_stock: 'Out of stock',
    rx: 'Prescription needed at the store',
    updated: 'Stock list updated {date}',
    stale: 'This list is more than 7 days old. Please call to confirm.',
    call: 'Call to confirm',
    whatsapp: 'WhatsApp',
    directions: 'Directions',
    demoContactNote: 'Demo: these buttons open Xalveriq on WhatsApp, not a real pharmacy.',
    storeInfo: 'Store information',
    hours: 'Opening hours',
    address: 'Address',
    licences: 'Drug licence',
    pharmacist: 'Registered pharmacist',
    registration: 'Registration no.',
    disclaimer: 'Availability is updated by the store and can change during the day. Please call before visiting. This website does not sell medicines online, accept prescriptions or give medical advice. In an emergency, call 112.',
    footerBy: 'Website by Xalveriq',
    loading: 'Loading stock list…',
    loadError: 'Could not load the stock list. Please call the store.',
    sampleData: 'sample data',
    // dashboard
    dashTitle: 'Pharmacy dashboard',
    dashDemo: 'Demo dashboard: no sign-in and data is saved only in this browser. Client dashboards use secure sign-in and a cloud database.',
    viewSite: 'View website',
    tabOverview: 'Overview',
    tabMedicines: 'Medicines',
    tabUpload: 'Upload stock',
    tabPublish: 'Publish',
    tabHistory: 'History',
    tabQr: 'QR code',
    tabProfile: 'Store profile',
    statTotal: 'Medicines',
    statIn: 'In stock',
    statLow: 'Low stock',
    statOut: 'Out of stock',
    lastPublished: 'Website last updated',
    daysAgo: '{n} days ago',
    today: 'today',
    weeklyDue: 'Weekly stock update is due. Upload your latest stock list and publish.',
    weeklyOk: 'Weekly stock update is on track.',
    pendingChanges: 'Unpublished changes: {a} added, {u} updated, {r} removed.',
    noPending: 'No unpublished changes.',
    addMedicine: 'Add medicine',
    exportCsv: 'Export CSV',
    filterStatus: 'Status',
    allStatuses: 'All statuses',
    colName: 'Medicine',
    colStrengthForm: 'Strength / form',
    colCategory: 'Category',
    colQty: 'Qty',
    colStatus: 'Status',
    colRx: 'Rx',
    colActions: 'Actions',
    edit: 'Edit',
    del: 'Delete',
    confirmDelete: 'Delete "{name}" from the list?',
    save: 'Save',
    cancel: 'Cancel',
    close: 'Close',
    editTitle: 'Edit medicine',
    addTitle: 'Add medicine',
    fName: 'Medicine name',
    fNameHi: 'Name in Hindi (optional)',
    fGeneric: 'Generic / salt',
    fStrength: 'Strength',
    fForm: 'Form',
    fCategory: 'Category',
    fManufacturer: 'Company',
    fPack: 'Pack',
    fQty: 'Quantity',
    fStatus: 'Availability',
    fStatusAuto: 'Work out from quantity',
    fRx: 'Prescription required (Schedule H / H1)',
    upTitle: 'Upload your weekly stock list',
    upStep1: 'Download the template, or export from your billing software as Excel (.xlsx) or CSV.',
    upTemplate: 'Download template (CSV)',
    upStep2: 'Choose the file',
    upChoose: 'Choose Excel or CSV file',
    upReading: 'Reading file…',
    upSummary: '{rows} rows read: {valid} ready, {bad} with problems, {dup} duplicates merged.',
    upUnknown: 'Ignored columns: {cols}',
    upProblems: 'Rows that need fixing (they will be skipped)',
    upPreview: 'Preview (first 20 medicines)',
    row: 'Row',
    alreadyListed: 'is already in the list',
    upMode: 'How should this upload be applied?',
    upMerge: 'Update and add: keep medicines that are not in this file',
    upReplace: 'Replace the whole list with this file',
    upApply: 'Apply to draft',
    upApplied: 'Draft updated: {a} added, {u} updated, {r} removed. Review, then publish.',
    upNote: 'Applying an upload changes the draft only. Customers see it after you publish.',
    pubTitle: 'Publish to your website',
    pubPreview: 'Preview website',
    pubNow: 'Publish now',
    pubDiscard: 'Discard draft changes',
    pubDone: 'Published. Your website now shows {n} medicines.',
    pubNothing: 'Nothing to publish.',
    pubDiscarded: 'Draft reset to the published list.',
    histTitle: 'Update history',
    histEmpty: 'No updates yet.',
    qrTitle: 'Printable QR code',
    qrSub: 'Print and place it at the counter. Customers scan it to check availability.',
    qrScan: 'Scan to check medicine availability',
    qrPrint: 'Print poster',
    qrDownload: 'Download SVG',
    profTitle: 'Store profile',
    profSave: 'Save profile',
    profSaved: 'Profile saved. Publish is not needed for profile changes.',
    profReset: 'Reset demo data',
    profResetConfirm: 'Reset all demo data in this browser?',
    profResetDone: 'Demo data reset.',
    errStorageFull: 'This browser has no space left for the list. Remove some medicines or use a smaller file.',
    err_name_required: 'Name is missing',
    'err_name-required': 'Name is missing',
    'err_qty-invalid': 'Quantity must be a whole number',
    'err_status-invalid': 'Status not recognised (use In stock, Low or Out)',
    'err_status-or-qty-required': 'Give a quantity or a status',
    'err_empty': 'The file is empty.',
    'err_no-name-column': 'No medicine name column found. Use a column titled "name".',
    'err_no-stock-column': 'No quantity or status column found.',
    'err_too-many-rows': 'Too many rows for this plan.',
    'err_xls-not-supported': 'Old .xls files are not supported. In Excel choose Save As → .xlsx or CSV.',
    'err_not-zip': 'This does not look like an Excel (.xlsx) file.',
    'err_not-xlsx': 'This does not look like an Excel (.xlsx) file.',
    'err_bad-zip': 'The file looks damaged. Save it again and retry.',
    'err_too-large': 'The file is too large.',
    'err_no-decompress': 'This browser cannot read Excel files. Please save as CSV.',
    'err_file-size': 'File is larger than 5 MB.',
    'err_file-type': 'Choose an .xlsx or .csv file.',
  },
  hi: {
    langSwitch: 'English',
    demoBanner: 'डेमो वेबसाइट: काल्पनिक फ़ार्मेसी और नमूना स्टॉक। Xalveriq द्वारा बनाई गई।',
    demoBannerLink: 'फ़ार्मेसी सॉल्यूशंस के बारे में',
    previewBanner: 'अप्रकाशित बदलावों का पूर्वावलोकन। ग्राहक इसे अभी नहीं देख सकते।',
    previewBack: 'डैशबोर्ड पर वापस',
    searchTitle: 'दवा की उपलब्धता देखें',
    searchSub: 'आने से पहले हमारी स्टॉक सूची देखें। ऑनलाइन ऑर्डर नहीं, बस कॉल करें या दुकान पर आएँ।',
    searchLabel: 'दवा का नाम, साल्ट या श्रेणी',
    searchPlaceholder: 'जैसे पैरासिटामोल, खांसी की सिरप, ORS',
    categoryLabel: 'श्रेणी',
    categoryAll: 'सभी श्रेणियाँ',
    inStockOnly: 'केवल उपलब्ध दवाएँ',
    results: '{n} दवाएँ',
    resultsOne: '1 दवा',
    noResults: 'सूची में नहीं मिली। कृपया कॉल करें: दवा उपलब्ध हो सकती है या मँगाई जा सकती है।',
    showMore: 'और देखें',
    status_in_stock: 'उपलब्ध',
    status_low: 'कम स्टॉक',
    status_out_of_stock: 'उपलब्ध नहीं',
    rx: 'दुकान पर पर्चा ज़रूरी',
    updated: 'स्टॉक सूची अपडेट: {date}',
    stale: 'यह सूची 7 दिन से पुरानी है। कृपया कॉल करके पुष्टि करें।',
    call: 'कॉल करके पूछें',
    whatsapp: 'व्हाट्सऐप',
    directions: 'रास्ता',
    demoContactNote: 'डेमो: ये बटन Xalveriq का व्हाट्सऐप खोलते हैं, असली फ़ार्मेसी नहीं।',
    storeInfo: 'दुकान की जानकारी',
    hours: 'खुलने का समय',
    address: 'पता',
    licences: 'ड्रग लाइसेंस',
    pharmacist: 'पंजीकृत फ़ार्मासिस्ट',
    registration: 'पंजीकरण संख्या',
    disclaimer: 'उपलब्धता दुकान द्वारा अपडेट की जाती है और दिन में बदल सकती है। आने से पहले कॉल करें। यह वेबसाइट ऑनलाइन दवा नहीं बेचती, पर्चे नहीं लेती और चिकित्सा सलाह नहीं देती। आपात स्थिति में 112 पर कॉल करें।',
    footerBy: 'वेबसाइट: Xalveriq',
    loading: 'स्टॉक सूची लोड हो रही है…',
    loadError: 'स्टॉक सूची लोड नहीं हुई। कृपया दुकान पर कॉल करें।',
    sampleData: 'नमूना डेटा',
    dashTitle: 'फ़ार्मेसी डैशबोर्ड',
    dashDemo: 'डेमो डैशबोर्ड: कोई लॉगिन नहीं, डेटा केवल इसी ब्राउज़र में सेव होता है। ग्राहकों के डैशबोर्ड में सुरक्षित लॉगिन और क्लाउड डेटाबेस होता है।',
    viewSite: 'वेबसाइट देखें',
    tabOverview: 'सारांश',
    tabMedicines: 'दवाएँ',
    tabUpload: 'स्टॉक अपलोड',
    tabPublish: 'प्रकाशित करें',
    tabHistory: 'इतिहास',
    tabQr: 'QR कोड',
    tabProfile: 'दुकान प्रोफ़ाइल',
    statTotal: 'दवाएँ',
    statIn: 'उपलब्ध',
    statLow: 'कम स्टॉक',
    statOut: 'उपलब्ध नहीं',
    lastPublished: 'वेबसाइट पिछली बार अपडेट',
    daysAgo: '{n} दिन पहले',
    today: 'आज',
    weeklyDue: 'साप्ताहिक स्टॉक अपडेट बाकी है। नई स्टॉक सूची अपलोड करें और प्रकाशित करें।',
    weeklyOk: 'साप्ताहिक स्टॉक अपडेट समय पर है।',
    pendingChanges: 'अप्रकाशित बदलाव: {a} जोड़ी, {u} बदली, {r} हटाई गईं।',
    noPending: 'कोई अप्रकाशित बदलाव नहीं।',
    addMedicine: 'दवा जोड़ें',
    exportCsv: 'CSV डाउनलोड',
    filterStatus: 'स्थिति',
    allStatuses: 'सभी',
    colName: 'दवा',
    colStrengthForm: 'ताकत / प्रकार',
    colCategory: 'श्रेणी',
    colQty: 'मात्रा',
    colStatus: 'स्थिति',
    colRx: 'पर्चा',
    colActions: 'बदलें',
    edit: 'बदलें',
    del: 'हटाएँ',
    confirmDelete: '"{name}" को सूची से हटाएँ?',
    save: 'सेव करें',
    cancel: 'रद्द करें',
    close: 'बंद करें',
    editTitle: 'दवा बदलें',
    addTitle: 'दवा जोड़ें',
    fName: 'दवा का नाम',
    fNameHi: 'हिंदी नाम (वैकल्पिक)',
    fGeneric: 'जेनेरिक / साल्ट',
    fStrength: 'ताकत',
    fForm: 'प्रकार',
    fCategory: 'श्रेणी',
    fManufacturer: 'कंपनी',
    fPack: 'पैक',
    fQty: 'मात्रा',
    fStatus: 'उपलब्धता',
    fStatusAuto: 'मात्रा से तय करें',
    fRx: 'पर्चा ज़रूरी (शेड्यूल H / H1)',
    upTitle: 'साप्ताहिक स्टॉक सूची अपलोड करें',
    upStep1: 'टेम्पलेट डाउनलोड करें, या बिलिंग सॉफ़्टवेयर से Excel (.xlsx) या CSV निकालें।',
    upTemplate: 'टेम्पलेट डाउनलोड (CSV)',
    upStep2: 'फ़ाइल चुनें',
    upChoose: 'Excel या CSV फ़ाइल चुनें',
    upReading: 'फ़ाइल पढ़ी जा रही है…',
    upSummary: '{rows} पंक्तियाँ पढ़ीं: {valid} तैयार, {bad} में गलती, {dup} दोहराई गईं।',
    upUnknown: 'छोड़े गए कॉलम: {cols}',
    upProblems: 'ठीक करने वाली पंक्तियाँ (इन्हें छोड़ दिया जाएगा)',
    upPreview: 'पूर्वावलोकन (पहली 20 दवाएँ)',
    row: 'पंक्ति',
    alreadyListed: 'पहले से सूची में है',
    upMode: 'यह अपलोड कैसे लागू करें?',
    upMerge: 'अपडेट करें और जोड़ें: इस फ़ाइल में न होने वाली दवाएँ रहने दें',
    upReplace: 'पूरी सूची इस फ़ाइल से बदलें',
    upApply: 'ड्राफ़्ट में लागू करें',
    upApplied: 'ड्राफ़्ट अपडेट: {a} जोड़ी, {u} बदली, {r} हटाई। जाँचें, फिर प्रकाशित करें।',
    upNote: 'अपलोड केवल ड्राफ़्ट बदलता है। प्रकाशित करने के बाद ग्राहक इसे देखते हैं।',
    pubTitle: 'वेबसाइट पर प्रकाशित करें',
    pubPreview: 'वेबसाइट का पूर्वावलोकन',
    pubNow: 'अभी प्रकाशित करें',
    pubDiscard: 'ड्राफ़्ट बदलाव हटाएँ',
    pubDone: 'प्रकाशित। आपकी वेबसाइट पर अब {n} दवाएँ हैं।',
    pubNothing: 'प्रकाशित करने के लिए कुछ नहीं।',
    pubDiscarded: 'ड्राफ़्ट को प्रकाशित सूची पर वापस किया गया।',
    histTitle: 'अपडेट इतिहास',
    histEmpty: 'अभी कोई अपडेट नहीं।',
    qrTitle: 'प्रिंट करने योग्य QR कोड',
    qrSub: 'प्रिंट करके काउंटर पर लगाएँ। ग्राहक स्कैन करके उपलब्धता देखें।',
    qrScan: 'दवा की उपलब्धता देखने के लिए स्कैन करें',
    qrPrint: 'पोस्टर प्रिंट करें',
    qrDownload: 'SVG डाउनलोड',
    profTitle: 'दुकान प्रोफ़ाइल',
    profSave: 'प्रोफ़ाइल सेव करें',
    profSaved: 'प्रोफ़ाइल सेव हो गई।',
    profReset: 'डेमो डेटा रीसेट करें',
    profResetConfirm: 'इस ब्राउज़र का सारा डेमो डेटा रीसेट करें?',
    profResetDone: 'डेमो डेटा रीसेट हो गया।',
    errStorageFull: 'इस ब्राउज़र में जगह नहीं बची। कुछ दवाएँ हटाएँ या छोटी फ़ाइल लें।',
    'err_name-required': 'नाम नहीं है',
    'err_qty-invalid': 'मात्रा पूरी संख्या होनी चाहिए',
    'err_status-invalid': 'स्थिति समझ नहीं आई (उपलब्ध, कम या उपलब्ध नहीं लिखें)',
    'err_status-or-qty-required': 'मात्रा या स्थिति लिखें',
  },
};

/** @typedef {'en'|'hi'} Lang */

/**
 * @param {Lang} lang
 * @param {string} key
 * @param {Record<string, string|number>} [vars]
 */
export function t(lang, key, vars) {
  const s = (DICT[lang] && DICT[lang][key]) ?? DICT.en[key] ?? key;
  return vars ? s.replace(/\{(\w+)\}/g, (_m, k) => String(vars[k] ?? '')) : s;
}

/** Pick an English/Hindi value from a profile field. @param {unknown} v @param {Lang} lang */
export function pick(v, lang) {
  if (v && typeof v === 'object') {
    const o = /** @type {Record<string, unknown>} */ (v);
    return String(o[lang] || o.en || '');
  }
  return v == null ? '' : String(v);
}

/** Apply translations to [data-i18n] and [data-i18n-placeholder] elements. @param {ParentNode} root @param {Lang} lang */
export function applyI18n(root, lang) {
  root.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(lang, el.getAttribute('data-i18n')); });
  root.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
    el.setAttribute('placeholder', t(lang, el.getAttribute('data-i18n-placeholder')));
  });
  root.querySelectorAll('[data-i18n-label]').forEach((el) => {
    el.setAttribute('aria-label', t(lang, el.getAttribute('data-i18n-label')));
  });
}

/** @param {Storage|{getItem:Function}} storage @returns {Lang} */
export function loadLang(storage) {
  try {
    const v = storage.getItem('xq-pharmacy:lang');
    if (v === 'hi' || v === 'en') return v;
  } catch { /* ignore */ }
  const nav = typeof navigator !== 'undefined' ? navigator.language || '' : '';
  return nav.toLowerCase().startsWith('hi') ? 'hi' : 'en';
}

/** @param {Storage|{setItem:Function}} storage @param {Lang} lang */
export function saveLang(storage, lang) {
  try { storage.setItem('xq-pharmacy:lang', lang); } catch { /* ignore */ }
}

/** Date in the chosen language, e.g. "8 Dec 2026". @param {string} iso @param {Lang} lang */
export function formatDate(iso, lang) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return d.toISOString().slice(0, 10);
  }
}

/** @param {string} iso @param {Lang} lang */
export function formatDateTime(iso, lang) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  try {
    return d.toLocaleString(lang === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });
  } catch {
    return d.toISOString().slice(0, 16).replace('T', ' ');
  }
}
