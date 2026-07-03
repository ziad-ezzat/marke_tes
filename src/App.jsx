import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Search, Star, MapPin, Clock, Calendar, ShoppingBag, LayoutDashboard,
  Package, Wrench, Smartphone, Briefcase, Shirt, PartyPopper, Building2,
  Plus, Trash2, TrendingUp, CheckCircle2, ChevronRight, ChevronLeft,
  RotateCcw, Loader2, Minus, Home as HomeIcon, ClipboardList
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts';
import { storage } from './storage.js';

/* ============================================================
   بازار — سوق عام للمنتجات والخدمات (حجز + شراء + لوحة تحكم بائع)
   البيانات تُخزَّن فعليًا عبر window.storage (مشتركة بين الزوّار)
============================================================ */

const PALETTE = {
  ink: '#12262B',
  parchment: '#F3EEE0',
  parchmentSoft: '#FAF7EE',
  brass: '#C08A28',
  pomegranate: '#A63D2F',
  teal: '#2F6E63',
};

const CATEGORIES = [
  { id: 'home', name: 'خدمات منزلية', icon: HomeIcon, color: PALETTE.teal },
  { id: 'tech', name: 'إلكترونيات', icon: Smartphone, color: PALETTE.brass },
  { id: 'consult', name: 'استشارات', icon: Briefcase, color: PALETTE.pomegranate },
  { id: 'fashion', name: 'أزياء', icon: Shirt, color: PALETTE.teal },
  { id: 'events', name: 'فعاليات', icon: PartyPopper, color: PALETTE.brass },
  { id: 'realestate', name: 'عقارات وتأجير', icon: Building2, color: PALETTE.pomegranate },
];

function catOf(id) {
  return CATEGORIES.find((c) => c.id === id) || CATEGORIES[0];
}

const SEED_LISTINGS = [
  { id: 'l1', title: 'تنظيف منزلي شامل', category: 'home', type: 'service', price: 350, unit: 'للزيارة', seller: 'شركة النظافة الذهبية', rating: 4.8, reviews: 132, desc: 'خدمة تنظيف شاملة للمنزل تشمل الأرضيات، المطبخ، والحمامات، بأدوات ومواد تنظيف احترافية.' },
  { id: 'l2', title: 'سباك محترف - صيانة عاجلة', category: 'home', type: 'service', price: 200, unit: 'للزيارة', seller: 'أسطى محمد', rating: 4.6, reviews: 87, desc: 'حل مشاكل التسريب، تركيب الحنفيات والسخانات، وصيانة عاجلة خلال ساعات.' },
  { id: 'l3', title: 'سماعة بلوتوث لاسلكية', category: 'tech', type: 'product', price: 890, unit: 'للقطعة', seller: 'متجر التقنية', rating: 4.4, reviews: 310, desc: 'سماعة رأس لاسلكية بعمر بطارية يصل إلى 30 ساعة وجودة صوت نقية.' },
  { id: 'l4', title: 'شاحن سريع 65 وات', category: 'tech', type: 'product', price: 450, unit: 'للقطعة', seller: 'متجر التقنية', rating: 4.7, reviews: 198, desc: 'شاحن سريع يدعم أغلب الأجهزة الحديثة، بتصميم مدمج وآمن.' },
  { id: 'l5', title: 'استشارة تسويق رقمي', category: 'consult', type: 'service', price: 600, unit: 'للساعة', seller: 'ندى للاستشارات', rating: 4.9, reviews: 64, desc: 'جلسة استشارية لبناء خطة تسويق رقمي لمشروعك، تشمل تحليل المنافسين والسوق.' },
  { id: 'l6', title: 'استشارة قانونية عقارية', category: 'consult', type: 'service', price: 500, unit: 'للجلسة', seller: 'مكتب الوفاء للمحاماة', rating: 4.5, reviews: 41, desc: 'مراجعة عقود البيع والإيجار وتقديم استشارة قانونية متخصصة في العقارات.' },
  { id: 'l7', title: 'جاكيت جلد رجالي', category: 'fashion', type: 'product', price: 1200, unit: 'للقطعة', seller: 'بوتيك الأناقة', rating: 4.3, reviews: 56, desc: 'جاكيت جلد طبيعي بتصميم كلاسيكي يناسب جميع المناسبات.' },
  { id: 'l8', title: 'فستان سهرة', category: 'fashion', type: 'product', price: 1500, unit: 'للقطعة', seller: 'بوتيك الأناقة', rating: 4.6, reviews: 78, desc: 'فستان سهرة أنيق مطرز يدويًا، متوفر بعدة مقاسات.' },
  { id: 'l9', title: 'تنظيم حفل تخرج', category: 'events', type: 'service', price: 5000, unit: 'للحدث', seller: 'لمسات للتنظيم', rating: 4.8, reviews: 29, desc: 'تنظيم متكامل لحفل التخرج يشمل الديكور والتنسيق والضيافة.' },
  { id: 'l10', title: 'تصوير مناسبات - باقة كاملة', category: 'events', type: 'service', price: 3000, unit: 'لليوم', seller: 'استوديو اللقطة', rating: 4.9, reviews: 112, desc: 'تصوير احترافي للمناسبات مع مصور وفيديوجراف وتسليم رقمي خلال 48 ساعة.' },
  { id: 'l11', title: 'حجز معاينة شقة - مدينة نصر', category: 'realestate', type: 'service', price: 0, unit: 'مجانًا', seller: 'العقارية الحديثة', rating: 4.2, reviews: 18, desc: 'احجز موعدًا لمعاينة شقة 3 غرف وصالة في موقع مميز بمدينة نصر.' },
  { id: 'l12', title: 'سيارة للإيجار اليومي', category: 'realestate', type: 'service', price: 800, unit: 'لليوم', seller: 'إيجار السيارات السريع', rating: 4.5, reviews: 93, desc: 'استأجر سيارة اقتصادية بحالة ممتازة لمدة يوم أو أكثر، تأمين شامل.' },
];

