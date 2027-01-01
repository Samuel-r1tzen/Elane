import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { X, CheckCircle2, ShieldCheck, Tag } from 'lucide-react';
import {
  CartItem,
  CustomerAccount,
  PaymentPlanId,
  SessionOrder
} from '../types';
import {
  CREDIT_PLANS,
  calculatePlanBreakdown,
  getPaymentPlanLabel
} from '../utils/creditAccount';

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onClearCart: () => void;
  onOrderPlaced?: (order: SessionOrder) => void;
  customerAccount?: CustomerAccount | null;
  isCustomerSignedIn?: boolean;
  onOpenAccount?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  items,
  onClearCart,
  onOrderPlaced,
  customerAccount = null,
  isCustomerSignedIn = false,
  onOpenAccount
}) => {
  const [formData, setFormData] = useState({
    name: 'Julian Vance',
    email: 'julian.vance@studio.co.za',
    phone: '+27 82 459 1083',
    address: '44 Stanley Avenue, Braamfontein Werf',
    city: 'Johannesburg',
    postalCode: '2092'
  });

  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucherCode, setAppliedVoucherCode] = useState<string | null>(null);
  const [voucherError, setVoucherError] = useState<string | null>(null);
  const [paymentPlan, setPaymentPlan] = useState<PaymentPlanId>('full');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<{
    orderNumber: string;
    date: string;
    total: number;
    paymentPlan: PaymentPlanId;
    monthlyInstalment?: number;
    voucherCode?: string;
    discountAmount: number;
  } | null>(null);

  // Prefill delivery details from signed-in customer account when checkout opens
  useEffect(() => {
    if (isOpen && isCustomerSignedIn && customerAccount) {
      setFormData((prev) => ({
        name: customerAccount.fullName || prev.name,
        email: customerAccount.email || prev.email,
        phone:
          customerAccount.phone && customerAccount.phone.trim() !== '+27'
            ? customerAccount.phone
            : prev.phone,
        address: customerAccount.address || prev.address,
        city: customerAccount.city || prev.city,
        postalCode: customerAccount.postalCode || prev.postalCode
      }));
    }
    if (!isOpen) {
      setPaymentPlan('full');
      setVoucherInput('');
      setAppliedVoucherCode(null);
      setVoucherError(null);
    }
  }, [isOpen, isCustomerSignedIn, customerAccount]);

  const subtotal = items.reduce(
    (acc, item) => acc + item.product.price * item.quantity,
    0
  );

  const activeVoucher =
    isCustomerSignedIn && customerAccount && appliedVoucherCode
      ? customerAccount.vouchers.find(
          (v) => v.code === appliedVoucherCode && !v.used && subtotal >= v.minSpend
        ) || null
      : null;

  const discountAmount = activeVoucher
    ? Math.round((subtotal * activeVoucher.discountPercent) / 100)
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const isFreeShipping = discountedSubtotal >= 2500;
  const shippingAmount = subtotal === 0 ? 0 : isFreeShipping ? 0 : 180;
  const total = discountedSubtotal + shippingAmount;

  const availableCredit =
    isCustomerSignedIn && customerAccount
      ? Math.max(0, customerAccount.creditLimit - customerAccount.currentBalance)
      : 0;

  const isCreditPlan = paymentPlan !== 'full';
  const planBreakdown = isCreditPlan
    ? calculatePlanBreakdown(total, paymentPlan)
    : null;
  const exceedsCredit = isCreditPlan && (!isCustomerSignedIn || !customerAccount || total > availableCredit);

  const handleApplyVoucher = () => {
    setVoucherError(null);
    const code = voucherInput.trim().toUpperCase();
    if (!code) {
      setVoucherError('Enter a voucher code.');
      return;
    }
    if (!isCustomerSignedIn || !customerAccount) {
      setVoucherError('Log in to your ÉLANE account to apply member vouchers.');
      return;
    }
    const found = customerAccount.vouchers.find((v) => v.code.toUpperCase() === code);
    if (!found) {
      setVoucherError('Voucher code not found on this account.');
      return;
    }
    if (found.used) {
      setVoucherError('This voucher has already been redeemed.');
      return;
    }
    if (subtotal < found.minSpend) {
      setVoucherError(`Minimum spend of R${found.minSpend.toLocaleString()} required.`);
      return;
    }
    setAppliedVoucherCode(found.code);
    setVoucherInput('');
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucherCode(null);
    setVoucherError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (exceedsCredit) return;
    setIsSubmitting(true);

    const snapshotItems = items.map((item) => ({ ...item }));
    const snapshotSubtotal = subtotal;
    const snapshotShipping = shippingAmount;
    const snapshotDiscount = discountAmount;
    const snapshotVoucherCode = activeVoucher?.code;
    const snapshotTotal = total;
    const snapshotPlan = paymentPlan;
    const snapshotMonthly = planBreakdown?.monthlyTotal;

    setTimeout(() => {
      setIsSubmitting(false);
      const generatedOrder = `EL-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const formattedDate = new Date().toLocaleDateString('en-ZA', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
      setOrderConfirmed({
        orderNumber: generatedOrder,
        date: formattedDate,
        total: snapshotTotal,
        paymentPlan: snapshotPlan,
        monthlyInstalment: snapshotMonthly,
        voucherCode: snapshotVoucherCode,
        discountAmount: snapshotDiscount
      });
      onOrderPlaced?.({
        orderNumber: generatedOrder,
        date: formattedDate,
        customerName: formData.name,
        email: formData.email,
        phone: formData.phone,
        address: formData.address,
        city: formData.city,
        postalCode: formData.postalCode,
        items: snapshotItems,
        subtotal: snapshotSubtotal,
        shipping: snapshotShipping,
        total: snapshotTotal,
        status: 'Pending',
        discountAmount: snapshotDiscount > 0 ? snapshotDiscount : undefined,
        voucherCode: snapshotVoucherCode,
        paymentPlan: snapshotPlan,
        monthlyInstalment: snapshotMonthly
      });
      onClearCart();
    }, 900);
  };

  const handleClose = () => {
    setOrderConfirmed(null);
    onClose();
  };

  const handleGoToAccount = () => {
    setOrderConfirmed(null);
    onClose();
    onOpenAccount?.();
  };

  if (!isOpen) return null;

  return (
    <div
      data-lenis-prevent
      className="fixed inset-0 z-90 flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto overscroll-y-contain touch-pan-y"
      style={{ WebkitOverflowScrolling: 'touch' }}
      onTouchMove={(e) => e.stopPropagation()}
    >
      {/* Backdrop */}
      <motion.div
        className="fixed inset-0 bg-[#0B0B0A]/85 backdrop-blur-md cursor-pointer"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
      />

      {/* Modal Container */}
      <motion.div
        data-lenis-prevent
        className="relative z-10 w-full max-w-4xl bg-[#0E0E0D] border border-[#252422] text-[#F3F0E9] shadow-2xl overflow-hidden my-8"
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.98, y: 15 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#252422]">
          <div className="flex items-center gap-3">
            <span className="font-serif text-2xl tracking-[0.2em] font-light uppercase">
              ÉLANE
            </span>
            <span className="text-[11px] tracking-[0.25em] text-[#77736D] uppercase">
              / CONCIERGE CHECKOUT
            </span>
          </div>

          <button
            onClick={handleClose}
            className="p-1 text-[#77736D] hover:text-[#F3F0E9] transition-colors cursor-pointer"
            aria-label="Close checkout"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {orderConfirmed ? (
          /* Confirmation Screen */
          <div className="p-8 md:p-12 text-center flex flex-col items-center">
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="w-14 h-14 rounded-full border border-[#C9BDAA] flex items-center justify-center text-[#C9BDAA] mb-6"
            >
              <CheckCircle2 className="w-7 h-7 stroke-[1.5]" />
            </motion.div>

            <span className="text-xs font-mono tracking-widest text-[#C9BDAA] uppercase mb-2">
              ACQUISITION CONFIRMED
            </span>
            <h3 className="font-serif text-3xl md:text-4xl text-[#F3F0E9] tracking-wide uppercase mb-3">
              WEAR THE MOVEMENT.
            </h3>
            <p className="text-sm text-[#77736D] max-w-md mb-8">
              Your garments are being prepared at the Johannesburg atelier. A confirmation dossier has been dispatched to {formData.email}.
            </p>

            <div className="w-full max-w-md bg-[#161614] border border-[#252422] p-5 text-left text-xs space-y-2 mb-8">
              <div className="flex justify-between">
                <span className="text-[#77736D]">ORDER REFERENCE:</span>
                <span className="font-mono text-[#F3F0E9] font-medium tracking-wider">
                  {orderConfirmed.orderNumber}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">DATE:</span>
                <span className="text-[#F3F0E9]">{orderConfirmed.date}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">PAYMENT PLAN:</span>
                <span className="text-[#F3F0E9] font-mono">
                  {getPaymentPlanLabel(orderConfirmed.paymentPlan)}
                </span>
              </div>
              {orderConfirmed.monthlyInstalment && (
                <div className="flex justify-between">
                  <span className="text-[#77736D]">EST. INSTALMENT:</span>
                  <span className="text-[#C9BDAA] font-mono tabular-nums">
                    R{orderConfirmed.monthlyInstalment.toLocaleString()} / mo
                  </span>
                </div>
              )}
              {orderConfirmed.voucherCode && (
                <div className="flex justify-between">
                  <span className="text-[#77736D]">VOUCHER ({orderConfirmed.voucherCode}):</span>
                  <span className="text-[#C9BDAA] font-mono tabular-nums">
                    -R{orderConfirmed.discountAmount.toLocaleString()}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#77736D]">TOTAL:</span>
                <span className="text-[#F3F0E9] font-mono tabular-nums">
                  R{orderConfirmed.total.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#77736D]">DISPATCH DESTINATION:</span>
                <span className="text-[#F3F0E9] text-right truncate max-w-[200px]">
                  {formData.address}, {formData.city}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#252422]">
                <span className="text-[#77736D]">FULFILMENT STATUS:</span>
                <span className="text-[#C9BDAA] font-medium tracking-wider">
                  PREPARING ARCHIVAL SHIPMENT
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              {isCustomerSignedIn && onOpenAccount && (
                <button
                  onClick={handleGoToAccount}
                  className="px-6 py-3 border border-[#252422] hover:border-[#C9BDAA] text-[#C9BDAA] hover:text-[#F3F0E9] text-xs font-sans tracking-[0.22em] uppercase transition-colors cursor-pointer"
                >
                  VIEW ACCOUNT
                </button>
              )}
              <button
                onClick={handleClose}
                className="px-8 py-3 bg-[#F3F0E9] hover:bg-[#C9BDAA] text-[#0B0B0A] text-xs font-sans tracking-[0.25em] uppercase font-semibold transition-colors cursor-pointer"
              >
                RETURN TO ÉLANE
              </button>
            </div>
          </div>
        ) : (
          /* Form & Order Review */
          <div className="grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-[#252422]">
            {/* Left: Customer, Delivery & Payment Details */}
            <form onSubmit={handleSubmit} className="md:col-span-7 p-6 md:p-8 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="font-serif text-lg tracking-wider uppercase text-[#F3F0E9]">
                    DELIVERY DESTINATION
                  </h4>
                  <p className="text-xs text-[#77736D] mt-0.5">
                    {isCustomerSignedIn && customerAccount
                      ? `Autofilled from account ${customerAccount.accountNumber}.`
                      : 'Archival delivery via insured tracked courier.'}
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                    FULL NAME
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                      EMAIL ADDRESS
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                      PHONE NUMBER
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                    STREET ADDRESS
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                      CITY
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] tracking-[0.2em] uppercase text-[#77736D] mb-1">
                      POSTAL CODE
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.postalCode}
                      onChange={(e) => setFormData({ ...formData, postalCode: e.target.value })}
                      className="w-full bg-[#161614] border border-[#252422] px-3.5 py-2.5 text-xs text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none transition-colors"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div className="pt-4 border-t border-[#252422] space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-serif text-base tracking-wider uppercase text-[#F3F0E9]">
                    PAYMENT METHOD
                  </h4>
                  {isCustomerSignedIn && customerAccount && (
                    <span className="font-mono text-[10px] text-[#C9BDAA] tabular-nums">
                      Avail. Credit: R{availableCredit.toLocaleString()}
                    </span>
                  )}
                </div>

                <div className="space-y-2">
                  {/* Full Payment */}
                  <button
                    type="button"
                    onClick={() => setPaymentPlan('full')}
                    className={`w-full text-left p-3 border transition-colors cursor-pointer ${
                      paymentPlan === 'full'
                        ? 'bg-[#1A1A17] border-[#C9BDAA]'
                        : 'bg-[#161614] border-[#252422] hover:border-[#77736D]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-[#F3F0E9] font-medium uppercase tracking-wider">
                        Full Payment
                      </span>
                      <span className="font-mono tabular-nums text-[#C9BDAA]">
                        R{total.toLocaleString()} once-off
                      </span>
                    </div>
                  </button>

                  {/* Store Account Instalment Plans (Signed-in customers) */}
                  {isCustomerSignedIn && customerAccount ? (
                    CREDIT_PLANS.map((plan) => {
                      const breakdown = calculatePlanBreakdown(total, plan.id);
                      const isSelected = paymentPlan === plan.id;
                      const cannotAfford = total > availableCredit;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          disabled={cannotAfford}
                          onClick={() => setPaymentPlan(plan.id)}
                          className={`w-full text-left p-3 border transition-colors ${
                            cannotAfford
                              ? 'bg-[#121210] border-[#252422] opacity-50 cursor-not-allowed'
                              : isSelected
                              ? 'bg-[#1A1A17] border-[#C9BDAA] cursor-pointer'
                              : 'bg-[#161614] border-[#252422] hover:border-[#77736D] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs">
                            <span className="text-[#F3F0E9] font-medium">{plan.shortLabel}</span>
                            <span className="font-mono tabular-nums text-[#C9BDAA]">
                              R{breakdown.monthlyTotal.toLocaleString()} / mo
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-[#77736D] mt-1 tabular-nums">
                            {plan.monthlyServiceFee > 0 ? `R${plan.monthlyServiceFee}/mo fee` : 'No monthly fee'}
                            {breakdown.totalInterest > 0 ? ` · R${breakdown.totalInterest.toLocaleString()} est. interest` : ' · R0 interest'}
                            {` · Total repayable R${breakdown.totalRepayable.toLocaleString()}`}
                          </p>
                        </button>
                      );
                    })
                  ) : (
                    onOpenAccount && (
                      <button
                        type="button"
                        onClick={handleGoToAccount}
                        className="w-full text-left p-3 bg-[#141412] border border-dashed border-[#252422] hover:border-[#C9BDAA] transition-colors cursor-pointer"
                      >
                        <p className="text-xs text-[#C9BDAA] font-medium">
                          Open an ÉLANE Account for 3–12 month plans &amp; welcome vouchers
                        </p>
                        <p className="text-[11px] text-[#77736D] mt-0.5">
                          0% interest options, loyalty points, and faster saved checkout.
                        </p>
                      </button>
                    )
                  )}
                </div>

                {exceedsCredit && (
                  <p className="text-[11px] text-[#F87171] font-mono">
                    Order total exceeds your available store credit limit of R{availableCredit.toLocaleString()}. Choose Full Payment or make a payment in your account.
                  </p>
                )}
              </div>

              {/* Payment note */}
              <div className="pt-1">
                <div className="p-3 bg-[#161614] border border-[#252422] flex items-start gap-2.5 text-[11px] text-[#77736D]">
                  <ShieldCheck className="w-4 h-4 text-[#C9BDAA] shrink-0 mt-0.5" />
                  <span>
                    {isCreditPlan
                      ? 'Demo NCA-style credit disclosure. Selecting an instalment plan records the balance on your temporary session account without real lending or bureau reporting.'
                      : 'Simulated atelier payment gateway. Order will be recorded and confirmed without debiting your payment instrument.'}
                  </span>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting || items.length === 0 || exceedsCredit}
                className="w-full py-3.5 bg-[#F3F0E9] hover:bg-[#C9BDAA] disabled:opacity-50 text-[#0B0B0A] text-xs font-sans tracking-[0.25em] uppercase font-semibold transition-colors cursor-pointer"
              >
                {isSubmitting
                  ? 'TRANSMITTING ACQUISITION...'
                  : isCreditPlan && planBreakdown
                  ? `ORDER ON PLAN — R${planBreakdown.monthlyTotal.toLocaleString()} / MO`
                  : `COMPLETE ORDER — R${total.toLocaleString()}`}
              </button>
            </form>

            {/* Right: Order Summary & Voucher */}
            <div className="md:col-span-5 p-6 md:p-8 bg-[#0B0B0A] flex flex-col justify-between gap-6">
              <div>
                <h4 className="font-serif text-lg tracking-wider uppercase text-[#F3F0E9] mb-4">
                  PIECES SELECTED ({items.reduce((s, i) => s + i.quantity, 0)})
                </h4>

                <div className="max-h-64 overflow-y-auto space-y-4 pr-1">
                  {items.map((item) => (
                    <div
                      key={`${item.product.id}-${item.size}`}
                      className="flex gap-3 text-xs"
                    >
                      <img
                        src={item.product.primaryImage}
                        alt={item.product.name}
                        className="w-12 h-16 object-cover border border-[#252422] shrink-0"
                      />
                      <div className="flex-1">
                        <p className="font-serif uppercase text-[#F3F0E9]">
                          {item.product.name}
                        </p>
                        <p className="text-[#77736D] text-[11px]">
                          SIZE {item.size} × {item.quantity}
                        </p>
                        <p className="font-mono tabular-nums text-[#C9BDAA] mt-1">
                          R{(item.product.price * item.quantity).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-5">
                {/* Member Voucher */}
                <div className="pt-5 border-t border-[#252422] space-y-2">
                  <label className="flex items-center gap-1.5 text-[10px] font-mono tracking-[0.2em] uppercase text-[#77736D]">
                    <Tag className="w-3 h-3 text-[#C9BDAA]" />
                    <span>Member Voucher</span>
                  </label>
                  {activeVoucher ? (
                    <div className="flex items-center justify-between px-3 py-2 bg-[#161614] border border-[#C9BDAA]/50 text-xs">
                      <span className="font-mono text-[#C9BDAA]">
                        {activeVoucher.code} (-{activeVoucher.discountPercent}%)
                      </span>
                      <button
                        type="button"
                        onClick={handleRemoveVoucher}
                        className="text-[10px] font-mono uppercase text-[#77736D] hover:text-[#F3F0E9] cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                        placeholder={isCustomerSignedIn ? 'e.g. WELCOME10' : 'Log in to redeem'}
                        className="flex-1 min-w-0 bg-[#161614] border border-[#252422] px-3 py-2 text-xs font-mono uppercase text-[#F3F0E9] placeholder-[#77736D]/60 focus:border-[#C9BDAA] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyVoucher}
                        className="px-3.5 py-2 border border-[#252422] hover:border-[#C9BDAA] text-[10px] font-mono uppercase tracking-wider text-[#C9BDAA] hover:text-[#F3F0E9] cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    </div>
                  )}
                  {voucherError && (
                    <p className="text-[11px] text-[#F87171]">{voucherError}</p>
                  )}
                </div>

                {/* Totals */}
                <div className="pt-5 border-t border-[#252422] space-y-2 text-xs">
                  <div className="flex justify-between text-[#77736D]">
                    <span>SUBTOTAL</span>
                    <span className="font-mono tabular-nums text-[#F3F0E9]">
                      R{subtotal.toLocaleString()}
                    </span>
                  </div>
                  {discountAmount > 0 && activeVoucher && (
                    <div className="flex justify-between text-[#C9BDAA]">
                      <span>VOUCHER ({activeVoucher.code})</span>
                      <span className="font-mono tabular-nums">
                        -R{discountAmount.toLocaleString()}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#77736D]">
                    <span>DELIVERY (SOUTH AFRICA)</span>
                    <span className="font-mono tabular-nums text-[#F3F0E9]">
                      {shippingAmount === 0 ? 'COMPLIMENTARY' : `R${shippingAmount}`}
                    </span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#252422] text-[#F3F0E9] font-medium text-sm">
                    <span className="font-serif uppercase tracking-wider">TOTAL DUE</span>
                    <span className="font-mono tabular-nums text-[#F3F0E9]">
                      R{total.toLocaleString()}
                    </span>
                  </div>
                  {isCreditPlan && planBreakdown && (
                    <div className="flex justify-between text-[11px] font-mono text-[#C9BDAA] pt-1">
                      <span>{planBreakdown.months}× MONTHLY</span>
                      <span className="tabular-nums">
                        R{planBreakdown.monthlyTotal.toLocaleString()} / mo
                      </span>
                    </div>
                  )}
                  {isCustomerSignedIn && (
                    <p className="text-[11px] font-mono text-[#77736D] pt-1 tabular-nums">
                      Earn +{Math.floor(total / 10)} loyalty points on this order.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
