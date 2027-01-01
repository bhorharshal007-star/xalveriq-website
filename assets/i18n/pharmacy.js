// Hindi reading aid for Pharmacy Discovery. Keep catalogue identifiers and formal estimates in English.
(() => {
  const translations = {
    'Explore the sample store and dashboard →': 'डेमो स्टोर और डैशबोर्ड देखें →',
    'A searchable website for': 'आपकी',
    'your pharmacy.': 'फार्मेसी की वेबसाइट पर स्टॉक खोजें।',
    'Show medicine availability and licence details on mobile. Review each stock update in your dashboard before it goes live.': 'मोबाइल पर दवा की उपलब्धता और लाइसेंस की जानकारी दिखाएँ। हर बदलाव को प्रकाशित करने से पहले डैशबोर्ड में जाँचें।',
    'Owner sign in': 'मालिक साइन इन',
    'Pharmacy Discovery': 'फ़ार्मेसी डिस्कवरी',
    'View Medical Store Demo': 'मेडिकल स्टोर डेमो देखें',
    'Explore Plans': 'प्लान देखें',
    'Choose your website type': 'अपनी वेबसाइट का प्रकार चुनें',
    'Medical Store Website': 'मेडिकल स्टोर वेबसाइट',
    'Hospital Website with Pharmacy Section': 'फ़ार्मेसी अनुभाग सहित अस्पताल वेबसाइट',
    'Hospital templates — Coming soon': 'अस्पताल टेम्पलेट — जल्द आ रहे हैं',
    'Enquire About Hospital Websites': 'अस्पताल वेबसाइट के लिए पूछताछ करें',
    'Medical store demo': 'मेडिकल स्टोर डेमो',
    'Hospital website templates': 'अस्पताल वेबसाइट टेम्पलेट',
    'Coming soon': 'जल्द आ रहा है',
    'How stock updates work': 'स्टॉक अपडेट कैसे काम करते हैं',
    '01 · Upload or edit': '01 · अपलोड या संपादन करें',
    '02 · Review and approve': '02 · जाँचें और मंज़ूर करें',
    '03 · Publish': '03 · प्रकाशित करें',
    'Self-service stock updates are included in the plan.': 'स्व-सेवा स्टॉक अपडेट प्लान में शामिल हैं।',
    'Transparent yearly plans': 'पारदर्शी वार्षिक प्लान',
    '/year': '/वर्ष',
    'First-year total': 'पहले वर्ष का कुल',
    '50% booking advance': '50% बुकिंग अग्रिम',
    'Your annual estimate': 'आपका वार्षिक अनुमान',
    'Add capabilities when you need them': 'ज़रूरत अनुसार सुविधाएँ जोड़ें',
    'Frequently asked questions': 'अक्सर पूछे जाने वाले सवाल',
    'Request written quote': 'लिखित कोटेशन माँगें',
    'Book a demo': 'डेमो बुक करें',
    'View yearly cost breakdown': 'वार्षिक खर्च का विवरण देखें',
    'Basic hosting on an Xalveriq subdomain is included within the agreed plan limits. A custom domain is quoted separately.': 'तय सीमा के भीतर Xalveriq सबडोमेन पर बेसिक होस्टिंग शामिल है। कस्टम डोमेन की कीमत अलग से बताई जाती है।'
  };
  const p = window.XQ_PHARMACY;
  translations[p.start] = p.money(p.plans.basic.annual) + '/वर्ष से + ' + p.money(p.plans.basic.setup) + ' एक बार सेटअप';
  translations[p.money(p.maintenance) + '/month'] = p.money(p.maintenance) + '/माह';
  const label = document.getElementById('language');
  if (!label) return;
  const walker = document.createTreeWalker(document.querySelector('main'), NodeFilter.SHOW_TEXT);
  const entries = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const src = node.data;
    if (Object.hasOwn(translations, src.trim())) entries.push({ node, src, hi: src.replace(src.trim(), translations[src.trim()]) });
  }
  function set(hi) {
    for (const entry of entries) {
      // The estimate renderer can replace labels after the initial scan.
      if (!entry.node.isConnected || !entry.node.parentElement) continue;
      entry.node.data = hi ? entry.hi : entry.src;
      entry.node.parentElement.lang = hi ? 'hi' : 'en';
    }
    label.textContent = hi ? 'English' : 'हिंदी';
    label.lang = hi ? 'en' : 'hi';
    label.setAttribute('aria-label', hi ? 'Read overview in English' : 'हिंदी में जानकारी');
    label.title = hi ? 'Hindi overview · Detailed tables and estimates in English' : 'हिंदी में सारांश';
  }
  label.onclick = () => {
    const hi = label.lang === 'hi';
    set(hi);
    try { localStorage.setItem('xq-ph-lang', hi ? 'hi' : 'en'); } catch { /* Optional preference. */ }
  };
  try { if (localStorage.getItem('xq-ph-lang') === 'hi') set(true); } catch { /* Defaults to English. */ }
})();