const TIME_SLOTS = ['10:00 ص', '12:00 م', '2:00 م', '4:00 م', '6:00 م', '8:00 م'];
const WEEKDAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

function nextDays(n) {
  const out = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    out.push(d);
  }
  return out;
}
function fmtDateKey(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}
function fmtDateLabel(d) {
  return `${WEEKDAYS[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`;
}
function fmtPrice(n) {
  return n === 0 ? 'مجانًا' : `${Number(n).toLocaleString('en-US')} ج.م`;
}
function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
}

const GLOBAL_STYLE = `
  @import url('https://fonts.googleapis.com/css2?family=Aref+Ruqaa:wght@400;700&family=Tajawal:wght@400;500;700;900&family=IBM+Plex+Sans:wght@400;600;700&display=swap');
  .bazaar-root { font-family: 'Tajawal', sans-serif; }
  .font-display { font-family: 'Aref Ruqaa', serif; }
  .font-num { font-family: 'IBM Plex Sans', sans-serif; }
  .no-scrollbar::-webkit-scrollbar { display: none; }
  .no-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
  @keyframes toastIn { from { opacity: 0; transform: translate(-50%, 12px); } to { opacity: 1; transform: translate(-50%, 0); } }
  .toast-anim { animation: toastIn .25s ease-out; }
  .bazaar-root button:focus-visible, .bazaar-root input:focus-visible, .bazaar-root select:focus-visible, .bazaar-root textarea:focus-visible {
    outline: 2px solid ${PALETTE.brass};
    outline-offset: 1px;
  }
  @media (prefers-reduced-motion: reduce) {
    .bazaar-root * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
  }
`;

function StarRating({ rating, size = 14 }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} size={size} fill={i <= Math.round(rating) ? PALETTE.brass : 'none'} stroke={PALETTE.brass} strokeWidth={1.5} />
      ))}
    </span>
  );
}

function Toast({ toast }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 toast-anim">
      <div
        className="px-4 py-2.5 rounded-xl text-[13px] font-semibold shadow-lg flex items-center gap-2"
        style={{ background: toast.type === 'error' ? PALETTE.pomegranate : PALETTE.ink, color: '#fff' }}
      >
        {toast.type !== 'error' && <CheckCircle2 size={15} />}
        {toast.msg}
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value }) {
  return (
    <div className="p-4 rounded-xl" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
      <Icon size={16} style={{ color: PALETTE.brass }} />
      <p className="font-num text-xl font-black mt-2">{value}</p>
      <p className="text-[11px]" style={{ color: `${PALETTE.ink}80` }}>{label}</p>
    </div>
  );
}

