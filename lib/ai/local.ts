import { settings, admissions, fees, transport, calendar, faqs, notices, visit, results, noticeLive } from '@/lib/content';
import { getPage } from '@/lib/pages';

/**
 * Gyanis without an AI service: answers common questions directly from the school's published
 * content. Free, instant and private (nothing leaves the website). Used when no AI key is set,
 * when the AI is switched off in /admin, or when the AI service is unavailable.
 */

type Lang = 'en' | 'hi';
const rupees = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const MONTHS_EN = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTHS_HI = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
const MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const ROMAN: Record<string, number> = { i: 1, ii: 2, iii: 3, iv: 4, v: 5, vi: 6, vii: 7, viii: 8, ix: 9, x: 10, xi: 11, xii: 12 };
const HI_DIGITS = '०१२३४५६७८९';

const nice = (iso: string, lang: Lang) => {
  const [y, m, d] = iso.split('-').map(Number);
  return lang === 'hi' ? `${d} ${MONTHS_HI[m - 1]} ${y}` : `${d} ${MONTH_NAMES[m - 1]} ${y}`;
};
const todayIso = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });

function contactLine(lang: Lang) {
  return lang === 'hi'
    ? `अधिक जानकारी के लिए **${settings.phone}** पर कॉल करें या **${settings.email}** पर लिखें।`
    : `For anything else, call **${settings.phone}** or email **${settings.email}**.`;
}

// ---------- understanding the question ----------

function normalise(q: string) {
  let s = q.toLowerCase();
  for (let i = 0; i < 10; i++) s = s.split(HI_DIGITS[i]).join(String(i));
  return s;
}

/** A date of birth written in the question, or an age in years. */
function findBirth(s: string): { date?: Date; age?: number; monthOnly?: boolean; yearOnly?: number } | null {
  let m = s.match(/\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b/);
  if (m) return { date: new Date(+m[1], +m[2] - 1, +m[3]) };
  m = s.match(/\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})\b/);
  if (m) return { date: new Date(+m[3], +m[2] - 1, +m[1]) };
  const monthIdx = (word: string) => {
    const en = MONTHS_EN.findIndex((x) => word.startsWith(x));
    return en >= 0 ? en : MONTHS_HI.findIndex((x) => word.startsWith(x.slice(0, 3)));
  };
  m = s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s+([a-zऀ-ॿ]+)\s*,?\s*(\d{4})\b/);
  if (m && monthIdx(m[2]) >= 0) return { date: new Date(+m[3], monthIdx(m[2]), +m[1]) };
  m = s.match(/\b([a-zऀ-ॿ]+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})\b/);
  if (m && monthIdx(m[1]) >= 0) return { date: new Date(+m[3], monthIdx(m[1]), +m[2]) };
  m = s.match(/([a-zऀ-ॿ]+)\s*,?\s*(\d{4})\b/);
  if (m && monthIdx(m[1]) >= 0) return { date: new Date(+m[2], monthIdx(m[1]), 1), monthOnly: true };
  m = s.match(/\b(\d{1,2})\s*(?:years?|yrs?|साल|वर्ष|saal)\b/);
  if (m && +m[1] >= 1 && +m[1] <= 19) return { age: +m[1] };
  m = s.match(/\b(20[012]\d)\b/);
  if (m && /born|birth|dob|जन्म|janm|paida|पैदा/.test(s)) return { yearOnly: +m[1] };
  return null;
}

/** Which fee row a class mention belongs to. */
function classOf(s: string): number | 'pre' | null {
  if (/nursery|lkg|ukg|\bkg\b|pre-?primary|नर्सरी|play ?group/.test(s)) return 'pre';
  const m = s.match(/(?:class|std|standard|grade|कक्षा|क्लास)\s*([0-9]{1,2}|xii|xi|ix|x|viii|vii|vi|iv|v|iii|ii|i)\b/) ?? s.match(/\b([0-9]{1,2})(?:st|nd|rd|th)\s*(?:class|std|standard|grade)?\b/);
  if (!m) return null;
  const n = ROMAN[m[1]] ?? Number(m[1]);
  return n >= 1 && n <= 12 ? n : null;
}

