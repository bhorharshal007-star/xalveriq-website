// Hindi reading aid for the offer. Keep catalogue identifiers and estimate documents in English.
(() => {
  const translations = {
    "Owner sign in": "मालिक साइन इन",
    "· Pharmacy website and stock disclosures ·": "· फ़ार्मेसी वेबसाइट और स्टॉक की जानकारी ·",
    "Read the guidance ↓": "निर्देश पढ़ें ↓",
    "Uttar Pradesh · 24 November 2026": "उत्तर प्रदेश · 24 नवंबर 2026",
    "UP FSDA pharmacy guidance": "यूपी एफएसडीए के फ़ार्मेसी निर्देश",
    "The state’s press release explains the FSDA order of 1 October 2026. It covers public pharmacy information, weekly stock updates and additional price disclosures for certain hospital pharmacies.": "राज्य की प्रेस विज्ञप्ति में 1 अक्टूबर 2026 के एफएसडीए आदेश की जानकारी है। इसमें फ़ार्मेसी की सार्वजनिक जानकारी, साप्ताहिक स्टॉक और कुछ अस्पताल फ़ार्मेसियों के लिए कीमतें प्रकाशित करने का उल्लेख है।",
    "Read the government update ↗": "सरकारी प्रेस विज्ञप्ति पढ़ें ↗",
    "At the pharmacy counter": "फ़ार्मेसी काउंटर पर",
    "Publish licence and pharmacist details alongside the weekly stock list. Xalveriq gives your team an approval step and a printable QR poster that opens your public catalogue.": "साप्ताहिक स्टॉक सूची के साथ लाइसेंस और फ़ार्मासिस्ट की जानकारी प्रकाशित करें। Xalveriq पर आपकी टीम सूची मंज़ूर कर सकती है और उसे खोलने वाला QR पोस्टर प्रिंट कर सकती है।",
    "For hospital pharmacies": "अस्पताल फ़ार्मेसियों के लिए",
    "The release discusses PTR and PTC disclosure where inpatients have limited purchasing options. Configured Enterprise counters can publish approved prices with the pack or unit and effective date.": "जहाँ भर्ती मरीजों के पास दवा खरीदने के विकल्प सीमित हैं, वहाँ विज्ञप्ति में PTR और PTC के खुलासे का उल्लेख है। कॉन्फ़िगर किए गए Enterprise काउंटर पैक या इकाई और लागू तारीख के साथ मंज़ूर कीमतें प्रकाशित कर सकते हैं।",
    'Help customers check':'ग्राहकों को आने से पहले',
    'medicine availability':'दवा की उपलब्धता',
    'before they visit.':'जाँचने दें।',
    'Upload a stock file, review changes and publish a searchable list on your pharmacy’s website.':'स्टॉक फ़ाइल अपलोड करें, बदलाव जाँचें और अपनी फ़ार्मेसी की वेबसाइट पर खोजने योग्य सूची प्रकाशित करें।',
    'Basic hosting and domain cost extra.':'Basic में होस्टिंग और डोमेन का खर्च अलग है।',
    'Try the sample store':'नमूना स्टोर देखें',
    'Compare plans':'प्लान की तुलना करें',
    'Fictional sample store · Demo data':'काल्पनिक दुकान · नमूना डेटा',
    'Choose your pharmacy type':'फ़ार्मेसी का प्रकार चुनें',
    'Retail Pharmacy':'रिटेल फ़ार्मेसी',
    'Hospital Pharmacy':'अस्पताल फ़ार्मेसी',
    'Retail customers scan your counter QR to search stock, check the last publication date and see your licence and pharmacist details.':'ग्राहक काउंटर का QR स्कैन करके स्टॉक खोज सकते हैं और अंतिम प्रकाशन की तारीख, लाइसेंस और फ़ार्मासिस्ट की जानकारी देख सकते हैं।',
    'Hospital teams can discuss departmental counters and authorised price publication. Enterprise includes branch and PTR/PTC tools, subject to configuration.':'अस्पताल के विभागीय काउंटर और अधिकृत मूल्य प्रकाशन की ज़रूरतें बताएं। Enterprise में शाखा और PTR/PTC टूल शामिल हैं। उपयोग से पहले सेटअप ज़रूरी है।',
    'I need PTR/PTC publication tools (Enterprise only)':'मुझे PTR/PTC प्रकाशन टूल चाहिए (सिर्फ़ Enterprise)',
    'Changing pharmacy type never changes your price.':'फ़ार्मेसी का प्रकार बदलने से कीमत नहीं बदलती।',
    'How it works':'यह कैसे काम करता है',
    'From stock file to shop counter':'स्टॉक फ़ाइल से दुकान के काउंटर तक',
    'Upload Excel or CSV':'Excel या CSV अपलोड करें',
    'Export a file from your billing software and upload it. Direct sync needs a compatible integration.':'बिलिंग सॉफ़्टवेयर से फ़ाइल निकालकर अपलोड करें। सीधे सिंक के लिए संगत इंटीग्रेशन ज़रूरी है।',
    'Review changes':'बदलाव जाँचें',
    'Check quantities and fix rejected rows. The owner decides which changes are ready.':'मात्रा जाँचें और त्रुटियाँ सुधारें। मालिक तय करते हैं कि कौन से बदलाव प्रकाशित करने हैं।',
    'Publish and share':'प्रकाशित और साझा करें',
    'Approve the list, publish it and display the QR poster at your counter.':'सूची मंज़ूर करके प्रकाशित करें और काउंटर पर QR पोस्टर लगाएँ।',
    'For new enquiries':'नई पूछताछ के लिए',
    'Compare pharmacy plans':'फ़ार्मेसी प्लान की तुलना करें',
    'Every plan includes your website, owner portal, inventory, medicine and composition search, QR poster and':'हर प्लान में वेबसाइट, मालिक का पोर्टल, स्टॉक, दवा और कंपोज़िशन की खोज, QR पोस्टर और',
    'free custom logo design and integration.':'मुफ़्त लोगो डिज़ाइन और इंटीग्रेशन शामिल हैं।',
    'Recommended':'सुझाया गया',
    '/month':'/माह',
    'Setup + first month':'सेटअप + पहला महीना',
    'Hosting and domain extra':'होस्टिंग और डोमेन अलग',
    'Hosting and domain included':'होस्टिंग और डोमेन शामिल',
    'Optional managed edits ·':'वैकल्पिक बदलाव सेवा ·',
    'Update your own stock at no extra cost. Bug fixes and core support stay included. For help with minor edits and your inventory files, request up to four changes and two hours total per month, subject to written scope. You approve every publication. We don’t audit or automatically verify stock.':'स्टॉक खुद अपडेट करने का अतिरिक्त शुल्क नहीं है। तकनीकी मदद और बग सुधार शामिल हैं। लिखित सहमति के अनुसार हर महीने छोटे बदलाव और स्टॉक फ़ाइलों के लिए अधिकतम चार अनुरोध और कुल दो घंटे प्रस्तावित हैं। प्रकाशन के लिए आपकी मंज़ूरी ज़रूरी है। हम स्टॉक का ऑडिट या स्वतः सत्यापन नहीं करते।',
    'Xalveriq is an independent software provider. The pharmacy verifies its details, determines applicable disclosures and approves stock updates. A subscription does not guarantee regulatory approval.':'Xalveriq स्वतंत्र सॉफ़्टवेयर प्रदाता है। फ़ार्मेसी अपनी जानकारी सत्यापित करती है, लागू खुलासे तय करती है और स्टॉक अपडेट मंज़ूर करती है। सदस्यता से नियामक स्वीकृति की गारंटी नहीं मिलती।',
    'Optional modules':'वैकल्पिक सुविधाएँ',
    'What else do you need?':'और क्या चाहिए?',
    'These are planned options for discussion. Requests go into your brief, with prices confirmed separately. Nothing here increases your estimate.':'ये प्रस्तावित विकल्प सिर्फ़ चर्चा के लिए हैं। कीमत अलग से तय होगी। इन्हें चुनने पर अभी अनुमान नहीं बढ़ेगा।',
    'Your estimate':'आपका अनुमान',
    'Quoted separately':'अलग से कीमत तय होगी',
    'First month':'पहला महीना',
    'Includes setup':'सेटअप सहित',
    'Then each month':'फिर हर महीने',
    'View cost breakdown':'खर्च का विवरण देखें',
    'Common questions':'आम सवाल',
    'Request written quote':'लिखित कोटेशन माँगें',
    'Book a Google Meet demo':'Google Meet डेमो बुक करें'
  };
  const p = window.XQ_PHARMACY;
  translations[p.start] = p.money(p.plans.basic.monthly) + '/माह से + ' + p.money(p.plans.basic.setup) + ' एक बार सेटअप';
  translations[p.money(p.maintenance)+'/month'] = p.money(p.maintenance)+'/माह';
  for (const plan of Object.values(p.plans)) translations['+ '+p.money(plan.setup)+' one-time setup'] = '+ '+p.money(plan.setup)+' एक बार सेटअप';
  const label = document.getElementById('language');
  const walker = document.createTreeWalker(document.querySelector('main'),NodeFilter.SHOW_TEXT);
  const entries = [];
  while (walker.nextNode()) {
    const node = walker.currentNode;
    const src = node.data;
    if (Object.hasOwn(translations, src.trim())) entries.push({ node, src, hi:src.replace(src.trim(),translations[src.trim()]) });
  }
  function set(hi) {
    for (const entry of entries) {
      entry.node.data = hi ? entry.hi : entry.src;
      entry.node.parentElement.lang = hi ? 'hi' : 'en';
    }
    label.textContent = hi ? 'English' : 'हिंदी';
    label.lang = hi ? 'en' : 'hi';
    label.setAttribute('aria-label',hi ? 'Read overview in English' : 'हिंदी में जानकारी');
    label.title = hi ? 'Hindi overview · Detailed tables and estimates in English' : 'हिंदी में सारांश';
  }
  label.onclick = () => {
    const hi = label.lang === 'hi';
    set(hi);
    try { localStorage.setItem('xq-ph-lang',hi?'hi':'en'); } catch { /* Optional preference. */ }
  };
  try { if (localStorage.getItem('xq-ph-lang') === 'hi') set(true); } catch { /* Defaults to English. */ }
})();