function NavBar({ view, setView }) {
  const items = [
    { id: 'market', label: 'السوق', icon: ShoppingBag },
    { id: 'orders', label: 'تتبع الطلب', icon: ClipboardList },
    { id: 'dashboard', label: 'لوحة تحكم البائع', icon: LayoutDashboard },
  ];
  return (
    <header className="sticky top-0 z-30" style={{ background: PALETTE.ink }}>
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4 flex-wrap">
        <button onClick={() => setView('market')} className="font-display text-2xl font-bold flex items-center gap-2">
          <span style={{ color: PALETTE.brass }}>بازار</span>
        </button>
        <nav className="flex items-center gap-1 flex-wrap">
          {items.map((it) => {
            const Icon = it.icon;
            const active = view === it.id;
            return (
              <button
                key={it.id}
                onClick={() => setView(it.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[13px] font-semibold transition-colors"
                style={{ color: active ? PALETTE.ink : '#F3EEE0cc', background: active ? PALETTE.brass : 'transparent' }}
              >
                <Icon size={15} /> {it.label}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}

function ListingCard({ listing, onClick }) {
  const cat = catOf(listing.category);
  const Icon = cat.icon;
  return (
    <button
      onClick={onClick}
      className="text-right group flex flex-col rounded-xl overflow-hidden transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5"
      style={{ background: 'rgba(255,255,255,0.7)', border: `1px solid ${PALETTE.ink}1a` }}
    >
      <div
        className="h-2 w-full"
        style={{ backgroundImage: `repeating-linear-gradient(135deg, ${cat.color}, ${cat.color} 8px, ${PALETTE.parchmentSoft} 8px, ${PALETTE.parchmentSoft} 16px)` }}
      />
      <div
        className="h-28 flex items-center justify-center"
        style={{ background: `linear-gradient(180deg, ${cat.color}22, ${cat.color}0d)`, borderRadius: '60% 60% 6px 6px / 100% 100% 6px 6px' }}
      >
        <Icon size={40} style={{ color: cat.color }} strokeWidth={1.5} />
      </div>
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold" style={{ background: `${cat.color}1a`, color: cat.color }}>{cat.name}</span>
          <span className="text-[11px] flex items-center gap-1" style={{ color: `${PALETTE.ink}99` }}>
            {listing.type === 'service' ? <Wrench size={12} /> : <Package size={12} />}
            {listing.type === 'service' ? 'خدمة' : 'منتج'}
          </span>
        </div>
        <h3 className="font-bold text-[15px] leading-snug" style={{ color: PALETTE.ink }}>{listing.title}</h3>
        <p className="text-[12px] flex items-center gap-1" style={{ color: `${PALETTE.ink}99` }}><MapPin size={12} />{listing.seller}</p>
        <div className="flex items-center gap-1 text-[12px]">
          <StarRating rating={listing.rating} size={12} />
          <span style={{ color: `${PALETTE.ink}80` }}>({listing.reviews})</span>
        </div>
        <div className="mt-auto pt-2 flex items-center justify-between">
          <div>
            <span className="font-num font-black text-[16px]" style={{ color: PALETTE.pomegranate }}>{fmtPrice(listing.price)}</span>
            {listing.price > 0 && <span className="text-[11px]" style={{ color: `${PALETTE.ink}80` }}> {listing.unit}</span>}
          </div>
          <ChevronLeft size={16} style={{ color: `${PALETTE.ink}66` }} className="group-hover:-translate-x-0.5 transition-transform" />
        </div>
      </div>
    </button>
  );
}

function MarketView({ listings, onOpen }) {
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('all');

  const filtered = listings.filter((l) => {
    const matchesQ = !q.trim() || l.title.includes(q.trim()) || l.seller.includes(q.trim());
    const matchesCat = cat === 'all' || l.category === cat;
    return matchesQ && matchesCat;
  });

  return (
    <div>
      <div className="mb-5">
        <h1 className="font-display text-3xl font-bold mb-1">تصفح البازار</h1>
        <p className="text-[13px]" style={{ color: `${PALETTE.ink}80` }}>منتجات وخدمات من بائعين حقيقيين، احجز أو اشترِ في دقائق.</p>
      </div>

      <div className="relative mb-4">
        <Search size={16} className="absolute top-1/2 -translate-y-1/2 right-3" style={{ color: `${PALETTE.ink}60` }} />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث عن منتج أو خدمة أو بائع..."
          className="w-full pr-9 pl-3 py-2.5 rounded-xl text-[13px] outline-none"
          style={{ background: '#fff', border: `1px solid ${PALETTE.ink}1a` }}
        />
      </div>

      <div className="flex gap-2 overflow-x-auto no-scrollbar mb-6 pb-1">
        <button
          onClick={() => setCat('all')}
          className="flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold"
          style={{ background: cat === 'all' ? PALETTE.ink : '#fff', color: cat === 'all' ? '#fff' : PALETTE.ink, border: `1px solid ${PALETTE.ink}1a` }}
        >الكل</button>
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className="flex-shrink-0 px-3 py-1.5 rounded-full text-[12px] font-semibold"
            style={{ background: cat === c.id ? c.color : '#fff', color: cat === c.id ? '#fff' : PALETTE.ink, border: `1px solid ${PALETTE.ink}1a` }}
          >{c.name}</button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 rounded-xl" style={{ background: `${PALETTE.ink}0d` }}>
          <p className="text-[13px]" style={{ color: `${PALETTE.ink}80` }}>لا توجد نتائج مطابقة لبحثك.</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((l) => <ListingCard key={l.id} listing={l} onClick={() => onOpen(l.id)} />)}
        </div>
      )}
    </div>
  );
}

function DetailView({ listing, isSlotTaken, onBack, onSubmitBooking, onSubmitPurchase }) {
  const [dateIdx, setDateIdx] = useState(0);
  const [slot, setSlot] = useState(null);
  const [qty, setQty] = useState(1);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const days = useMemo(() => nextDays(7), [listing && listing.id]);

  useEffect(() => {
    setDateIdx(0); setSlot(null); setQty(1); setName(''); setPhone('');
  }, [listing && listing.id]);

  if (!listing) {
    return (
      <div className="py-20 text-center">
        <p className="mb-4">هذا الإعلان لم يعد متاحًا.</p>
        <button onClick={onBack} className="px-4 py-2 rounded-lg text-sm font-semibold" style={{ background: PALETTE.brass, color: PALETTE.ink }}>العودة للسوق</button>
      </div>
    );
  }

  const cat = catOf(listing.category);
  const Icon = cat.icon;
  const isService = listing.type === 'service';
  const total = isService ? listing.price : listing.price * qty;
  const canSubmit = isService ? Boolean(slot && name.trim() && phone.trim()) : Boolean(name.trim() && phone.trim());

  function submit() {
    if (!canSubmit) return;
    if (isService) {
      const d = days[dateIdx];
      onSubmitBooking({ listing, buyerName: name.trim(), buyerPhone: phone.trim(), dateKey: fmtDateKey(d), dateLabel: fmtDateLabel(d), time: slot });
    } else {
      onSubmitPurchase({ listing, buyerName: name.trim(), buyerPhone: phone.trim(), quantity: qty });
    }
  }

  return (
    <div className="grid md:grid-cols-5 gap-6">
      <div className="md:col-span-3">
        <button onClick={onBack} className="flex items-center gap-1 text-[13px] font-semibold mb-4" style={{ color: PALETTE.teal }}>
          <ChevronRight size={16} /> العودة للسوق
        </button>
        <div className="rounded-2xl overflow-hidden mb-4" style={{ background: `linear-gradient(180deg, ${cat.color}22, ${cat.color}08)` }}>
          <div className="h-2" style={{ backgroundImage: `repeating-linear-gradient(135deg, ${cat.color}, ${cat.color} 8px, ${PALETTE.parchmentSoft} 8px, ${PALETTE.parchmentSoft} 16px)` }} />
          <div className="h-52 flex items-center justify-center">
            <Icon size={72} style={{ color: cat.color }} strokeWidth={1.3} />
          </div>
        </div>
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold" style={{ background: `${cat.color}1a`, color: cat.color }}>{cat.name}</span>
          <span className="text-[11px] flex items-center gap-1" style={{ color: `${PALETTE.ink}99` }}>
            {isService ? <Wrench size={12} /> : <Package size={12} />} {isService ? 'خدمة' : 'منتج'}
          </span>
        </div>
        <h1 className="font-display text-3xl font-bold mb-1">{listing.title}</h1>
        <p className="text-[13px] flex items-center gap-1 mb-2" style={{ color: `${PALETTE.ink}99` }}><MapPin size={13} />{listing.seller}</p>
        <div className="flex items-center gap-2 mb-4">
          <StarRating rating={listing.rating} />
          <span className="text-[12px]" style={{ color: `${PALETTE.ink}80` }}>{listing.rating} ({listing.reviews} تقييم)</span>
        </div>
        <p className="text-[14px] leading-relaxed" style={{ color: `${PALETTE.ink}cc` }}>{listing.desc}</p>
      </div>

      <div className="md:col-span-2">
        <div className="rounded-2xl p-5" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
          <div className="flex items-baseline justify-between mb-4">
            <span className="font-num font-black text-2xl" style={{ color: PALETTE.pomegranate }}>{fmtPrice(listing.price)}</span>
            <span className="text-[12px]" style={{ color: `${PALETTE.ink}80` }}>{listing.unit}</span>
          </div>

          {isService ? (
            <>
              <p className="text-[12px] font-semibold mb-2 flex items-center gap-1"><Calendar size={13} /> اختر يوم الحجز</p>
              <div className="flex gap-2 overflow-x-auto no-scrollbar pb-2 mb-3">
                {days.map((d, i) => (
                  <button
                    key={i}
                    onClick={() => { setDateIdx(i); setSlot(null); }}
                    className="flex-shrink-0 px-3 py-2 rounded-lg text-[12px] font-semibold whitespace-nowrap"
                    style={{ background: dateIdx === i ? PALETTE.ink : `${PALETTE.ink}0d`, color: dateIdx === i ? '#fff' : PALETTE.ink }}
                  >{fmtDateLabel(d)}</button>
                ))}
              </div>
              <p className="text-[12px] font-semibold mb-2 flex items-center gap-1"><Clock size={13} /> اختر الموعد</p>
              <div className="grid grid-cols-3 gap-2 mb-4">
                {TIME_SLOTS.map((t) => {
                  const taken = isSlotTaken(listing.id, fmtDateKey(days[dateIdx]), t);
                  const active = slot === t;
                  return (
                    <button
                      key={t}
                      disabled={taken}
                      onClick={() => setSlot(t)}
                      className="px-2 py-2 rounded-lg text-[12px] font-semibold transition-colors"
                      style={{
                        background: taken ? `${PALETTE.ink}08` : active ? PALETTE.brass : `${PALETTE.ink}0d`,
                        color: taken ? `${PALETTE.ink}40` : PALETTE.ink,
                        textDecoration: taken ? 'line-through' : 'none',
                        cursor: taken ? 'not-allowed' : 'pointer',
                      }}
                    >
                      {t}
                      {taken && <span className="block text-[9px] font-normal">محجوز</span>}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="mb-4">
              <p className="text-[12px] font-semibold mb-2">الكمية</p>
              <div className="flex items-center gap-3">
                <button onClick={() => setQty((v) => Math.max(1, v - 1))} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${PALETTE.ink}0d` }}><Minus size={14} /></button>
                <span className="font-num font-bold w-6 text-center">{qty}</span>
                <button onClick={() => setQty((v) => v + 1)} className="w-8 h-8 rounded-full flex items-center justify-center" style={{ background: `${PALETTE.ink}0d` }}><Plus size={14} /></button>
              </div>
            </div>
          )}

          <div className="space-y-2 mb-4">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="الاسم بالكامل" className="w-full px-3 py-2 rounded-lg text-[13px] outline-none" style={{ background: `${PALETTE.ink}08` }} />
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="رقم الموبايل" type="tel" className="w-full px-3 py-2 rounded-lg text-[13px] outline-none" style={{ background: `${PALETTE.ink}08` }} />
          </div>

          <div className="flex items-center justify-between mb-3 text-[13px] font-semibold">
            <span>الإجمالي</span>
            <span className="font-num">{fmtPrice(total)}</span>
          </div>

          <button
            onClick={submit}
            disabled={!canSubmit}
            className="w-full py-3 rounded-xl font-bold text-[14px] flex items-center justify-center gap-2"
            style={{ background: PALETTE.pomegranate, color: '#fff', opacity: canSubmit ? 1 : 0.4, cursor: canSubmit ? 'pointer' : 'not-allowed' }}
          >
            <CheckCircle2 size={16} /> {isService ? 'تأكيد الحجز' : 'إتمام الشراء'}
          </button>
        </div>
      </div>
    </div>
  );
}

function OrdersView({ orders, initialPhone }) {
  const [phone, setPhone] = useState(initialPhone || '');
  const [searched, setSearched] = useState(Boolean(initialPhone));

  useEffect(() => {
    if (initialPhone) { setPhone(initialPhone); setSearched(true); }
  }, [initialPhone]);

  const results = useMemo(() => orders.filter((o) => o.buyerPhone === phone.trim()), [orders, phone]);

  return (
    <div className="max-w-xl mx-auto">
      <h2 className="font-display text-2xl font-bold mb-1">تتبع الحجز أو الطلب</h2>
      <p className="text-[13px] mb-4" style={{ color: `${PALETTE.ink}90` }}>أدخل رقم الموبايل اللي استخدمته وقت الحجز أو الشراء.</p>
      <div className="flex gap-2 mb-6">
        <input
          value={phone}
          onChange={(e) => { setPhone(e.target.value); setSearched(false); }}
          placeholder="رقم الموبايل"
          type="tel"
          className="flex-1 px-3 py-2.5 rounded-lg text-[13px] outline-none"
          style={{ background: '#fff', border: `1px solid ${PALETTE.ink}1a` }}
        />
        <button onClick={() => setSearched(true)} className="px-4 py-2.5 rounded-lg text-[13px] font-bold flex items-center gap-1.5" style={{ background: PALETTE.ink, color: '#fff' }}>
          <Search size={14} /> بحث
        </button>
      </div>

      {searched && (
        results.length === 0 ? (
          <div className="text-center py-10 rounded-xl" style={{ background: `${PALETTE.ink}06` }}>
            <p className="text-[13px]" style={{ color: `${PALETTE.ink}80` }}>لا توجد طلبات مرتبطة بهذا الرقم.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {results.map((o) => (
              <div key={o.id} className="p-4 rounded-xl" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}12` }}>
                <div className="flex items-center justify-between mb-1 gap-2">
                  <span className="font-bold text-[14px]">{o.listingTitle}</span>
                  <span className="text-[11px] px-2 py-0.5 rounded-full font-semibold flex-shrink-0" style={{ background: `${PALETTE.teal}1a`, color: PALETTE.teal }}>{o.status}</span>
                </div>
                <p className="text-[12px]" style={{ color: `${PALETTE.ink}80` }}>
                  {o.type === 'booking' ? `${o.dateLabel} · ${o.time}` : `الكمية: ${o.quantity}`}
                </p>
                <p className="font-num text-[13px] font-bold mt-1" style={{ color: PALETTE.pomegranate }}>{fmtPrice(o.totalPrice)}</p>
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}

const STATUS_OPTIONS = {
  booking: ['مؤكد', 'قيد الانتظار', 'مكتمل', 'ملغي'],
  purchase: ['قيد المعالجة', 'تم الشحن', 'تم التسليم', 'ملغي'],
};

function DashboardView({ listings, orders, revenueByCategory, onAddListing, onDeleteListing, onStatusChange, onReset }) {
  const [showForm, setShowForm] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingReset, setPendingReset] = useState(false);
  const [form, setForm] = useState({ title: '', category: 'home', type: 'service', price: '', unit: '', seller: '', desc: '' });

  const totalRevenue = orders.reduce((s, o) => s + (o.totalPrice || 0), 0);
  const todayKey = fmtDateKey(new Date());
  const upcoming = orders.filter((o) => o.type === 'booking' && o.status === 'مؤكد' && o.dateKey >= todayKey).length;

  function submitForm(e) {
    e.preventDefault();
    if (!form.title.trim() || form.price === '') return;
    onAddListing(form);
    setForm({ title: '', category: 'home', type: 'service', price: '', unit: '', seller: '', desc: '' });
    setShowForm(false);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div>
          <h2 className="font-display text-2xl font-bold">لوحة تحكم البائع</h2>
          <p className="text-[12px]" style={{ color: `${PALETTE.ink}80` }}>بيانات حقيقية مخزّنة ومشتركة — تظهر لأي شخص يفتح رابط هذا العرض.</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          {pendingReset ? (
            <div className="flex items-center gap-2 text-[12px]">
              <span>تأكيد إعادة التعيين؟</span>
              <button onClick={() => { onReset(); setPendingReset(false); }} className="px-2 py-1 rounded font-bold" style={{ background: PALETTE.pomegranate, color: '#fff' }}>نعم</button>
              <button onClick={() => setPendingReset(false)} className="px-2 py-1 rounded font-bold" style={{ background: `${PALETTE.ink}0d` }}>إلغاء</button>
            </div>
          ) : (
            <button onClick={() => setPendingReset(true)} className="flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-semibold" style={{ background: `${PALETTE.ink}0d` }}>
              <RotateCcw size={13} /> إعادة تعيين البيانات
            </button>
          )}
          <button onClick={() => setShowForm((s) => !s)} className="flex items-center gap-1 px-3 py-2 rounded-lg text-[12px] font-bold" style={{ background: PALETTE.brass, color: PALETTE.ink }}>
            <Plus size={14} /> إضافة إعلان
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <StatCard icon={Package} label="عدد الإعلانات" value={listings.length} />
        <StatCard icon={ClipboardList} label="إجمالي الطلبات" value={orders.length} />
        <StatCard icon={TrendingUp} label="الإيرادات" value={fmtPrice(totalRevenue)} />
        <StatCard icon={Calendar} label="حجوزات قادمة" value={upcoming} />
      </div>

      {showForm && (
        <form onSubmit={submitForm} className="mb-6 p-4 rounded-xl grid sm:grid-cols-2 gap-3" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
          <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="اسم المنتج أو الخدمة" className="px-3 py-2 rounded-lg text-[13px]" style={{ background: `${PALETTE.ink}08` }} />
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="px-3 py-2 rounded-lg text-[13px]" style={{ background: `${PALETTE.ink}08` }}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <div className="flex gap-4 items-center text-[13px] sm:col-span-2">
            <label className="flex items-center gap-1.5"><input type="radio" checked={form.type === 'service'} onChange={() => setForm({ ...form, type: 'service' })} /> خدمة (بحجز موعد)</label>
            <label className="flex items-center gap-1.5"><input type="radio" checked={form.type === 'product'} onChange={() => setForm({ ...form, type: 'product' })} /> منتج (بكمية)</label>
          </div>
          <input required type="number" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="السعر (ج.م)" className="px-3 py-2 rounded-lg text-[13px]" style={{ background: `${PALETTE.ink}08` }} />
          <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="الوحدة، مثال: للساعة" className="px-3 py-2 rounded-lg text-[13px]" style={{ background: `${PALETTE.ink}08` }} />
          <input value={form.seller} onChange={(e) => setForm({ ...form, seller: e.target.value })} placeholder="اسم البائع" className="px-3 py-2 rounded-lg text-[13px] sm:col-span-2" style={{ background: `${PALETTE.ink}08` }} />
          <textarea value={form.desc} onChange={(e) => setForm({ ...form, desc: e.target.value })} placeholder="وصف مختصر" rows={2} className="px-3 py-2 rounded-lg text-[13px] sm:col-span-2" style={{ background: `${PALETTE.ink}08` }} />
          <button type="submit" className="sm:col-span-2 py-2.5 rounded-lg font-bold text-[13px]" style={{ background: PALETTE.ink, color: '#fff' }}>حفظ الإعلان</button>
        </form>
      )}

      <div className="grid lg:grid-cols-5 gap-6 mb-6">
        <div className="lg:col-span-2 p-4 rounded-xl" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
          <h3 className="font-bold text-[14px] mb-3">الإيرادات حسب الفئة</h3>
          <div style={{ width: '100%', height: 220 }}>
            <ResponsiveContainer>
              <BarChart data={revenueByCategory} layout="vertical" margin={{ left: 10, right: 10 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke={`${PALETTE.ink}14`} />
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={90} tick={{ fontSize: 11, fill: PALETTE.ink }} />
                <Tooltip formatter={(v) => fmtPrice(v)} contentStyle={{ fontSize: 12, direction: 'rtl' }} />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {revenueByCategory.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 p-4 rounded-xl overflow-x-auto" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
          <h3 className="font-bold text-[14px] mb-3">أحدث الطلبات</h3>
          {orders.length === 0 ? (
            <p className="text-[12px] py-6 text-center" style={{ color: `${PALETTE.ink}70` }}>لا توجد طلبات بعد.</p>
          ) : (
            <table className="w-full text-[12px]">
              <thead>
                <tr className="text-right" style={{ color: `${PALETTE.ink}80` }}>
                  <th className="pb-2 font-semibold">الإعلان</th>
                  <th className="pb-2 font-semibold">المشتري</th>
                  <th className="pb-2 font-semibold">الإجمالي</th>
                  <th className="pb-2 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody>
                {orders.slice(0, 8).map((o) => (
                  <tr key={o.id} style={{ borderTop: `1px solid ${PALETTE.ink}0d` }}>
                    <td className="py-2">{o.listingTitle}</td>
                    <td className="py-2">{o.buyerName}</td>
                    <td className="py-2 font-num">{fmtPrice(o.totalPrice)}</td>
                    <td className="py-2">
                      <select value={o.status} onChange={(e) => onStatusChange(o.id, e.target.value)} className="px-2 py-1 rounded text-[11px]" style={{ background: `${PALETTE.ink}08` }}>
                        {(STATUS_OPTIONS[o.type] || ['مؤكد']).map((s) => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <div className="p-4 rounded-xl" style={{ background: '#fff', border: `1px solid ${PALETTE.ink}14` }}>
        <h3 className="font-bold text-[14px] mb-3">إدارة الإعلانات ({listings.length})</h3>
        <div className="space-y-2">
          {listings.map((l) => {
            const cat = catOf(l.category);
            return (
              <div key={l.id} className="flex items-center justify-between gap-3 p-2.5 rounded-lg flex-wrap" style={{ background: `${PALETTE.ink}05` }}>
                <div className="flex items-center gap-2 min-w-0">
                  <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: cat.color }} />
                  <span className="text-[13px] font-semibold truncate">{l.title}</span>
                  <span className="text-[11px] flex-shrink-0" style={{ color: `${PALETTE.ink}70` }}>{cat.name}</span>
                </div>
                <div className="flex items-center gap-3 flex-shrink-0">
                  <span className="font-num text-[12px] font-bold">{fmtPrice(l.price)}</span>
                  {pendingDelete === l.id ? (
                    <div className="flex items-center gap-1 text-[11px]">
                      <button onClick={() => { onDeleteListing(l.id); setPendingDelete(null); }} className="px-2 py-1 rounded font-bold" style={{ background: PALETTE.pomegranate, color: '#fff' }}>حذف</button>
                      <button onClick={() => setPendingDelete(null)} className="px-2 py-1 rounded" style={{ background: `${PALETTE.ink}0d` }}>إلغاء</button>
                    </div>
                  ) : (
                    <button onClick={() => setPendingDelete(l.id)} className="p-1.5 rounded" style={{ color: PALETTE.pomegranate }}><Trash2 size={14} /></button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState([]);
  const [orders, setOrders] = useState([]);
  const [view, setView] = useState('market');
  const [selectedId, setSelectedId] = useState(null);
  const [toast, setToast] = useState(null);
  const [lastPhone, setLastPhone] = useState('');

  useEffect(() => {
    let cancelled = false;
    (async () => {
      let ls = null;
      try {
        const r = await storage.get('bazaar:listings', true);
        ls = r && r.value ? JSON.parse(r.value) : null;
      } catch (e) { ls = null; }
      if (!ls) {
        ls = SEED_LISTINGS;
        try { await storage.set('bazaar:listings', JSON.stringify(ls), true); } catch (e) {}
      }
      let os = null;
      try {
        const r2 = await storage.get('bazaar:orders', true);
        os = r2 && r2.value ? JSON.parse(r2.value) : null;
      } catch (e) { os = null; }
      if (!os) {
        os = [];
        try { await storage.set('bazaar:orders', JSON.stringify(os), true); } catch (e) {}
      }
      if (!cancelled) { setListings(ls); setOrders(os); setLoading(false); }
    })();
    return () => { cancelled = true; };
  }, []);

  const showToast = useCallback((msg, type = 'success') => {
    setToast({ msg, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  async function persistListings(updated) {
    setListings(updated);
    try { await storage.set('bazaar:listings', JSON.stringify(updated), true); }
    catch (e) { showToast('حدث خطأ أثناء الحفظ', 'error'); }
  }
  async function persistOrders(updated) {
    setOrders(updated);
    try { await storage.set('bazaar:orders', JSON.stringify(updated), true); }
    catch (e) { showToast('حدث خطأ أثناء الحفظ', 'error'); }
  }

  function openListing(id) { setSelectedId(id); setView('detail'); }

  function isSlotTaken(listingId, dateKey, time) {
    return orders.some((o) => o.listingId === listingId && o.dateKey === dateKey && o.time === time && o.status !== 'ملغي');
  }

  function handleSubmitBooking({ listing, buyerName, buyerPhone, dateKey, dateLabel, time }) {
    const newOrder = {
      id: uid(), listingId: listing.id, listingTitle: listing.title, category: listing.category,
      type: 'booking', buyerName, buyerPhone, dateKey, dateLabel, time,
      quantity: null, unitPrice: listing.price, totalPrice: listing.price, status: 'مؤكد', createdAt: Date.now(),
    };
    persistOrders([newOrder, ...orders]);
    setLastPhone(buyerPhone);
    showToast('تم تأكيد الحجز بنجاح');
    setView('orders');
  }

  function handleSubmitPurchase({ listing, buyerName, buyerPhone, quantity }) {
    const newOrder = {
      id: uid(), listingId: listing.id, listingTitle: listing.title, category: listing.category,
      type: 'purchase', buyerName, buyerPhone, dateKey: null, dateLabel: null, time: null,
      quantity, unitPrice: listing.price, totalPrice: listing.price * quantity, status: 'قيد المعالجة', createdAt: Date.now(),
    };
    persistOrders([newOrder, ...orders]);
    setLastPhone(buyerPhone);
    showToast('تم إتمام الشراء بنجاح');
    setView('orders');
  }

  function handleAddListing(data) {
    const newListing = {
      id: uid(), title: data.title.trim(), category: data.category, type: data.type,
      price: Number(data.price) || 0, unit: (data.unit || '').trim() || '-', seller: (data.seller || '').trim() || 'أنا (البائع)',
      rating: 0, reviews: 0, desc: (data.desc || '').trim() || 'لا يوجد وصف بعد.',
    };
    persistListings([newListing, ...listings]);
    showToast('تمت إضافة الإعلان');
  }

  function handleDeleteListing(id) {
    persistListings(listings.filter((l) => l.id !== id));
    showToast('تم حذف الإعلان');
  }

  function handleStatusChange(orderId, newStatus) {
    persistOrders(orders.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o)));
  }

  async function handleReset() {
    await persistListings(SEED_LISTINGS);
    await persistOrders([]);
    showToast('تمت إعادة تعيين البيانات');
  }

  const selectedListing = useMemo(() => listings.find((l) => l.id === selectedId) || null, [listings, selectedId]);

  const revenueByCategory = useMemo(() => {
    const map = {};
    CATEGORIES.forEach((c) => { map[c.id] = 0; });
    orders.forEach((o) => {
      const l = listings.find((x) => x.id === o.listingId);
      if (l) map[l.category] = (map[l.category] || 0) + (o.totalPrice || 0);
    });
    return CATEGORIES.map((c) => ({ name: c.name, value: map[c.id] || 0, color: c.color }));
  }, [orders, listings]);

  if (loading) {
    return (
      <div className="bazaar-root min-h-[600px] flex flex-col items-center justify-center gap-3" dir="rtl" lang="ar" style={{ background: PALETTE.parchment }}>
        <style>{GLOBAL_STYLE}</style>
        <Loader2 className="animate-spin" size={26} style={{ color: PALETTE.brass }} />
        <p className="text-[13px]" style={{ color: PALETTE.ink }}>جاري تجهيز البازار...</p>
      </div>
    );
  }

  return (
    <div className="bazaar-root min-h-[700px]" dir="rtl" lang="ar" style={{ background: PALETTE.parchment, color: PALETTE.ink }}>
      <style>{GLOBAL_STYLE}</style>
      <NavBar view={view} setView={setView} />
      <main className="max-w-6xl mx-auto px-4 py-6">
        {view === 'market' && <MarketView listings={listings} onOpen={openListing} />}
        {view === 'detail' && (
          <DetailView listing={selectedListing} isSlotTaken={isSlotTaken} onBack={() => setView('market')} onSubmitBooking={handleSubmitBooking} onSubmitPurchase={handleSubmitPurchase} />
        )}
        {view === 'orders' && <OrdersView orders={orders} initialPhone={lastPhone} />}
        {view === 'dashboard' && (
          <DashboardView listings={listings} orders={orders} revenueByCategory={revenueByCategory} onAddListing={handleAddListing} onDeleteListing={handleDeleteListing} onStatusChange={handleStatusChange} onReset={handleReset} />
        )}
      </main>
      <footer className="max-w-6xl mx-auto px-4 py-6 text-[11px] text-center" style={{ color: `${PALETTE.ink}80` }}>
        عرض تجريبي لمنصة بازار — البيانات تُحفظ فعليًا وتظهر لأي شخص يفتح هذا الرابط.
      </footer>
      {toast && <Toast toast={toast} />}
    </div>
  );
}