function rowFor(cls: number | 'pre') {
  return fees.rows.find((r) => {
    const text = r.classes.toLowerCase();
    if (cls === 'pre') return /nursery|kg/.test(text);
    const nums = [...text.matchAll(/\b(xii|xi|ix|x|viii|vii|vi|iv|v|iii|ii|i|\d{1,2})\b/g)].map((x) => ROMAN[x[1]] ?? Number(x[1]));
    if (nums.length >= 2) return cls >= Math.min(...nums) && cls <= Math.max(...nums);
    return nums[0] === cls;
  });
}

// ---------- answers ----------

function feesAnswer(s: string, lang: Lang) {
  const cls = classOf(s);
  const row = cls !== null ? rowFor(cls) : undefined;
  const extras: string[] = [];
  if (fees.installments) extras.push(lang === 'hi' ? `फीस **${fees.installments} किस्तों** में दी जा सकती है।` : `Fees can be paid in **${fees.installments} instalments**.`);
  if (fees.admissionFee) extras.push(lang === 'hi' ? `एक बार का प्रवेश शुल्क: **${rupees(fees.admissionFee)}**` : `One-time admission fee: **${rupees(fees.admissionFee)}**`);
  extras.push(lang === 'hi' ? `स्कूल बस: ${transport.annualFee}` : `School bus: ${transport.annualFee}`);
  if (row) {
    const head = lang === 'hi' ? `${row.classes} की वार्षिक फीस **${rupees(row.annual)}** है (सत्र ${fees.session})।` : `Annual fees for ${row.classes} are **${rupees(row.annual)}** (session ${fees.session}).`;
    return [head, ...extras, '', lang === 'hi' ? '[फीस कैलकुलेटर से कुल खर्च देखें](/fees#calculator)' : '[Work out your total with the fee calculator](/fees#calculator)'].join('\n');
  }
  return [
    lang === 'hi' ? `सत्र ${fees.session} की वार्षिक फीस:` : `Annual fees for session ${fees.session}:`,
    ...fees.rows.map((r) => `- ${r.classes}: **${rupees(r.annual)}**`),
    ...extras,
    '',
    lang === 'hi' ? '[फीस कैलकुलेटर](/fees#calculator)' : '[Fee calculator](/fees#calculator)',
  ].join('\n');
}

