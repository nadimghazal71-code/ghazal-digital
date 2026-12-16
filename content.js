/*
  All the text on the site, in three languages for the Lebanese market:
    en — English. The default.
    ar — Arabic (Modern Standard, right-to-left; dir: "rtl").
    lb — Lebanese Arabic in Latin letters (Arabizi), kept as a third option.
  All have the same shape; script.js renders whichever is active, with a
  switch in the navbar. The order of the keys below sets the default: the
  first one is what a new visitor sees.

  Written in company voice ("we" / "ne7na"). No personal name, photo, email
  address or phone number is shown on the page; visitors reach you through
  the two forms and the WhatsApp button.

  Things you'll most likely want to change:
    - BRAND.whatsapp     the number every WhatsApp button opens
    - BRAND.formEndpoint where the forms deliver (info@ghazaldigital.com, which
                         forwards to the company Gmail). FormSubmit asks this
                         address to confirm once before anything arrives.
    - contact.forms      the two enquiry forms: fields and choices
*/
const BRAND = {
  name: "Ghazal — Digital Solutions",
  whatsapp: "https://wa.me/9613998193",
  formEndpoint: "https://formsubmit.co/ajax/info@ghazaldigital.com",
  // Our own product, a separate app served by Cloudflare at ghazaldigital.com/talabiyye
  talabiyye: "https://ghazaldigital.com/talabiyye"
};

// Ad / link tag (?src=ig-reel-1, or utm_campaign / utm_source), remembered for 30 days.
// It is sent with every form and added to every WhatsApp message, so we know which ad brought the enquiry.
const SRC = (() => {
  try {
    const q = new URLSearchParams(location.search);
    const fresh = (q.get("src") || q.get("utm_campaign") || q.get("utm_source") || "").trim().toLowerCase();
    if (/^[a-z0-9._-]{1,40}$/.test(fresh)) { localStorage.setItem("gd_src", JSON.stringify({ src: fresh, at: Date.now() })); return fresh; }
    const s = JSON.parse(localStorage.getItem("gd_src") || "null");
    return s && Date.now() - s.at < 30 * 86400000 ? s.src : "";
  } catch (e) { return ""; }
})();

// Sent with every enquiry
const PAGE = { region: "Lebanon", source: SRC };

const waTag = text => (SRC ? text + "\n(" + SRC + ")" : text);
const wa = text => BRAND.whatsapp + "?text=" + encodeURIComponent(waTag(text));

