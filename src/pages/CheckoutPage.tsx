import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Clock,
  CreditCard,
  Lock,
  ShieldCheck,
  Truck,
  XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookCover } from '../components/BookCover';
import { useAuth } from '../context/AuthContext';
import { useLocale } from '../context/LocaleContext';
import { useStore } from '../context/StoreContext';
import { getDefaultEdition } from '../data/books';
import type {
  DeliveryMethod,
  PaymentMethod,
  ShippingDetails,
  SimulatedPaymentOutcome,
} from '../types/book';

export function CheckoutPage() {
  const { t, loc, formatPrice } = useLocale();
  const { user, profile, authReady } = useAuth();
  const {
    getBookById,
    cart,
    subtotal,
    discountAmount,
    appliedPromo,
    calculateShipping,
    placeTestOrder,
    showToast,
  } = useStore();
  const navigate = useNavigate();

  const [shipping, setShipping] = useState<ShippingDetails>({
    fullName: '',
    email: '',
    phone: '',
    country: 'Uzbekistan',
    city: 'Tashkent',
    address: '',
    postalCode: '',
    notes: '',
  });

  useEffect(() => {
    if (!profile && !user) return;
    setShipping((prev) => ({
      ...prev,
      fullName: prev.fullName || profile?.displayName || user?.displayName || '',
      email: prev.email || profile?.email || user?.email || '',
      phone: prev.phone || profile?.phone || '',
      country: prev.country || profile?.country || 'Uzbekistan',
      city: prev.city || profile?.city || 'Tashkent',
      address: prev.address || profile?.address || '',
      postalCode: prev.postalCode || profile?.postalCode || '',
    }));
  }, [profile, user]);

  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>('standard');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('card');
  const [simulatedOutcome, setSimulatedOutcome] =
    useState<SimulatedPaymentOutcome>('successful');

  const [errors, setErrors] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const shippingCost = calculateShipping(deliveryMethod);
  const grandTotal = Math.max(0, Number((subtotal - discountAmount + shippingCost).toFixed(2)));

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1 className="font-editorial text-4xl font-semibold text-[#F4F1EA]">
          {t.checkout.title}
        </h1>
        <p className="mt-3 text-sm text-[#9C978E]">{t.checkout.emptyCartRedirect}</p>
        <Link
          to="/catalog"
          className="mt-8 inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{t.cart.continueShopping}</span>
        </Link>
      </div>
    );
  }

  if (authReady && !user) {
    return (
      <div className="bg-[#0B0B0D] py-16 sm:py-24">
        <div className="mx-auto max-w-xl px-4 text-center">
          <div className="border border-white/[0.08] bg-[#131317] p-8 sm:p-10 rounded-sm">
            <Lock className="mx-auto h-9 w-9 text-[#C8A464]" />
            <h1 className="mt-5 font-editorial text-3xl sm:text-4xl font-semibold text-[#F4F1EA]">
              {t.checkout.signInRequiredTitle}
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-[#9C978E]">
              {t.checkout.signInRequiredBody}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                to="/auth"
                state={{ from: '/checkout' }}
                className="inline-flex items-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors"
              >
                <span>{t.checkout.signInButton}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center gap-2 rounded-sm border border-white/[0.14] px-5 py-3 text-xs font-medium text-[#F4F1EA] hover:border-[#C8A464] hover:text-[#C8A464] transition-colors"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{t.cart.viewBag}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handlePaymentMethodChange = (nextMethod: PaymentMethod) => {
    setPaymentMethod(nextMethod);
    setSimulatedOutcome(nextMethod === 'cod' ? 'pending' : 'successful');
  };

  const handleAutofillDemo = () => {
    setShipping({
      fullName: profile?.displayName || 'Kamoliddin Sayfullayev',
      email: profile?.email || user?.email || 'reader@bookverse.uz',
      phone: profile?.phone || '+998 90 123 45 67',
      country: profile?.country || 'Uzbekistan',
      city: profile?.city || 'Tashkent',
      address: profile?.address || '18 Mustaqillik Avenue, Apt 14',
      postalCode: profile?.postalCode || '100000',
      notes: 'Please wrap in archival gift paper.',
    });
    setErrors({});
    setFormError('');
    showToast(t.toast.demoFilled);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, boolean> = {};

    if (!shipping.fullName.trim() || shipping.fullName.trim().length < 2) nextErrors.fullName = true;
    if (!shipping.email.trim() || !shipping.email.includes('@')) nextErrors.email = true;
    if (!shipping.phone.trim() || shipping.phone.trim().length < 5) nextErrors.phone = true;

    if (deliveryMethod !== 'pickup') {
      if (!shipping.country.trim()) nextErrors.country = true;
      if (!shipping.city.trim()) nextErrors.city = true;
      if (!shipping.address.trim() || shipping.address.trim().length < 4) nextErrors.address = true;
      if (!shipping.postalCode.trim()) nextErrors.postalCode = true;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setFormError(t.checkout.validationError);
      return;
    }

    setErrors({});
    setFormError('');
    setIsSubmitting(true);

    try {
      const { order, payment } = await placeTestOrder({
        shipping:
          deliveryMethod === 'pickup'
            ? {
                ...shipping,
                country: 'Uzbekistan',
                city: 'Tashkent',
                address: t.about.salonAddress,
                postalCode: '100084',
              }
            : shipping,
        deliveryMethod,
        paymentMethod,
        simulatedOutcome,
      });
      navigate(`/order-confirmation/${order.id}`, { state: { payment } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : t.checkout.validationError;
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: string) =>
    `mt-1.5 w-full rounded-sm border bg-[#0B0B0D] px-3.5 py-2.5 text-sm text-[#F4F1EA] placeholder:text-[#6E6A63] focus:border-[#C8A464] focus:outline-none ${
      errors[field] ? 'border-amber-500' : 'border-white/[0.12]'
    }`;

  return (
    <div className="bg-[#0B0B0D] py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 sm:flex-row sm:items-end">
          <div>
            <Link
              to="/cart"
              className="inline-flex items-center gap-1.5 text-xs text-[#9C978E] hover:text-[#F4F1EA]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>{t.cart.viewBag}</span>
            </Link>
            <h1 className="mt-3 font-editorial text-4xl sm:text-5xl font-semibold text-[#F4F1EA]">
              {t.checkout.title}
            </h1>
            <p className="mt-2 text-sm text-[#9C978E]">{t.checkout.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={handleAutofillDemo}
            className="rounded-sm border border-[#C8A464]/50 px-4 py-2 text-xs font-medium text-[#C8A464] hover:bg-[#C8A464]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.checkout.autofillDemo}
          </button>
        </div>

        {/* Clear Demonstration & No Real Card Notice */}
        <div className="mt-6 flex items-start gap-3 border border-white/[0.1] bg-[#131317] px-5 py-4 rounded-sm text-xs text-[#9C978E]">
          <ShieldCheck className="h-4 w-4 text-[#C8A464] shrink-0 mt-0.5" />
          <p>{t.checkout.noCardDetailsNotice}</p>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Checkout Form Column */}
          <div className="space-y-10 lg:col-span-7">
            {/* 01. Contact */}
            <section className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm">
              <h2 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                {t.checkout.sectionContact}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="chk-name" className="block text-xs text-[#9C978E]">
                    {t.checkout.fullName} *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    value={shipping.fullName}
                    onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })}
                    className={inputClass('fullName')}
                  />
                </div>
                <div>
                  <label htmlFor="chk-email" className="block text-xs text-[#9C978E]">
                    {t.checkout.email} *
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    value={shipping.email}
                    onChange={(e) => setShipping({ ...shipping, email: e.target.value })}
                    className={inputClass('email')}
                  />
                </div>
                <div>
                  <label htmlFor="chk-phone" className="block text-xs text-[#9C978E]">
                    {t.checkout.phone} *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    value={shipping.phone}
                    onChange={(e) => setShipping({ ...shipping, phone: e.target.value })}
                    placeholder="+998 90 000 00 00"
                    className={inputClass('phone')}
                  />
                </div>
              </div>
            </section>

            {/* 02. Delivery Method */}
            <section className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm">
              <div className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-[#C8A464]" />
                <h2 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                  {t.checkout.sectionDelivery}
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {(
                  [
                    ['standard', t.checkout.deliveryStandard, t.checkout.deliveryStandardDesc],
                    ['express', t.checkout.deliveryExpress, t.checkout.deliveryExpressDesc],
                    ['pickup', t.checkout.deliveryPickup, t.checkout.deliveryPickupDesc],
                  ] as const
                ).map(([method, label, desc]) => {
                  const active = deliveryMethod === method;
                  const price = calculateShipping(method);
                  return (
                    <label
                      key={method}
                      className={`flex items-start justify-between gap-4 border p-4 rounded-sm cursor-pointer transition-colors ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/10'
                          : 'border-white/[0.08] bg-[#0B0B0D] hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={active}
                          onChange={() => setDeliveryMethod(method)}
                          className="mt-1 accent-[#C8A464]"
                        />
                        <div>
                          <p className="text-sm font-medium text-[#F4F1EA]">{label}</p>
                          <p className="mt-0.5 text-xs text-[#9C978E]">{desc}</p>
                        </div>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#F4F1EA] shrink-0">
                        {price === 0 ? t.cart.shippingFree : formatPrice(price)}
                      </span>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* 03. Shipping Address */}
            {deliveryMethod !== 'pickup' && (
              <section className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm">
                <h2 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                  {t.checkout.sectionShipping}
                </h2>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-country" className="block text-xs text-[#9C978E]">
                      {t.checkout.country} *
                    </label>
                    <input
                      id="chk-country"
                      type="text"
                      value={shipping.country}
                      onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                      className={inputClass('country')}
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-city" className="block text-xs text-[#9C978E]">
                      {t.checkout.city} *
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      value={shipping.city}
                      onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                      className={inputClass('city')}
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="chk-address" className="block text-xs text-[#9C978E]">
                      {t.checkout.address} *
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      value={shipping.address}
                      onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                      className={inputClass('address')}
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-postal" className="block text-xs text-[#9C978E]">
                      {t.checkout.postalCode} *
                    </label>
                    <input
                      id="chk-postal"
                      type="text"
                      value={shipping.postalCode}
                      onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                      className={inputClass('postalCode')}
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-notes" className="block text-xs text-[#9C978E]">
                      {t.checkout.orderNotes}
                    </label>
                    <input
                      id="chk-notes"
                      type="text"
                      value={shipping.notes ?? ''}
                      onChange={(e) => setShipping({ ...shipping, notes: e.target.value })}
                      className={inputClass('notes')}
                    />
                  </div>
                </div>
              </section>
            )}

            {/* 04. Simulated Payment Method & Demo Outcome (No Bank Card Fields) */}
            <section className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm">
              <div className="flex items-center gap-2">
                <CreditCard className="h-4 w-4 text-[#C8A464]" />
                <h2 className="font-sans text-sm font-semibold text-[#F4F1EA]">
                  {t.checkout.sectionPayment}
                </h2>
              </div>

              <div className="mt-5 space-y-3">
                {(
                  [
                    ['card', t.checkout.paymentCard, t.checkout.paymentCardDesc],
                    ['uzcard', t.checkout.paymentUzcard, t.checkout.paymentUzcardDesc],
                    ['cod', t.checkout.paymentCod, t.checkout.paymentCodDesc],
                  ] as const
                ).map(([method, label, desc]) => {
                  const active = paymentMethod === method;
                  return (
                    <label
                      key={method}
                      className={`flex items-start gap-3 border p-4 rounded-sm cursor-pointer transition-colors ${
                        active
                          ? 'border-[#C8A464] bg-[#C8A464]/10'
                          : 'border-white/[0.08] bg-[#0B0B0D] hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={active}
                        onChange={() => handlePaymentMethodChange(method)}
                        className="mt-1 accent-[#C8A464]"
                      />
                      <div>
                        <p className="text-sm font-medium text-[#F4F1EA]">{label}</p>
                        <p className="mt-0.5 text-xs text-[#9C978E]">{desc}</p>
                      </div>
                    </label>
                  );
                })}
              </div>

              {/* Simulated Payment Status Control (successful / pending / failed) */}
              <div className="mt-6 border-t border-white/[0.08] pt-6">
                <p className="text-xs font-medium text-[#F4F1EA]">
                  {t.checkout.simulationOutcomeLabel}
                </p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {(
                    [
                      {
                        value: 'successful' as const,
                        label: t.checkout.outcomeSuccessful,
                        desc: t.checkout.outcomeSuccessfulDesc,
                        icon: Check,
                        activeTone: 'border-[#C8A464] bg-[#C8A464]/10 text-[#C8A464]',
                      },
                      {
                        value: 'pending' as const,
                        label: t.checkout.outcomePending,
                        desc: t.checkout.outcomePendingDesc,
                        icon: Clock,
                        activeTone: 'border-amber-400/70 bg-amber-500/10 text-amber-300',
                      },
                      {
                        value: 'failed' as const,
                        label: t.checkout.outcomeFailed,
                        desc: t.checkout.outcomeFailedDesc,
                        icon: XCircle,
                        activeTone: 'border-rose-400/70 bg-rose-500/10 text-rose-300',
                      },
                    ] as const
                  ).map((opt) => {
                    const Icon = opt.icon;
                    const active = simulatedOutcome === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setSimulatedOutcome(opt.value)}
                        className={`flex flex-col items-start gap-1.5 border p-3.5 text-left rounded-sm transition-colors cursor-pointer ${
                          active
                            ? opt.activeTone
                            : 'border-white/[0.08] bg-[#0B0B0D] text-[#9C978E] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-semibold">
                          <Icon className="h-3.5 w-3.5" />
                          <span>{opt.label}</span>
                        </div>
                        <p className="text-[11px] leading-relaxed text-[#9C978E]">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* Sticky Order Summary Column */}
          <aside className="lg:col-span-5">
            <div className="border border-white/[0.08] bg-[#131317] p-6 sm:p-7 rounded-sm lg:sticky lg:top-24">
              <h2 className="font-editorial text-2xl font-semibold text-[#F4F1EA]">
                {t.cart.orderSummary}
              </h2>

              <ul className="mt-5 divide-y divide-white/[0.07] max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const book = getBookById(item.bookId);
                  if (!book) return null;
                  const edition =
                    book.editions.find((e) => e.format === item.format) ?? getDefaultEdition(book);
                  return (
                    <li
                      key={`${item.bookId}-${item.format}`}
                      className="flex items-center gap-3.5 py-3.5 first:pt-0"
                    >
                      <div className="w-12 shrink-0">
                        <BookCover
                          title={loc(book.title)}
                          author={loc(book.author)}
                          coverImage={book.coverImage}
                          coverStyle={book.coverStyle}
                          compact
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-[#F4F1EA] truncate">
                          {loc(book.title)}
                        </p>
                        <p className="text-xs text-[#9C978E]">
                          {t.formats[item.format]} × {item.quantity}
                        </p>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#F4F1EA] shrink-0">
                        {formatPrice(edition.price * item.quantity)}
                      </span>
                    </li>
                  );
                })}
              </ul>

              <dl className="mt-6 space-y-3 border-t border-white/[0.08] pt-5 text-sm">
                <div className="flex justify-between text-[#9C978E]">
                  <dt>{t.cart.subtotal}</dt>
                  <dd className="font-mono tabular-nums text-[#F4F1EA]">{formatPrice(subtotal)}</dd>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#C8A464]">
                    <dt>
                      {t.cart.discount} {appliedPromo ? `(${appliedPromo})` : ''}
                    </dt>
                    <dd className="font-mono tabular-nums">−{formatPrice(discountAmount)}</dd>
                  </div>
                )}
                <div className="flex justify-between text-[#9C978E]">
                  <dt>{t.cart.shipping}</dt>
                  <dd className="font-mono tabular-nums text-[#F4F1EA]">
                    {shippingCost === 0 ? t.cart.shippingFree : formatPrice(shippingCost)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-white/[0.08] pt-4 text-base font-semibold text-[#F4F1EA]">
                  <dt>{t.cart.total}</dt>
                  <dd className="font-mono tabular-nums">{formatPrice(grandTotal)}</dd>
                </div>
              </dl>

              {formError && (
                <div className="mt-4 flex items-start gap-2 rounded-sm border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-300">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-sm bg-[#C8A464] px-6 py-3.5 text-xs font-semibold text-[#0B0B0D] hover:bg-[#D8B77C] transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <span>{t.checkout.processing}</span>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5" />
                    <span>
                      {t.checkout.placeOrder} · {formatPrice(grandTotal)}
                    </span>
                  </>
                )}
              </button>

              <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-[#6E6A63]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#C8A464] shrink-0" />
                <span>{t.checkout.serverVerifiedBadge}</span>
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  );
}