function ageAnswer(s: string, lang: Lang) {
  const birth = findBirth(s);
  const rules = [...admissions.ageRules].sort((a, b) => a.minAge - b.minAge);
  const [cm, cd] = admissions.ageCutoff.split('-').map(Number);
  const rulesList = rules.map((r) => `- ${r.className}: ${lang === 'hi' ? `कम से कम ${r.minAge} वर्ष` : `at least ${r.minAge} years`}`).join('\n');
  const cutoffName = lang === 'hi' ? `${cd} ${MONTHS_HI[cm - 1]}` : `${cd} ${MONTH_NAMES[cm - 1]}`;

  if (!birth) {
    return [
      lang === 'hi' ? `प्रवेश के लिए न्यूनतम आयु (प्रवेश वर्ष की ${cutoffName} को):` : `Minimum ages for admission (as on ${cutoffName} of the admission year):`,
      rulesList,
      '',
      lang === 'hi' ? 'बच्चे की जन्म तिथि लिखें (जैसे *12 जून 2021*), मैं कक्षा बता दूँगा।' : 'Tell me your child’s date of birth (e.g. *12 June 2021*) and I’ll tell you the class.',
    ].join('\n');
  }

  const classFor = (age: number) => {
    const ok = rules.filter((r) => age >= r.minAge);
    if (!ok.length) return null;
    const top = ok[ok.length - 1];
    const last = rules[rules.length - 1];
    if (top === last && age > last.minAge && /class i$/i.test(last.className)) {
      const n = Math.min(12, 1 + (age - last.minAge));
      return `Class ${n}`;
    }
    return top.className;
  };

  if (birth.age !== undefined) {
    const cls = classFor(birth.age);
    return [
      lang === 'hi'
        ? `${birth.age} वर्ष का बच्चा ${cls ? `**${cls}**` : 'अभी नर्सरी के लिए छोटा है'}${cls ? ' में प्रवेश ले सकता है' : ''} (आयु ${cutoffName} को गिनी जाती है)।`
        : `${[8, 11, 18].includes(birth.age) ? 'An' : 'A'} ${birth.age}-year-old ${cls ? `can join **${cls}**` : 'is not old enough for Nursery yet'} (age is counted on ${cutoffName}).`,
      lang === 'hi' ? 'सटीक जवाब के लिए जन्म तिथि लिखें।' : 'For an exact answer, tell me the date of birth.',
      '',
      lang === 'hi' ? '[प्रवेश की पूरी जानकारी](/admissions)' : '[Admissions details](/admissions)',
    ].join('\n');
  }

  const startYear = Number((settings.admissions.session.match(/\d{4}/) ?? [new Date().getFullYear()])[0]);
  const years = [startYear];
  if (todayIso() > `${startYear}-04-01`) years.push(startYear + 1);

  const lines: string[] = [];
  for (const y of years) {
    const session = `${y}–${String(y + 1).slice(2)}`;
    let age: number;
    if (birth.yearOnly) age = y - birth.yearOnly - 1; // conservative: born late in the year
    else {
      const b = birth.date!;
      age = y - b.getFullYear() - (b.getMonth() + 1 > cm || (b.getMonth() + 1 === cm && b.getDate() > cd) ? 1 : 0);
    }
    const cls = classFor(age);
    lines.push(
      lang === 'hi'
        ? `- **सत्र ${session}:** ${cutoffName} ${y} को आयु ${age} वर्ष → ${cls ? `**${cls}**` : 'अभी किसी कक्षा के लिए आयु पूरी नहीं'}`
        : `- **Session ${session}:** age ${age} on ${cutoffName} ${y} → ${cls ? `**${cls}**` : 'not old enough for Nursery yet'}`,
    );
  }
  const note = birth.yearOnly
    ? lang === 'hi' ? 'सटीक जवाब के लिए पूरी जन्म तिथि लिखें।' : 'For an exact answer, give the full date of birth.'
    : '';
  return [
    lang === 'hi' ? 'बच्चे की आयु के अनुसार:' : 'Based on the age rules:',
    ...lines,
    note,
    lang === 'hi' ? 'कक्षा 1 से ऊपर प्रवेश पिछली कक्षा पास करने पर निर्भर करता है। अंतिम पुष्टि प्रवेश कार्यालय करेगा।' : 'Above Class 1, admission also depends on the class passed previously. The admissions office confirms the final class.',
    '',
    lang === 'hi' ? '[प्रवेश की पूरी जानकारी](/admissions)' : '[Admissions details](/admissions)',
  ].filter((l, i, a) => l || a[i - 1]).join('\n');
}

function upcoming(s: string, lang: Lang) {
  const today = todayIso();
  const want = /holiday|vacation|chhutti|छुट्ट|अवकाश/.test(s) ? 'Holiday' : /exam|test|assessment|परीक्षा|pariksha/.test(s) ? 'Exam' : /ptm|parent.?teacher|अभिभावक/.test(s) ? 'PTM' : null;
  const items = calendar.items.filter((i) => (i.end || i.date) >= today && (!want || i.category === want)).slice(0, 5);
  if (!items.length)
    return lang === 'hi' ? `कैलेंडर में अभी आगे की कोई तारीख नहीं है। [शैक्षणिक कैलेंडर](/calendar) देखें।` : `There are no upcoming dates in the calendar right now. See the [academic calendar](/calendar).`;
  const title = want === 'Holiday' ? (lang === 'hi' ? 'आने वाली छुट्टियाँ:' : 'Upcoming holidays:') : want === 'Exam' ? (lang === 'hi' ? 'आने वाली परीक्षाएँ:' : 'Upcoming exams:') : lang === 'hi' ? 'आने वाली तारीखें:' : 'Coming up:';
  return [
    title,
    ...items.map((i) => `- **${nice(i.date, lang)}${i.end && i.end !== i.date ? ` – ${nice(i.end, lang)}` : ''}:** ${i.title}`),
    calendar.note ? `\n_${calendar.note}_` : '',
    lang === 'hi' ? '[पूरा कैलेंडर](/calendar)' : '[Full calendar](/calendar)',
  ].join('\n');
}