const CONTENT = {
  en: {
    langLabel: "EN",
    htmlLang: "en",
    meta: {
      title: "Ghazal — Digital Solutions | Apps, websites & systems for your business",
      description: "Custom websites, apps and business systems for shops and small businesses in Lebanon. See your first prototype for free."
    },
    nav: [["#services", "What we do"], ["#talabiyye", "Talabiyye"], ["#process", "How it works"], ["#contact", "Contact"]],
    langSwitch: { aria: "Change language" },
    call: { label: "Chat with us on WhatsApp", href: wa("Hi, I saw your website and I'd like to ask about something for my business."), style: "whatsapp" },

    demos: "Live demos",
    sera: {
      tag: "SERA · Interactive demo",
      heading: "Dinner above Raouché",
      text: "Drag the sun to choose your dinner time. Pick a rooftop table overlooking the sea and save a personalised invitation.",
      action: "Try SERA"
    },
    freshfold: {
      tag: "FreshFold · Interactive demo",
      heading: "Run a Beirut laundry for a day",
      text: "Book a pickup as a customer. Then switch to the owner’s dashboard to assign a driver, track the wash and record a payment.",
      action: "Try FreshFold"
    },
    hero: {
      "title": "Orders, stock and deliveries.",
      "accent": "One system.",
      "text": "We build websites and apps for Lebanese businesses. Try handling an order at a Beirut bakery.",
      "location": "Software studio in Lebanon",
      "start": "Start a project",
      "talk": "Let’s talk",
      "about": "About",
      "menu": "Menu",
      "demo": {
        "demo": "Interactive demo",
        "shop": "Hamra Bakery",
        "order": "Order",
        "item": "Zaatar man’oushe",
        "area": "Deliver to Gemmayze",
        "stock": "Dough balls left",
        "driver": "Choose a driver",
        "names": [
          "Jad",
          "Maya"
        ],
        "states": [
          "New order",
          "Stock updated",
          "Out for delivery"
        ],
        "actions": [
          "Accept order",
          "Assign driver",
          "Try again"
        ],
        "pending": "Unassigned",
        "assigned": "Driver"
      },
      "offer": "<b>We show you a first prototype for free</b>, then we talk about payment. You know the exact price before you commit to anything."
    },

    wizard: {
      open: "Help me choose",
      banner: "Not sure which form? Let us help you choose.",
      close: "Close",
      back: "← Back",
      next: "Next →",
      stepLabel: "Step {n} of {total}",
      category: { q: "What are you looking for?", hint: "Pick one." },
      details: { q: "What should it do?", hint: "Pick everything that applies." },
      timing: { q: "When do you need it?", hint: "Not sure? Skip ahead." },
      contact: { q: "Almost done — where can we reach you?", summary: "Your request", name: "Your name", phone: "WhatsApp number", note: "Anything else? (optional)", send: "Send request", whatsapp: "Or send it on WhatsApp" },
      categories: [
        { id: "website", title: "Website", text: "Be found online and get customers",
          details: ["A page that presents my business", "Online shop / take orders", "Bookings & appointments", "Menu or product catalogue"] },
        { id: "app", title: "App", text: "For your staff or your customers",
          details: ["For my staff to log stock, orders or deliveries", "For my customers to order or book", "Loyalty points & offers", "Works without internet"] },
        { id: "both", title: "Website + App", text: "Everything working together",
          details: ["Customers order online, staff handle it in the app", "Bookings online, managed from a phone", "Catalogue on the site, orders in the app", "Not sure yet — help me plan it"] },
        { id: "system", title: "Business system", text: "Stock, orders and staff in one place",
          details: ["Stock & inventory", "Orders & deliveries", "Customers & follow-ups", "Staff, shifts & tasks", "Dashboard & reports"] },
        { id: "billing", title: "Billing & invoices", text: "Invoices, receipts and who owes what",
          details: ["Print-ready invoices & receipts", "Track who owes me money", "Monthly statement per client", "Export for the accountant"] },
        { id: "fix", title: "Fix or improve", text: "Something you have isn't working well",
          details: ["My website is slow or broken", "My app has problems", "My Excel is out of control", "Automate work we repeat every day", "Connect programs that don't talk"] }
      ],
      timeline: ["As soon as possible", "Within 1–3 months", "No rush"],
      subject: "Guided request — Ghazal Digital",
      required: "Please add your name and WhatsApp number.",
      sending: "Sending…",
      done: { title: "Got it! 🎉", text: "We'll message you on WhatsApp shortly.", close: "Done" },
      error: "Something went wrong. Try again, or send it on WhatsApp.",
      wa: { intro: "Hi! I used the guide on your website.", category: "I'm looking for", details: "It should cover", timeline: "When", name: "Name", note: "Note" }
    },

    services: {
      tag: "Services",
      heading: "What we build",
      paths: [
        {
          "id": "website",
          "title": "Websites & stores",
          "lead": "Give customers a place to browse your products, book a service or place an order from their phone."
        },
        {
          "id": "system",
          "title": "Business systems",
          "lead": "Track orders, stock and payments in one place. Give your team a simpler way to log work on the go."
        },
        {
          "id": "fix",
          "title": "Fixes & automation",
          "lead": "Fix a slow site, connect your tools or turn hours of copying data into an automatic report."
        }
      ]
    },

    product: {
      tag: "Our product",
      heading: "Talabiyye keeps your orders in one place",
      text: "Selling on Instagram or WhatsApp? Put a single order link in your bio. Customers place their own orders, and you can track stock, deliveries and cash collected by each driver.",
      points: ["Order link for your Instagram bio", "Stock updates by itself", "Drivers and cash in USD and LBP", "Ready-made WhatsApp messages"],
      cta: "See Talabiyye →"
    },

    process: {
      tag: "How it works",
      heading: "From first chat to a working system",
      steps: [
        { n: "1", title: "Free chat", text: "Half an hour on WhatsApp or a video call. You show us how you work today, and we tell you honestly whether software is the answer." },
        { n: "2", title: "Free prototype", text: "We build a first version (a prototype) and show it to you on your phone. You pay nothing up to here." },
        { n: "3", title: "Then we talk payment", text: "If you like it, you get everything in writing: what's left to build, how long it takes and what it costs. Then we finish it, train your staff and stay on hand. If you don't like it, you pay nothing." }
      ]
    },

    why: {
      tag: "Why us",
      heading: "Built for how business works in Lebanon",
      items: [
        { title: "Works without internet", text: "Power gone? Internet down? The system keeps going and syncs when the line is back." },
        { title: "On WhatsApp", text: "Orders, invoices and reports arrive on WhatsApp — where you and your customers already are." },
        { title: "Clear prices", text: "Everything in dollars and in writing from the start. Nothing hidden." },
        { title: "One contact, start to finish", text: "You talk to the same person from the first chat to the last fix — not a call centre. And we answer." }
      ]
    },

    about: {
      tag: "About us",
      heading: "Who we are",
      text: "Ghazal — Digital Solutions builds and fixes practical software for shops and small businesses. Our background is banking and fintech software, where every number has to be right. We talk to you in plain language and stay with you from the first chat to the last fix."
    },

    contact: {
      tag: "Contact",
      heading: "Tell us what you need",
      text: "A rough idea is enough. Pick the form that fits and write us a few lines — or message us straight on WhatsApp.",
      quick: { title: "Prefer to chat?", text: "Message us on WhatsApp and we will get back to you shortly." },
      tabsLabel: "Choose a form",
      sending: "Sending…",
      success: "Got it! We'll get back to you shortly.",
      error: "Something went wrong. Try again, or message us on WhatsApp.",
      forms: {
        fix: {
          tab: "Fix / automate",
          intro: "Something not working, outdated, or eating your time?",
          subject: "Fix / upgrade / automate — Ghazal Digital",
          submit: "Send",
          fields: [
            { name: "name", label: "Your name", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "WhatsApp number", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "Email (optional)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "Shop or company name (optional)", type: "text", half: true, autocomplete: "organization" },
            { name: "topic", label: "What needs fixing?", type: "select", required: true, half: true,
              options: ["A website", "An app or system", "Excel or a paper notebook", "Programs that should work together", "Something else"] },
            { name: "urgency", label: "How urgent is it?", type: "select", half: true,
              options: ["It's broken right now", "In the coming weeks", "Just asking"] },
            { name: "message", label: "What's the problem, or what's eating your time?", type: "textarea", required: true }
          ]
        },
        build: {
          tab: "App or website",
          intro: "A new website, a new app, or a better version of what you have.",
          subject: "Build / upgrade — Ghazal Digital",
          submit: "Send",
          fields: [
            { name: "name", label: "Your name", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "WhatsApp number", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "Email (optional)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "Shop or company name (optional)", type: "text", half: true, autocomplete: "organization" },
            { name: "project", label: "What do you need?", type: "select", required: true,
              options: ["A new website", "Upgrade my existing website", "A new app for staff or customers", "Upgrade my existing app", "An internal system or dashboard", "Not sure yet"] },
            { name: "timeline", label: "When do you need it?", type: "select",
              options: ["As soon as possible", "Within 1–3 months", "Later on", "No rush"] },
            { name: "message", label: "Tell us about your business and what you need", type: "textarea", required: true }
          ]
        }
      }
    },

    footer: {
      copy: "© {year} Ghazal — Digital Solutions",
      legal: "Legal & privacy"
    }
  },

  ar: {
    langLabel: "عربي",
    htmlLang: "ar",
    dir: "rtl",
    meta: {
      title: "Ghazal — Digital Solutions | تطبيقات ومواقع وأنظمة لعملك",
      description: "مواقع وتطبيقات وأنظمة لإدارة أعمالك في لبنان. نعرض عليك النموذج الأول مجانًا."
    },
    nav: [["#services", "خدماتنا"], ["#talabiyye", "Talabiyye"], ["#process", "كيف نعمل"], ["#contact", "تواصل معنا"]],
    langSwitch: { aria: "تغيير اللغة" },
    call: { label: "تواصل معنا على واتساب", href: wa("مرحبًا، رأيت موقعكم وأودّ أن أسأل عن شيء يخص عملي."), style: "whatsapp" },

    demos: "تجارب تفاعلية",
    sera: {
      tag: "SERA · تجربة تفاعلية",
      heading: "عشاء على سطح مطلّ على الروشة",
      text: "حرّك الشمس لتختار وقت العشاء، ثم اختر طاولتك المطلّة على البحر واحفظ دعوتك باسمك.",
      action: "جرّب SERA"
    },
    freshfold: {
      tag: "FreshFold · تجربة تفاعلية",
      heading: "أدِر مغسلة في بيروت ليوم واحد",
      text: "احجز موعد استلام بصفتك زبونًا، ثم انتقل إلى لوحة الإدارة لتعيين السائق ومتابعة الغسيل وتسجيل الدفعة.",
      action: "جرّب FreshFold"
    },
    hero: {
      "title": "الطلبات والمخزون والتوصيل.",
      "accent": "بنظام واحد.",
      "text": "منصمّم مواقع وتطبيقات للمحلّات بلبنان. جرّب كيف بتستلم طلب وبتبعته من فرن ببيروت.",
      "location": "استوديو برمجيات في لبنان",
      "start": "ابدأ مشروعك",
      "talk": "تواصل معنا",
      "about": "من نحن",
      "menu": "القائمة",
      "demo": {
        "demo": "تجربة تفاعلية",
        "shop": "فرن الحمرا",
        "order": "طلب",
        "item": "منقوشة زعتر",
        "area": "توصيل عالجمّيزة",
        "stock": "كرات العجين المتبقية",
        "driver": "اختار السائق",
        "names": [
          "جاد",
          "مايا"
        ],
        "states": [
          "طلب جديد",
          "تحدّث المخزون",
          "الطلب عالطريق"
        ],
        "actions": [
          "اقبل الطلب",
          "عيّن السائق",
          "جرّب من جديد"
        ],
        "pending": "بعد ما تعيّن",
        "assigned": "السائق"
      },
      "offer": "<b>نُريك أول نموذج (prototype) مجانًا</b>، ثم نتحدث عن الدفع. تعرف السعر بالتمام قبل أن تلتزم بأي شيء."
    },

    wizard: {
      open: "ساعدني في الاختيار",
      banner: "لست متأكدًا أي نموذج يناسبك؟ دعنا نساعدك.",
      close: "إغلاق",
      back: "→ رجوع",
      next: "التالي ←",
      stepLabel: "الخطوة {n} من {total}",
      category: { q: "عن ماذا تبحث؟", hint: "اختر واحدًا." },
      details: { q: "ماذا يجب أن يفعل؟", hint: "اختر كل ما ينطبق." },
      timing: { q: "متى تحتاجه؟", hint: "لست متأكدًا؟ يمكنك التخطي." },
      contact: { q: "اقتربنا من النهاية، كيف نتواصل معك؟", summary: "طلبك", name: "اسمك", phone: "رقم الواتساب", note: "شيء آخر؟ (اختياري)", send: "أرسل الطلب", whatsapp: "أو أرسله على واتساب" },
      categories: [
        { id: "website", title: "موقع إلكتروني", text: "لتكون موجودًا على الإنترنت وتجلب زبائن",
          details: ["صفحة تعرّف بعملي", "متجر إلكتروني / استقبال طلبات", "حجوزات ومواعيد", "قائمة طعام أو كتالوج منتجات"] },
        { id: "app", title: "تطبيق", text: "لفريقك أو لزبائنك",
          details: ["لفريقي ليسجّل المخزون أو الطلبات أو التوصيل", "لزبائني ليطلبوا أو يحجزوا", "نقاط وعروض للزبائن", "يعمل بدون إنترنت"] },
        { id: "both", title: "موقع + تطبيق", text: "كل شيء يعمل معًا",
          details: ["الزبون يطلب أونلاين والفريق يتابع في التطبيق", "حجوزات أونلاين وإدارتها من الهاتف", "كتالوج على الموقع وطلبات في التطبيق", "لست متأكدًا بعد، ساعدني في التخطيط"] },
        { id: "system", title: "نظام لإدارة العمل", text: "المخزون والطلبات والفريق في مكان واحد",
          details: ["المخزون والجرد", "الطلبات والتوصيل", "الزبائن والمتابعة", "الفريق والدوامات والمهام", "لوحة تحكم وتقارير"] },
        { id: "billing", title: "فواتير وحسابات", text: "فواتير وإيصالات ومن عليه مستحقات",
          details: ["فواتير وإيصالات جاهزة للطباعة", "متابعة من عليه مستحقات", "كشف حساب شهري لكل زبون", "تصدير للمحاسب"] },
        { id: "fix", title: "إصلاح أو تحسين", text: "شيء عندك لا يعمل كما يجب",
          details: ["موقعي بطيء أو معطّل", "تطبيقي فيه مشاكل", "ملف الـ Excel خرج عن السيطرة", "أتمتة عمل نكرّره كل يوم", "ربط برامج لا تتواصل مع بعضها"] }
      ],
      timeline: ["في أقرب وقت", "خلال 1–3 أشهر", "لا عجلة"],
      subject: "Guided request — Ghazal Digital",
      required: "الرجاء إضافة اسمك ورقم الواتساب.",
      sending: "جارٍ الإرسال…",
      done: { title: "وصلنا طلبك! 🎉", text: "سنراسلك على واتساب قريبًا.", close: "تم" },
      error: "حدث خطأ ما. حاول مرة أخرى، أو أرسله على واتساب.",
      wa: { intro: "مرحبًا! استخدمت الدليل على موقعكم.", category: "أبحث عن", details: "يجب أن يشمل", timeline: "متى", name: "الاسم", note: "ملاحظة" }
    },

    services: {
      tag: "خدماتنا",
      heading: "ماذا نبني لك؟",
      paths: [
        {
          "id": "website",
          "title": "مواقع ومتاجر إلكترونية",
          "lead": "اعرض منتجاتك واسمح لزبائنك بحجز موعد أو تقديم طلب من الهاتف."
        },
        {
          "id": "system",
          "title": "أنظمة لإدارة العمل",
          "lead": "تابع الطلبات والمخزون والمدفوعات في مكان واحد وسهّل على فريقك تسجيل العمل من الهاتف."
        },
        {
          "id": "fix",
          "title": "إصلاح وأتمتة",
          "lead": "نسرّع موقعك ونربط برامجك ونحوّل إدخال البيانات المتكرّر إلى تقارير تلقائية."
        }
      ]
    },

    product: {
      tag: "منتجنا",
      heading: "Talabiyye: كل طلبات Instagram وواتساب في مكان واحد",
      text: "لا تحتاج نظامًا خاصًا؟ ابدأ اليوم مع Talabiyye: رابط واحد في البايو، الزبون يطلب بنفسه، وأنت ترى الطلبات والمخزون والسائقين والمبالغ النقدية التي يحصّلونها.",
      points: ["رابط للطلبات في بايو Instagram", "المخزون يتحدّث تلقائيًا", "السائقون والنقد بالدولار والليرة", "رسائل واتساب جاهزة"],
      cta: "اكتشف Talabiyye ←"
    },

    process: {
      tag: "كيف نعمل",
      heading: "من أول محادثة إلى نظام يعمل",
      steps: [
        { n: "1", title: "محادثة مجانية", text: "نصف ساعة على واتساب أو مكالمة فيديو. تُرينا كيف تعمل اليوم، ونقول لك بصراحة إن كان البرنامج هو الحل أم لا." },
        { n: "2", title: "نموذج مجاني", text: "نبني نسخة أولى (prototype) ونُريك إياها على هاتفك. لا تدفع شيئًا حتى هذه المرحلة." },
        { n: "3", title: "ثم نتحدث عن الدفع", text: "إذا أعجبك، تحصل على كل شيء مكتوبًا: ما بقي للبناء، والمدة، والتكلفة. ثم نُكمل العمل وندرّب فريقك ونبقى إلى جانبك. وإذا لم يعجبك، لا تدفع شيئًا." }
      ]
    },

    why: {
      tag: "لماذا نحن",
      heading: "مصمّم لطريقة العمل في لبنان",
      items: [
        { title: "يعمل بدون إنترنت", text: "انقطعت الكهرباء؟ توقّف الإنترنت؟ النظام يستمر في العمل ويتزامن عند عودة الخط." },
        { title: "على واتساب", text: "الطلبات والفواتير والتقارير تصلك على واتساب، حيث أنت وزبائنك أصلًا." },
        { title: "أسعار واضحة", text: "كل شيء بالدولار ومكتوب من البداية. لا شيء مخفي." },
        { title: "شخص واحد من البداية للنهاية", text: "تتحدث مع الشخص نفسه من أول محادثة إلى آخر تعديل، لا مع مركز اتصال. ونردّ عليك." }
      ]
    },

    about: {
      tag: "من نحن",
      heading: "أهلًا بك في Ghazal Digital",
      text: "Ghazal — Digital Solutions تبني وتصلح برامج عملية للمحلات والشركات الصغيرة. خبرتنا من برامج البنوك والتكنولوجيا المالية، حيث كل رقم يجب أن يكون صحيحًا. نتحدث معك بلغة واضحة، ونبقى معك من أول محادثة إلى آخر تعديل."
    },

    contact: {
      tag: "تواصل معنا",
      heading: "أخبرنا ماذا تحتاج",
      text: "فكرة تقريبية تكفي. اختر النموذج المناسب واكتب لنا بضعة أسطر، أو راسلنا مباشرة على واتساب.",
      quick: { title: "تفضّل المحادثة؟", text: "راسلنا على واتساب وسنردّ عليك قريبًا." },
      tabsLabel: "اختر نموذجًا",
      sending: "جارٍ الإرسال…",
      success: "وصلتنا رسالتك! سنردّ عليك قريبًا.",
      error: "حدث خطأ ما. حاول مرة أخرى، أو راسلنا على واتساب.",
      forms: {
        fix: {
          tab: "إصلاح / أتمتة",
          intro: "شيء لا يعمل، أو قديم، أو يأخذ من وقتك؟",
          subject: "Fix / upgrade / automate — Ghazal Digital",
          submit: "إرسال",
          fields: [
            { name: "name", label: "اسمك", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "رقم الواتساب", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "البريد الإلكتروني (اختياري)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "اسم المحل أو الشركة (اختياري)", type: "text", half: true, autocomplete: "organization" },
            { name: "topic", label: "ما الذي يحتاج إلى إصلاح؟", type: "select", required: true, half: true,
              options: ["موقع إلكتروني", "تطبيق أو نظام", "Excel أو دفتر ورقي", "برامج يجب أن تعمل معًا", "شيء آخر"] },
            { name: "urgency", label: "ما مدى الاستعجال؟", type: "select", half: true,
              options: ["معطّل الآن", "خلال الأسابيع القادمة", "مجرد استفسار"] },
            { name: "message", label: "ما المشكلة، أو ما الذي يأخذ من وقتك؟", type: "textarea", required: true }
          ]
        },
        build: {
          tab: "تطبيق أو موقع",
          intro: "موقع جديد، تطبيق جديد، أو نسخة أفضل مما عندك.",
          subject: "Build / upgrade — Ghazal Digital",
          submit: "إرسال",
          fields: [
            { name: "name", label: "اسمك", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "رقم الواتساب", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "البريد الإلكتروني (اختياري)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "اسم المحل أو الشركة (اختياري)", type: "text", half: true, autocomplete: "organization" },
            { name: "project", label: "ماذا تحتاج؟", type: "select", required: true,
              options: ["موقع جديد", "تطوير موقعي الحالي", "تطبيق جديد للفريق أو للزبائن", "تطوير تطبيقي الحالي", "نظام داخلي أو لوحة تحكم", "لست متأكدًا بعد"] },
            { name: "timeline", label: "متى تحتاجه؟", type: "select",
              options: ["في أقرب وقت", "خلال 1–3 أشهر", "لاحقًا", "لا عجلة"] },
            { name: "message", label: "أخبرنا عن عملك وما تحتاجه", type: "textarea", required: true }
          ]
        }
      }
    },

    footer: {
      copy: "© {year} Ghazal — Digital Solutions",
      legal: "الشروط والخصوصية"
    }
  },

  lb: {
    langLabel: "3arabe",
    htmlLang: "ar-Latn",
    meta: {
      title: "Ghazal — Digital Solutions | Apps, websites w systems la sheghlak",
      description: "Websites, apps w systems 3a add sheghlak b Lebnen. Mnfarjik awwal prototype bbalesh."
    },
    nav: [["#services", "Shu mna3mel"], ["#talabiyye", "Talabiyye"], ["#process", "Kif mnshteghel"], ["#contact", "7kina"]],
    langSwitch: { aria: "Ghayyer el lugha" },
    call: { label: "7kina 3al WhatsApp", href: wa("Marhaba, shefet el website w badde es2al 3an shi la sheghle."), style: "whatsapp" },

    demos: "Jarrib l demos",
    sera: {
      tag: "SERA · Live demo",
      heading: "3asha 3al rooftop bel Rawche",
      text: "7arrik l shames la tekhtar wa2t l 3asha. Na22e tawltak 3al ba7er w nazzel l invitation b esmak.",
      action: "Jarrib SERA"
    },
    freshfold: {
      tag: "FreshFold · Live demo",
      heading: "Law 3andak maghsale b Beirut…",
      text: "E7joz pickup ka2annak l zboun. Ba3den fout 3al dashboard ka2annak sa7eb l maghsale, 3ayyen l chauffeur, teba3 l ghasil w sajjel l daf3a.",
      action: "Jarrib FreshFold"
    },
    hero: {
      "title": "Talabet, stock w delivery.",
      "accent": "B system wa7ad.",
      "text": "Mna3mel websites w apps lal ma7allet b Lebnen. Jarrib testa2bel talab w teb3ato men forn b Beirut.",
      "location": "Software studio b Lebnen",
      "start": "Yalla nballesh",
      "talk": "7kina",
      "about": "Meen ne7na",
      "menu": "Menu",
      "demo": {
        "demo": "Jarrib l demo",
        "shop": "Forn l Hamra",
        "order": "Talab",
        "item": "Man2oushet za3tar",
        "area": "Delivery 3al Gemmayze",
        "stock": "Krayyet l 3ajin",
        "driver": "Na22e chauffeur",
        "names": [
          "Jad",
          "Maya"
        ],
        "states": [
          "Talab jdid",
          "L stock t7addas",
          "3al tari2"
        ],
        "actions": [
          "2bal l talab",
          "3ayyen chauffeur",
          "Jarrib marra tenye"
        ],
        "pending": "Ba3d ma n3ayan",
        "assigned": "Chauffeur"
      },
      "offer": "<b>Mnfarjik awwal prototype bbalesh</b>, w ba3den men7ke bel masari. Bta3ref el se3er bel tamem abel ma teltizim b shi."
    },

    // The guided picker ("Sa3edne ekhtar"): 4 short steps instead of a form.
    // Each category's `details` are the options shown in step 2.
    wizard: {
      open: "Se3edne ekhtar",
      banner: "Mish akid ayya form? Khalline sa3dak tekhtar.",
      close: "Sakker",
      back: "← Rje3",
      next: "Kammel →",
      stepLabel: "Khatwe {n} men {total}",
      category: { q: "3a shu 3am tdawwer?", hint: "Ekhtar wa7ad." },
      details: { q: "Shu baddo ya3mel?", hint: "Ekhtar kel shi byenteb2." },
      timing: { q: "Emta baddak yeh?", hint: "Iza mish akid, fik tetrok w tkammel." },
      contact: { q: "Ra7 nkhallis — wen fina n7kik?", summary: "Talabak", name: "Esmak", phone: "Ra2m el WhatsApp", note: "Fi shi tene? (optional)", send: "B3at", whatsapp: "Aw b3at 3al WhatsApp" },
      categories: [
        { id: "website", title: "Website", text: "Tkoun mawjoud online w tjib zabeyen",
          details: ["Safha bta3rruf 3an sheghle", "Online shop / talabiyet", "7ajez w mawa3id", "Menu aw catalogue lal products"] },
        { id: "app", title: "App", text: "Lal staff aw lal zabeyen",
          details: ["Lal staff ysajjlo stock, talabiyet aw tesleem", "Lal zabeyen yotlobo aw ye7jzo", "Points w offers lal zabeyen", "Byeshteghel bala internet"] },
        { id: "both", title: "Website + App", text: "Kel shi byeshteghel ma3 ba3do",
          details: ["El zbun byotlob online w el staff bit2abba3 bel app", "7ajez online, w el idara men el telephone", "Catalogue 3al website w talabiyet bel app", "Ma ba3ref ba3d — sa3edne khattet"] },
        { id: "system", title: "System lal sheghl", text: "Stock, talabiyet w staff b mahall wa7ad",
          details: ["Stock w inventory", "Talabiyet w tesleem", "Zbeyen w follow-up", "Staff, shifts w mahamm", "Dashboard w ta2arir"] },
        { id: "billing", title: "Fawater w 7sebet", text: "Fawater, wusulat w meen 3leh masari",
          details: ["Fawater w wusulat jehze lal tab3a", "Shouf meen 3leh masari", "Kashf 7sab shahri la kel zbun", "Export lal mo7aseb"] },
        { id: "fix", title: "Tasli7 aw ta7sin", text: "Shi 3endak mish 3am yemshi mni7",
          details: ["El website bati2 aw 3atlan", "El app fiya mashekel", "El Excel tafaj", "Automation la sheghl byetkarrar kel yom", "Wassel programs ma 3am ye7ko ba3don"] }
      ],
      timeline: ["Bi2a2rab wa2et", "Khilel 1–3 ishhor", "Ma fi 3ajle"],
      subject: "Guided request — Ghazal Digital",
      required: "Kteb esmak w ra2m el WhatsApp.",
      sending: "3am yetb3at…",
      done: { title: "Wosolet! 🎉", text: "Mnb3atlak 3al WhatsApp b2a2rab wa2et.", close: "Tamem" },
      error: "Fi shi ma zabat. Jarreb kamen marra, aw b3at 3al WhatsApp.",
      wa: { intro: "Marhaba! 3abbet el guide 3al website.", category: "Baddi", details: "Lezem ya3mel", timeline: "Emta", name: "Esme", note: "Mula7aza" }
    },

    services: {
      tag: "Services",
      heading: "Shu mna3mel",
      paths: [
        {
          "id": "website",
          "title": "Websites w stores",
          "lead": "Khalli l zabeyen yshoufo l products, ye7jzo maw3ad aw yotolbo men l telephone."
        },
        {
          "id": "system",
          "title": "Systems lal sheghl",
          "lead": "L talabet, l stock w l daf3at b mahal wa7ad. W l staff bysajjlo kel shi 3al telephone."
        },
        {
          "id": "fix",
          "title": "Tasli7 w automation",
          "lead": "Mnsarre3 l website, mnorbot l programs, w mnkhalli l reports yet7addaro la7alon."
        }
      ]
    },

    // Our own product: a ready-made order app for Instagram / WhatsApp shops
    product: {
      tag: "Product men 3enna",
      heading: "Talabiyye: kel talabiyetak men Instagram w WhatsApp b mahall wa7ad",
      text: "Baddak system jehiz? Ballesh el yom b Talabiyye: link wa7ad bel bio, el zbun byotlob la7alo, w enta btshouf el talabiyet, el stock, el drivers w masari el cash.",
      points: ["Link lal talabiyet bel Instagram bio", "El stock byenzal la7alo", "Drivers w cash bel dollar w bel lira", "Messages jehze 3al WhatsApp"],
      cta: "Shouf Talabiyye →"
    },

    process: {
      tag: "Kif mnshteghel",
      heading: "Men awwal meeting la system shaghal",
      steps: [
        { n: "1", title: "7ake bbalesh", text: "Nos se3a 3al WhatsApp aw video call. Btfarjina kif 3am teshteghel hala2, w mn2ellak b sara7a iza el software huwwe el 7al aw la2." },
        { n: "2", title: "Prototype bbalesh", text: "Mna3mellak awwal naskha (prototype) w mnfarjik yeha 3al telephone. Ma btedfa3 shi la hon." },
        { n: "3", title: "Ba3den men7ke bel masari", text: "Iza 3ajabak, mn2ellak shu ba3d fi, adde byekhod wa2et w adde bikallef. Ba3den mnkammel, mn3allem el staff w mnb2a 7addak. Iza ma 3ajabak, ma btedfa3 shi." }
      ]
    },

    why: {
      tag: "Lesh ne7na",
      heading: "3a add sheghlak b Lebnen",
      items: [
        { title: "Byeshteghel bala internet", text: "Ra7et el kahraba? 2ata3 el internet? El system bikammel, w bi3mel sync lamma yerja3 el khatt." },
        { title: "3al WhatsApp", text: "El talabiyet, el fawater w el ta2arir bewsalo 3al WhatsApp — matra7 ma enta w zabeynak 3ayshin aslan." },
        { title: "As3ar wad7a", text: "Bta3ref l se3er bel dollar abel ma teltizim b shi." },
        { title: "Nafs el shakhs men el awwal lal ekher", text: "Btehke ma3 nafs el shakhs men awwal 7ake la ekher tasli7 — mish ma3 call center. W mnjewbak." }
      ]
    },

    about: {
      tag: "Meen ne7na",
      heading: "Ahla w sahla 3end Ghazal Digital",
      text: "Ne7na Ghazal — Digital Solutions: mna3mel w mnsalle7 software 3amali lal ma7allat w el sharikat el zghire. Khebretna men software el bnouk w el fintech, mahall ma kel ra2em byefre2. Mn7ke ma3ak bel lugha li btefhama, w mnkoun ma3ak men el awwal lal ekher."
    },

    contact: {
      tag: "7kina",
      heading: "Khabberna shu baddak",
      text: "fekra 3al sari3 bteke. Ekhtar el form li byenesbak w ektebelna kam satr — aw b3atelna direct 3al WhatsApp.",
      quick: { title: "Ahsan 3al WhatsApp?", text: "B3atelna resele w mnrodd 3lek b2a2rab wa2et." },
      tabsLabel: "Ekhtar el form",
      sending: "3am yetb3at…",
      success: "Wosolet! Mnrodd 3lek b2a2rab wa2et.",
      error: "Fi shi ma zabat. Jarreb kamen marra, aw b3atelna 3al WhatsApp.",
      forms: {
        fix: {
          tab: "Tasli7 / automation",
          intro: "Fi shi mish 3am yemshi, 2adim, aw 3am yekol wa2tak?",
          subject: "Fix / upgrade / automate — Ghazal Digital",
          submit: "B3at",
          fields: [
            { name: "name", label: "Esmak", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "Ra2m el WhatsApp", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "Email (optional)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "Esm el ma7al aw el sharike (optional)", type: "text", half: true, autocomplete: "organization" },
            { name: "topic", label: "Shu baddo tasli7?", type: "select", required: true, half: true,
              options: ["Website", "App aw system", "Excel aw daftar", "Programs lezem ye7ko ma3 ba3don", "Shi tene"] },
            { name: "urgency", label: "Ade mesta3jel?", type: "select", half: true,
              options: ["3atlan hala2", "Bel jem3at el jeyye", "3am es2al bas"] },
            { name: "message", label: "Shu el meshkle, aw shu 3am yekol wa2tak?", type: "textarea", required: true }
          ]
        },
        build: {
          tab: "App aw website",
          intro: "Website jdid, app jdid, aw naskha a7san men li 3endak.",
          subject: "Build / upgrade — Ghazal Digital",
          submit: "B3at",
          fields: [
            { name: "name", label: "Esmak", type: "text", required: true, half: true, autocomplete: "name" },
            { name: "phone", label: "Ra2m el WhatsApp", type: "tel", required: true, half: true, autocomplete: "tel" },
            { name: "email", label: "Email (optional)", type: "email", half: true, autocomplete: "email" },
            { name: "business", label: "Esm el ma7al aw el sharike (optional)", type: "text", half: true, autocomplete: "organization" },
            { name: "project", label: "Shu baddak?", type: "select", required: true,
              options: ["Website jdid", "Tatwir el website li 3ande", "App jdid lal staff aw lal zabeyen", "Tatwir el app li 3ande", "System dakhile aw dashboard", "Ma ba3ref ba3d"] },
            { name: "timeline", label: "Emta baddak yeh?", type: "select",
              options: ["Bi2a2rab wa2et", "Khilel 1–3 ishhor", "Ba3d shway", "Ma fi 3ajle"] },
            { name: "message", label: "Khabberna 3an sheghlak w shu baddak ya3mel", type: "textarea", required: true }
          ]
        }
      }
    },

    footer: {
      copy: "© {year} Ghazal — Digital Solutions",
      legal: "Legal & privacy"
    }
  }
};
