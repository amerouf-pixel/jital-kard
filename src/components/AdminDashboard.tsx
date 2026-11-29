import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  PackageCheck,
  Phone,
  Search,
  ShoppingBag,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type { Language } from '../types/vcard';
import {
  ADMIN_SESSION_KEY,
  buildCustomerDeliveryWhatsAppUrl,
  computeOrderStats,
  deleteOrder,
  filterOrders,
  formatOrderTimestamp,
  loadOrders,
  markOrderDelivered,
  openExternalUrlSafely,
  verifyAdminPin,
  type OrderRecord,
  type OrderStatusFilter,
} from '../utils/orders';
import { ZelligeBorderFrieze } from './ZelligeMotif';

interface AdminDashboardProps {
  language: Language;
  onExit: () => void;
  onGoToPricing: () => void;
}

interface AdminCopy {
  title: string;
  subtitle: string;
  pinTitle: string;
  pinSubtitle: string;
  pinLabel: string;
  pinPlaceholder: string;
  pinSubmit: string;
  pinError: string;
  backToSite: string;
  logout: string;
  statTotal: string;
  statPending: string;
  statDelivered: string;
  filterAll: string;
  filterPending: string;
  filterDelivered: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  clearSearch: string;
  statusPending: string;
  statusDelivered: string;
  deliveredAtPrefix: string;
  fieldOffer: string;
  fieldWhatsapp: string;
  fieldEmail: string;
  fieldAddress: string;
  btnDeliver: string;
  btnResendWhatsApp: string;
  btnViewVcard: string;
  btnDelete: string;
  deleteAriaPrefix: string;
  deliverSuccessBanner: string;
  openWhatsAppNow: string;
  emptyOrdersTitle: string;
  emptyOrdersBody: string;
  emptyOrdersCta: string;
  emptyFilterTitle: string;
  emptyFilterBody: string;
  resetFilters: string;
}