const answers: { re: RegExp; reply: (s: string, lang: Lang) => string }[] = [
  {
    re: /\b(born|birth|dob|age|old|eligib)|which class|kis class|किस कक्षा|कौन सी कक्षा|आयु|उम्र|जन्म|umar|umr/,
    reply: ageAnswer,
  },
  { re: /\bfee|cost|charge|फीस|शुल्क|खर्च|पैसे/, reply: feesAnswer },
  { re: /holiday|vacation|chhutti|छुट्ट|अवकाश|exam|परीक्षा|pariksha|calendar|कैलेंडर|ptm|event|कार्यक्रम/, reply: upcoming },
  {
    re: /bus|transport|route|van|pick ?up|बस|वाहन|रूट/,
    reply: (_s, lang) =>
      [
        lang === 'hi' ? `स्कूल बस फीस: **${transport.annualFee}**` : `School bus fee: **${transport.annualFee}**`,
        ...transport.features.slice(0, 3).map((f) => `- ${f}`),
        lang === 'hi' ? `रूट: ${transport.routes.map((r) => r.name).join(', ')}` : `Routes: ${transport.routes.map((r) => r.name).join(', ')}`,
        transport.contactNote,
        '',
        lang === 'hi' ? '[बस की जानकारी](/fees#transport)' : '[Transport details](/fees#transport)',
      ].join('\n'),
  },
  {
    re: /timing|\btime|hours|kab khul|समय|टाइम|कब खुल/,
    reply: (_s, lang) => [lang === 'hi' ? 'स्कूल का समय:' : 'School timings:', ...settings.timings.map((t) => `- **${t.label}:** ${t.value}`)].join('\n'),
  },
  {
    re: /document|papers|certificate|दस्तावेज़|दस्तावेज|कागज/,
    reply: (_s, lang) => [lang === 'hi' ? 'प्रवेश के लिए दस्तावेज़:' : 'Documents needed for admission:', ...admissions.documents.map((d) => `- ${d}`), '', lang === 'hi' ? '[प्रवेश](/admissions)' : '[Admissions](/admissions)'].join('\n'),
  },
  {
    re: /visit|tour|see the school|campus|देखने|मिलने|ghoom|dekh/,
    reply: (_s, lang) =>
      [
        lang === 'hi' ? 'आप ऑनलाइन स्कूल देखने का समय बुक कर सकते हैं।' : 'You can book a campus visit online.',
        lang === 'hi' ? `सोमवार–शुक्रवार: ${visit.slots.join(', ')}` : `Monday–Friday: ${visit.slots.join(', ')}`,
        visit.saturdaySlots.length ? (lang === 'hi' ? `शनिवार: ${visit.saturdaySlots.join(', ')}` : `Saturday: ${visit.saturdaySlots.join(', ')}`) : '',
        '',
        lang === 'hi' ? '[स्कूल देखने का समय बुक करें](/visit)' : '[Book a campus visit](/visit)',
      ].filter(Boolean).join('\n'),
  },
  {
    re: /admission|apply|enrol|enquir|प्रवेश|दाखिला|dakhila|admit/,
    reply: (_s, lang) => {
      const a = settings.admissions;
      return [
        a.open
          ? lang === 'hi' ? `सत्र ${a.session} के लिए **प्रवेश खुले हैं** (${admissions.classesOpen})।` : `**Admissions are open** for session ${a.session} (${admissions.classesOpen}).`
          : lang === 'hi' ? `सत्र ${a.session} के प्रवेश अभी बंद हैं।` : `Admissions for session ${a.session} are currently closed.`,
        ...admissions.steps.map((x, i) => `${i + 1}. **${x.title}** – ${x.desc}`),
        '',
        a.applyUrl ? (lang === 'hi' ? `[ऑनलाइन आवेदन करें](${a.applyUrl}) · [प्रवेश की जानकारी](/admissions)` : `[Apply online](${a.applyUrl}) · [Admissions details](/admissions)`) : lang === 'hi' ? '[प्रवेश](/admissions)' : '[Admissions](/admissions)',
      ].join('\n');
    },
  },
  {
    re: /notice|circular|news|सूचना|नोटिस|update/,
    reply: (_s, lang) => {
      const live = notices.filter((n) => noticeLive(n, todayIso())).slice(0, 3);
      if (!live.length) return lang === 'hi' ? 'अभी कोई नई सूचना नहीं है। [सूचना पट्ट](/notices)' : 'No new notices right now. [Notice board](/notices)';
      return [lang === 'hi' ? 'ताज़ा सूचनाएँ:' : 'Latest notices:', ...live.map((n) => `- **${nice(n.date, lang)}:** ${lang === 'hi' && n.titleHi ? n.titleHi : n.title}`), '', lang === 'hi' ? '[सभी सूचनाएँ](/notices)' : '[All notices](/notices)'].join('\n');
    },
  },
  {
    re: /contact|phone|number|call|email|address|where|location|whatsapp|संपर्क|फोन|नंबर|पता|कहाँ|kahan/,
    reply: (_s, lang) =>
      [
        lang === 'hi' ? 'संपर्क:' : 'Contact the school:',
        `- ${lang === 'hi' ? 'फोन' : 'Phone'}: **${settings.phone}**${settings.phoneAlt ? ` / ${settings.phoneAlt}` : ''}`,
        `- ${lang === 'hi' ? 'ईमेल' : 'Email'}: **${settings.email}**`,
        settings.whatsapp ? `- WhatsApp: [+${settings.whatsapp}](https://wa.me/${settings.whatsapp})` : '',
        `- ${lang === 'hi' ? 'पता' : 'Address'}: ${settings.address}`,
        settings.mapUrl ? `\n[${lang === 'hi' ? 'नक्शे पर देखें' : 'Open in Google Maps'}](${settings.mapUrl})` : '',
      ].filter(Boolean).join('\n'),
  },
  {
    re: /hostel|boarding|छात्रावास|हॉस्टल/,
    reply: (_s, lang) => {
      const p = getPage('hostel-life');
      const first = p?.blocks.find((b) => b.type === 'text');
      const para = first && first.type === 'text' ? first.body.split(/\n\s*\n/)[0].trim() : p?.hero?.intro ?? '';
      return [
        para,
        fees.hostelAnnual ? (lang === 'hi' ? `हॉस्टल फीस: **${rupees(fees.hostelAnnual)}** प्रति वर्ष` : `Hostel fee: **${rupees(fees.hostelAnnual)}** per year`) : '',
        '',
        lang === 'hi' ? '[छात्रावास जीवन](/hostel-life)' : '[Hostel life](/hostel-life)',
      ].filter(Boolean).join('\n\n');
    },
  },
  {
    re: /result|topper|board|marks|percent|परिणाम|रिजल्ट/,
    reply: (_s, lang) => [results.intro, ...results.highlights.map((h) => `- **${h.value}** ${h.label}`), '', lang === 'hi' ? '[परिणाम](/results)' : '[Results](/results)'].join('\n'),
  },
  {
    re: /pay|payment|online fee|erp|login|भुगतान/,
    reply: (_s, lang) =>
      [fees.paymentNote, settings.feesUrl ? `[${lang === 'hi' ? 'ऑनलाइन फीस भुगतान' : 'Pay fees online'}](${settings.feesUrl})` : '', settings.erpUrl ? `[${lang === 'hi' ? 'ERP लॉगिन' : 'ERP login'}](${settings.erpUrl})` : ''].filter(Boolean).join('\n'),
  },
  {
    re: /job|career|vacanc|teacher post|hiring|नौकरी|भर्ती|शिक्षक पद/,
    reply: (_s, lang) => (lang === 'hi' ? 'नौकरी के अवसर और आवेदन फॉर्म यहाँ है: [ज्ञान निकेतन में नौकरी](/careers)' : 'Openings and the application form are here: [Careers at Gyan Niketan](/careers)'),
  },
];

const STOP = new Set('a an the is are do does you your we our of for to in on at and or what which how can i my me it this that be with there any from school gyan niketan please क्या है में की के का हैं और कैसे कब मेरा मेरी आप'.split(' '));
const words = (s: string) => s.split(/[^a-z0-9ऀ-ॿ]+/).filter((w) => w.length > 2 && !STOP.has(w));

function faqAnswer(s: string) {
  const q = new Set(words(s));
  let best: { score: number; a: string } | null = null;
  for (const f of faqs) {
    const w = words(f.q.toLowerCase());
    const score = w.filter((x) => q.has(x) || [...q].some((y) => y.length > 3 && (x.startsWith(y) || y.startsWith(x)))).length / Math.max(3, w.length);
    if (!best || score > best.score) best = { score, a: f.a };
  }
  return best && best.score >= 0.34 ? best.a : null;
}

export function localAnswer(question: string, lang: Lang): string {
  const s = normalise(question.trim());
  const L: Lang = lang === 'hi' || /[ऀ-ॿ]/.test(question) ? 'hi' : 'en';

  if (/^(hi|hello|hey|namaste|namaskar|नमस्ते|नमस्कार|good (morning|afternoon|evening)|pranam|प्रणाम)\b[\s!.?]*$/.test(s))
    return L === 'hi'
      ? 'नमस्ते! 🙏 मैं प्रवेश, फीस, बच्चे की कक्षा (जन्म तिथि से), छुट्टियाँ, स्कूल का समय, बस और सूचनाओं के बारे में बता सकता हूँ। क्या जानना चाहेंगे?'
      : 'Namaste! 🙏 I can help with admissions, fees, which class your child can join (from the date of birth), holidays and exams, school timings, buses and notices. What would you like to know?';
  if (/^(thanks|thank you|thx|ok|okay|shukriya|dhanyavad|धन्यवाद|शुक्रिया)\b/.test(s))
    return L === 'hi' ? 'आपका स्वागत है! 🙏 कुछ और पूछना हो तो बताइए।' : 'You’re welcome! 🙏 Ask me anything else about the school.';

  // A date of birth on its own is almost always an age/class question.
  const hits = answers.filter((x) => x.re.test(s));
  if (!hits.length && findBirth(s)) return ageAnswer(s, L);
  if (hits.length) {
    const parts = hits.slice(0, 2).map((h) => h.reply(s, L));
    const isContact = hits[0].re.source.startsWith('contact');
    return isContact ? parts.join('\n\n') : `${parts.join('\n\n')}\n\n${contactLine(L)}`;
  }
  const faq = faqAnswer(s);
  if (faq) return `${faq}\n\n${contactLine(L)}`;

  return L === 'hi'
    ? `माफ़ कीजिए, इसका जवाब मेरे पास नहीं है। मैं प्रवेश, फीस, कक्षा/आयु, छुट्टियाँ, समय, बस, सूचनाएँ और संपर्क के बारे में बता सकता हूँ।\n\n${contactLine(L)}`
    : `Sorry, I don’t have an answer for that. I can help with admissions, fees, which class your child can join, holidays and exams, timings, buses, notices and contact details.\n\n${contactLine(L)}`;
}