const ADMIN_COPY: Record<Language, AdminCopy> = {
  fr: {
    title: 'Admin JITAL-KARD',
    subtitle: 'Gestion & Livraison des Commandes',
    pinTitle: 'Accès Admin Protégé',
    pinSubtitle: 'Entrez votre code PIN administrateur pour gérer et livrer les commandes clients.',
    pinLabel: 'Code PIN',
    pinPlaceholder: '••••',
    pinSubmit: 'Déverrouiller',
    pinError: 'Code PIN incorrect. Veuillez réessayer.',
    backToSite: 'Retour au site',
    logout: 'Déconnexion',
    statTotal: 'Total commandes',
    statPending: 'En attente',
    statDelivered: 'Livrées',
    filterAll: 'Toutes',
    filterPending: 'En attente',
    filterDelivered: 'Livrées',
    searchPlaceholder: 'Rechercher par nom ou téléphone…',
    searchAriaLabel: 'Rechercher une commande par nom ou téléphone',
    clearSearch: 'Effacer la recherche',
    statusPending: 'En attente',
    statusDelivered: 'Livré',
    deliveredAtPrefix: 'Livré le',
    fieldOffer: 'Offre',
    fieldWhatsapp: 'WhatsApp',
    fieldEmail: 'Email',
    fieldAddress: 'Ville / Adresse',
    btnDeliver: 'Livrer',
    btnResendWhatsApp: 'Message WhatsApp',
    btnViewVcard: 'Voir la VCard',
    btnDelete: 'Supprimer',
    deleteAriaPrefix: 'Supprimer la commande de',
    deliverSuccessBanner: 'Commande marquée comme livrée et message WhatsApp prêt pour',
    openWhatsAppNow: 'Ouvrir WhatsApp',
    emptyOrdersTitle: 'Aucune commande enregistrée',
    emptyOrdersBody:
      'Les commandes validées depuis la section Tarifs & Cartes NFC apparaîtront automatiquement ici.',
    emptyOrdersCta: 'Voir Tarifs & Cartes NFC',
    emptyFilterTitle: 'Aucune commande correspondante',
    emptyFilterBody: 'Essayez un autre filtre de statut ou modifiez votre recherche.',
    resetFilters: 'Réinitialiser les filtres',
  },
  en: {
    title: 'JITAL-KARD Admin',
    subtitle: 'Order Management & 1-Click Delivery',
    pinTitle: 'Protected Admin Access',
    pinSubtitle: 'Enter your administrator PIN code to manage and deliver customer orders.',
    pinLabel: 'PIN Code',
    pinPlaceholder: '••••',
    pinSubmit: 'Unlock',
    pinError: 'Incorrect PIN code. Please try again.',
    backToSite: 'Back to site',
    logout: 'Log out',
    statTotal: 'Total orders',
    statPending: 'Pending',
    statDelivered: 'Delivered',
    filterAll: 'All',
    filterPending: 'Pending',
    filterDelivered: 'Delivered',
    searchPlaceholder: 'Search by name or phone…',
    searchAriaLabel: 'Search orders by customer name or phone number',
    clearSearch: 'Clear search',
    statusPending: 'Pending',
    statusDelivered: 'Delivered',
    deliveredAtPrefix: 'Delivered on',
    fieldOffer: 'Offer',
    fieldWhatsapp: 'WhatsApp',
    fieldEmail: 'Email',
    fieldAddress: 'City / Address',
    btnDeliver: 'Deliver',
    btnResendWhatsApp: 'WhatsApp Notice',
    btnViewVcard: 'View VCard',
    btnDelete: 'Delete',
    deleteAriaPrefix: 'Delete order for',
    deliverSuccessBanner: 'Order marked as delivered and WhatsApp message ready for',
    openWhatsAppNow: 'Open WhatsApp',
    emptyOrdersTitle: 'No orders yet',
    emptyOrdersBody:
      'Customer orders submitted from the Pricing & NFC Cards section will appear here automatically.',
    emptyOrdersCta: 'Go to Pricing & NFC Cards',
    emptyFilterTitle: 'No matching orders',
    emptyFilterBody: 'Try another status filter or clear your search query.',
    resetFilters: 'Reset filters',
  },
  ar: {
    title: 'إدارة JITAL-KARD',
    subtitle: 'إدارة وتسليم طلبات العملاء',
    pinTitle: 'دخول محمي للإدارة',
    pinSubtitle: 'أدخل رمز PIN الخاص بالمدير لإدارة الطلبات وتأكيد التسليم.',
    pinLabel: 'رمز PIN',
    pinPlaceholder: '••••',
    pinSubmit: 'فتح لوحة الإدارة',
    pinError: 'رمز PIN غير صحيح. يرجى المحاولة مرة أخرى.',
    backToSite: 'العودة للموقع',
    logout: 'تسجيل الخروج',
    statTotal: 'إجمالي الطلبات',
    statPending: 'قيد الانتظار',
    statDelivered: 'تم التسليم',
    filterAll: 'الكل',
    filterPending: 'قيد الانتظار',
    filterDelivered: 'تم التسليم',
    searchPlaceholder: 'ابحث بالاسم أو رقم الهاتف…',
    searchAriaLabel: 'البحث في الطلبات بالاسم أو رقم الهاتف',
    clearSearch: 'مسح البحث',
    statusPending: 'قيد الانتظار',
    statusDelivered: 'تم التسليم',
    deliveredAtPrefix: 'سُلّم في',
    fieldOffer: 'العرض',
    fieldWhatsapp: 'واتساب',
    fieldEmail: 'البريد الإلكتروني',
    fieldAddress: 'المدينة / العنوان',
    btnDeliver: 'تسليم',
    btnResendWhatsApp: 'إشعار واتساب',
    btnViewVcard: 'عرض VCard',
    btnDelete: 'حذف',
    deleteAriaPrefix: 'حذف طلب',
    deliverSuccessBanner: 'تم تحديث الطلب إلى «تم التسليم» ورسالة واتساب جاهزة لـ',
    openWhatsAppNow: 'فتح واتساب',
    emptyOrdersTitle: 'لا توجد طلبات مسجلة حالياً',
    emptyOrdersBody:
      'ستظهر هنا تلقائياً جميع الطلبات المرسلة من قسم الأسعار وبطاقات NFC.',
    emptyOrdersCta: 'الانتقال إلى الأسعار',
    emptyFilterTitle: 'لا توجد نتائج مطابقة',
    emptyFilterBody: 'جرّب تغيير فلتر الحالة أو تعديل عبارة البحث.',
    resetFilters: 'إعادة ضبط الفلاتر',
  },
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  language,
  onExit,
  onGoToPricing,
}) => {
  const copy = ADMIN_COPY[language];

  const [isUnlocked, setIsUnlocked] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(ADMIN_SESSION_KEY) === '1';
    } catch {
      return false;
    }
  });

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);

  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadOrders(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [lastDeliveryNotice, setLastDeliveryNotice] = useState<{
    customerName: string;
    whatsappUrl: string;
  } | null>(null);

  // Sync orders whenever admin unlocks or storage updates in another tab
  useEffect(() => {
    if (!isUnlocked || typeof window === 'undefined') return;
    setOrders(loadOrders(window.localStorage));

    const handleStorage = () => {
      setOrders(loadOrders(window.localStorage));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, [isUnlocked]);

  const stats = useMemo(() => computeOrderStats(orders), [orders]);
  const filteredOrders = useMemo(
    () => filterOrders(orders, statusFilter, searchQuery),
    [orders, statusFilter, searchQuery]
  );

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPin(pinInput)) {
      setPinError(false);
      setPinInput('');
      setIsUnlocked(true);
      try {
        window.sessionStorage.setItem(ADMIN_SESSION_KEY, '1');
      } catch {
        // Ignore sessionStorage restrictions
      }
      setOrders(loadOrders(window.localStorage));
    } else {
      setPinError(true);
    }
  };

  const handleLogout = () => {
    setIsUnlocked(false);
    setPinInput('');
    setPinError(false);
    setLastDeliveryNotice(null);
    try {
      window.sessionStorage.removeItem(ADMIN_SESSION_KEY);
    } catch {
      // Ignore
    }
  };

  const handleDeliverOrder = (orderId: string) => {
    const { orders: nextOrders, updated } = markOrderDelivered(
      window.localStorage,
      orderId,
      new Date()
    );
    setOrders(nextOrders);

    if (updated) {
      const deliveryUrl = buildCustomerDeliveryWhatsAppUrl(updated, language);
      setLastDeliveryNotice({
        customerName: updated.customer_name,
        whatsappUrl: deliveryUrl,
      });
      openExternalUrlSafely(deliveryUrl);
    }
  };

  const handleDeleteOrder = (orderId: string) => {
    const nextOrders = deleteOrder(window.localStorage, orderId);
    setOrders(nextOrders);
  };

  // PIN Lock Screen
  if (!isUnlocked) {
    return (
      <section
        aria-labelledby="admin-pin-title"
        className="mx-auto flex min-h-[68vh] w-full max-w-md items-center justify-center py-6"
      >
        <div className="relative w-full overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#0D1424]/85 backdrop-blur-xl p-6 sm:p-7 shadow-2xl">
          <ZelligeBorderFrieze className="absolute inset-x-0 top-0 text-[#D4AF37] opacity-15" />

          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/icon-512.png"
                alt="JITAL-KARD"
                width={28}
                height={28}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-md object-cover shrink-0"
              />
              <span className="font-display text-sm font-bold tracking-wide text-[#F5D77F]">
                {copy.title}
              </span>
            </div>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{copy.backToSite}</span>
            </button>
          </div>

          <div className="mt-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#2563EB]/40 bg-[#2563EB]/15 text-[#60A5FA]">
              <Lock className="w-5 h-5" />
            </div>
            <h1
              id="admin-pin-title"
              className="mt-4 font-display text-xl font-bold text-white"
            >
              {copy.pinTitle}
            </h1>
            <p className="mt-1.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {copy.pinSubtitle}
            </p>
          </div>

          <form onSubmit={handlePinSubmit} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="admin-pin-input"
                className="block text-xs font-semibold text-slate-200 mb-1.5"
              >
                {copy.pinLabel}
              </label>
              <div className="relative">
                <KeyRound
                  aria-hidden="true"
                  className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
                />
                <input
                  id="admin-pin-input"
                  type="password"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={12}
                  value={pinInput}
                  onChange={(e) => {
                    setPinInput(e.target.value);
                    if (pinError) setPinError(false);
                  }}
                  placeholder={copy.pinPlaceholder}
                  className="w-full min-h-[44px] rounded-xl border border-white/15 bg-[#090D16]/80 ps-10 pe-4 py-2.5 text-base font-mono tracking-[0.35em] text-white placeholder:text-slate-500 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
                  autoFocus
                />
              </div>
              {pinError && (
                <p role="alert" className="mt-2 text-xs font-medium text-rose-400">
                  {copy.pinError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full min-h-[44px] rounded-xl bg-[#D4AF37] px-4 py-2.5 text-sm font-bold text-[#090D16] hover:bg-[#E2C256] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {copy.pinSubmit}
            </button>
          </form>
        </div>
      </section>
    );
  }

  // Unlocked Admin Dashboard
  return (
    <section aria-labelledby="admin-dashboard-title" className="w-full py-2 space-y-5">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1
            id="admin-dashboard-title"
            className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white"
          >
            {copy.title}
          </h1>
          <p className="mt-1 text-sm text-slate-300">{copy.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-white/15 bg-[#0D1424]/80 px-3.5 py-2 text-xs sm:text-sm font-semibold text-slate-200 hover:bg-white/10 hover:text-white transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{copy.backToSite}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 min-h-[40px] rounded-xl border border-[#D4AF37]/40 bg-[#D4AF37]/12 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#F5D77F] hover:bg-[#D4AF37]/22 transition-colors whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" />
            <span>{copy.logout}</span>
          </button>
        </div>
      </div>

      {/* 3 Quick KPI Counters */}
      <div
        data-testid="admin-kpi-strip"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4"
      >
        <div className="rounded-2xl border border-white/12 bg-[#0D1424]/78 backdrop-blur-xl px-5 py-4">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{copy.statTotal}</span>
            <ShoppingBag className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
          </div>
          <div
            data-testid="admin-stat-total"
            className="mt-2 font-display text-3xl font-extrabold text-white tabular-nums"
          >
            {stats.total}
          </div>
        </div>

        <div className="rounded-2xl border border-[#D4AF37]/30 bg-[#0D1424]/78 backdrop-blur-xl px-5 py-4">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{copy.statPending}</span>
            <Clock className="w-4 h-4 text-[#F5D77F]" aria-hidden="true" />
          </div>
          <div
            data-testid="admin-stat-pending"
            className="mt-2 font-display text-3xl font-extrabold text-[#F5D77F] tabular-nums"
          >
            {stats.pending}
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-[#0D1424]/78 backdrop-blur-xl px-5 py-4">
          <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-400">
            <span>{copy.statDelivered}</span>
            <PackageCheck className="w-4 h-4 text-emerald-400" aria-hidden="true" />
          </div>
          <div
            data-testid="admin-stat-delivered"
            className="mt-2 font-display text-3xl font-extrabold text-emerald-400 tabular-nums"
          >
            {stats.delivered}
          </div>
        </div>
      </div>

      {/* Delivery Confirmation Banner (with direct WhatsApp fallback link) */}
      {lastDeliveryNotice && (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-950/55 backdrop-blur-xl px-4 py-3 text-xs sm:text-sm text-emerald-100"
        >
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              {copy.deliverSuccessBanner}{' '}
              <strong className="font-semibold text-white">
                {lastDeliveryNotice.customerName}
              </strong>
              .
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={lastDeliveryNotice.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 min-h-[36px] rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{copy.openWhatsAppNow}</span>
            </a>
            <button
              type="button"
              onClick={() => setLastDeliveryNotice(null)}
              aria-label={copy.clearSearch}
              className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-emerald-200 hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Filter Tabs + Live Search Toolbar */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filtrer par statut"
          className="inline-flex items-center rounded-xl border border-[#2563EB]/35 bg-[#0D1424]/80 backdrop-blur-xl p-1 self-start"
        >
          {(
            [
              { id: 'all', label: copy.filterAll, count: stats.total },
              { id: 'pending', label: copy.filterPending, count: stats.pending },
              { id: 'delivered', label: copy.filterDelivered, count: stats.delivered },
            ] as Array<{ id: OrderStatusFilter; label: string; count: number }>
          ).map((tab) => {
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2563EB] ${
                  active
                    ? 'bg-[#2563EB] text-white shadow-sm'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}{' '}
                <span className="opacity-75 tabular-nums">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-80">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute z-10 start-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={copy.searchPlaceholder}
            aria-label={copy.searchAriaLabel}
            className="w-full min-h-[42px] rounded-xl border border-white/15 bg-[#0D1424]/80 backdrop-blur-xl ps-10 pe-9 py-2 text-sm text-white placeholder:text-slate-400 focus:border-[#D4AF37] focus:outline-none focus:ring-2 focus:ring-[#D4AF37]/30"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label={copy.clearSearch}
              className="absolute end-2 top-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Orders List / Empty States */}
      {orders.length === 0 ? (
        <div className="rounded-2xl border border-white/12 bg-[#0D1424]/75 backdrop-blur-xl px-6 py-12 text-center">
          <ShoppingBag className="mx-auto w-9 h-9 text-slate-500" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-white">
            {copy.emptyOrdersTitle}
          </h2>
          <p className="mt-1.5 mx-auto max-w-md text-sm text-slate-400">
            {copy.emptyOrdersBody}
          </p>
          <button
            type="button"
            onClick={onGoToPricing}
            className="mt-5 inline-flex items-center justify-center min-h-[42px] rounded-xl bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1D4ED8] transition-colors"
          >
            {copy.emptyOrdersCta}
          </button>
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="rounded-2xl border border-white/12 bg-[#0D1424]/75 backdrop-blur-xl px-6 py-10 text-center">
          <h2 className="font-display text-base font-bold text-white">
            {copy.emptyFilterTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-400">{copy.emptyFilterBody}</p>
          <button
            type="button"
            onClick={() => {
              setStatusFilter('all');
              setSearchQuery('');
            }}
            className="mt-4 inline-flex items-center justify-center min-h-[40px] rounded-xl border border-white/15 bg-white/[0.05] px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-white/10 transition-colors"
          >
            {copy.resetFilters}
          </button>
        </div>
      ) : (
        <div data-testid="admin-orders-list" className="space-y-3">
          {filteredOrders.map((order) => {
            const isDelivered = order.status === 'delivered';
            const deliveryWhatsAppUrl = buildCustomerDeliveryWhatsAppUrl(order, language);

            return (
              <article
                key={order.id}
                data-testid={`order-card-${order.id}`}
                className={`rounded-2xl border backdrop-blur-xl p-4 sm:p-5 transition-colors ${
                  isDelivered
                    ? 'border-emerald-500/25 bg-[#0D1424]/74'
                    : 'border-[#D4AF37]/30 bg-[#0D1424]/82'
                }`}
              >
                {/* Row Header: Customer + Offer + Status Metadata */}
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 pb-3.5 border-b border-white/10">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-slate-200 tabular-nums">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatOrderTimestamp(order.created_at, language)}
                      </span>
                      <span aria-hidden="true">·</span>
                      {isDelivered ? (
                        <span className="inline-flex items-center gap-1 font-semibold text-emerald-400">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {copy.statusDelivered}
                            {order.delivered_at
                              ? ` · ${copy.deliveredAtPrefix} ${formatOrderTimestamp(
                                  order.delivered_at,
                                  language
                                )}`
                              : ''}
                          </span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-semibold text-[#F5D77F]">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>{copy.statusPending}</span>
                        </span>
                      )}
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <h2 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                        <User className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />
                        <span>{order.customer_name}</span>
                      </h2>
                      <span className="text-xs sm:text-sm font-semibold text-slate-200">
                        {order.offer_name}
                        {order.offer_subtitle ? ` — ${order.offer_subtitle}` : ''}
                      </span>
                      <span className="font-display text-sm sm:text-base font-bold text-[#D4AF37] tabular-nums">
                        {order.price_label}
                      </span>
                    </div>
                  </div>

                  {/* Primary & Secondary Actions */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {!isDelivered ? (
                      <button
                        type="button"
                        onClick={() => handleDeliverOrder(order.id)}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl bg-emerald-600 px-4 py-2 text-xs sm:text-sm font-semibold text-white hover:bg-emerald-500 transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
                      >
                        <MessageCircle className="w-4 h-4 shrink-0" />
                        <span>{copy.btnDeliver}</span>
                      </button>
                    ) : (
                      <a
                        href={deliveryWhatsAppUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-emerald-500/40 bg-emerald-500/12 px-3.5 py-2 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/22 transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{copy.btnResendWhatsApp}</span>
                      </a>
                    )}

                    {order.vcard_url && (
                      <a
                        href={order.vcard_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-[#2563EB]/45 bg-[#2563EB]/12 px-3.5 py-2 text-xs font-semibold text-blue-200 hover:bg-[#2563EB]/24 transition-colors whitespace-nowrap"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                        <span>{copy.btnViewVcard}</span>
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteOrder(order.id)}
                      aria-label={`${copy.deleteAriaPrefix} ${order.customer_name}`}
                      className="inline-flex items-center justify-center gap-1.5 min-h-[40px] rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-500/20 hover:text-rose-200 transition-colors whitespace-nowrap"
                    >
                      <Trash2 className="w-3.5 h-3.5 shrink-0" />
                      <span>{copy.btnDelete}</span>
                    </button>
                  </div>
                </div>

                {/* Customer Coordinates Grid */}
                <dl className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs sm:text-[13px]">
                  <div className="flex items-start gap-2 min-w-0">
                    <Phone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-slate-400">
                        {copy.fieldWhatsapp}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-100 break-all" dir="ltr">
                        {order.customer_whatsapp}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-[#60A5FA] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-slate-400">
                        {copy.fieldEmail}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-100 break-all">
                        {order.customer_email}
                      </dd>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 min-w-0">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="min-w-0">
                      <dt className="text-[11px] font-medium text-slate-400">
                        {copy.fieldAddress}
                      </dt>
                      <dd className="mt-0.5 font-medium text-slate-100 break-words">
                        {order.delivery_address}
                      </dd>
                    </div>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
