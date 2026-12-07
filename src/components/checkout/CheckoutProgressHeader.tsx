import React, { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  FaBagShopping,
  FaCheck,
  FaChevronDown,
  FaChevronUp,
  FaCreditCard,
  FaTruck,
  FaUser,
} from 'react-icons/fa6';
import { computeCartTotals } from '../../redux/reducers/cart.reducer';
import { RootState } from '../../redux/store';
import { formatStorePrice } from '../../data/storefront';

export type CheckoutStepKey = 'basket' | 'details' | 'delivery' | 'payment' | 'confirmation';

interface CheckoutProgressHeaderProps {
  currentStep: CheckoutStepKey;
  maxWidthClass?: string;
}

const STEPS: {
  key: CheckoutStepKey;
  label: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { key: 'basket', label: 'Basket', path: '/cart', icon: FaBagShopping },
  { key: 'details', label: 'Your details', path: '/checkout-auth', icon: FaUser },
  { key: 'delivery', label: 'Delivery', path: '/shipping', icon: FaTruck },
  { key: 'payment', label: 'Payment', path: '/checkout', icon: FaCreditCard },
  { key: 'confirmation', label: 'Confirmation', path: '/my-orders', icon: FaCheck },
];

const CheckoutProgressHeader: React.FC<CheckoutProgressHeaderProps> = ({
  currentStep,
  maxWidthClass = 'max-w-2xl',
}) => {
  const navigate = useNavigate();
  const { cartItems, discount } = useSelector((state: RootState) => state.cart);
  const [summaryOpen, setSummaryOpen] = useState(false);

  const totals = useMemo(() => computeCartTotals(cartItems, discount), [cartItems, discount]);
  const itemCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + (Number(item.quantity) || 1), 0),
    [cartItems]
  );

  const currentIndex = STEPS.findIndex((s) => s.key === currentStep);
  const showSummary = currentStep !== 'confirmation' && cartItems.length > 0;

  return (
    <div className={`w-full ${maxWidthClass} mx-auto mb-5 space-y-4`}>
      {/* Collapsible Order Summary */}
      {showSummary && (
        <div className="bg-white rounded-xl border border-neutral-200 shadow-2xs overflow-hidden">
          <button
            type="button"
            onClick={() => setSummaryOpen((prev) => !prev)}
            aria-expanded={summaryOpen}
            className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-neutral-50/70 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-[#111111]">Order summary</span>
              <span className="text-xs text-neutral-500">
                ({itemCount} {itemCount === 1 ? 'item' : 'items'})
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[#111111]">
                {formatStorePrice(totals.total, 'GBP')}
              </span>
              {summaryOpen ? (
                <FaChevronUp className="text-xs text-neutral-500" />
              ) : (
                <FaChevronDown className="text-xs text-neutral-500" />
              )}
            </div>
          </button>

          {summaryOpen && (
            <div className="border-t border-neutral-200 px-4 py-3.5 bg-[#FAFAFA] space-y-3">
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.productId} className="flex items-center gap-3 text-xs">
                    <img
                      src={item.photo || '/images/skin-of-korea-logo.png'}
                      alt={item.name}
                      className="h-10 w-10 rounded-lg object-contain bg-white border border-neutral-200 p-0.5 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-neutral-900 truncate">{item.name}</p>
                      <p className="text-neutral-500">Qty: {item.quantity}</p>
                    </div>
                    <span className="font-semibold text-neutral-900 shrink-0">
                      {formatStorePrice(item.price * item.quantity, 'GBP')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t border-neutral-200 pt-2.5 space-y-1 text-xs">
                <div className="flex justify-between text-neutral-600">
                  <span>Subtotal</span>
                  <span>{formatStorePrice(totals.subTotal, 'GBP')}</span>
                </div>
                {totals.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-semibold">
                    <span>Discount</span>
                    <span>-{formatStorePrice(totals.discount, 'GBP')}</span>
                  </div>
                )}
                <div className="flex justify-between text-neutral-600">
                  <span>Delivery</span>
                  <span>
                    {totals.shippingCharges === 0
                      ? 'Free'
                      : formatStorePrice(totals.shippingCharges, 'GBP')}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-neutral-950 pt-1 border-t border-neutral-200">
                  <span>Total</span>
                  <span>{formatStorePrice(totals.total, 'GBP')}</span>
                </div>
              </div>

              <div className="pt-1 text-right">
                <Link
                  to="/cart"
                  className="text-[11px] font-semibold text-neutral-700 underline hover:text-black"
                >
                  Edit basket
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Interactive Checkout Stepper */}
      <nav aria-label="Checkout progress" className="px-1">
        <div className="relative flex items-start justify-between">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = index < currentIndex;
            const isCurrent = index === currentIndex;
            const canNavigateBack = isCompleted && currentStep !== 'confirmation';

            return (
              <div
                key={step.key}
                className="relative flex-1 flex flex-col items-center text-center"
              >
                {/* Connector line to next step */}
                {index < STEPS.length - 1 && (
                  <div
                    aria-hidden="true"
                    className={`absolute top-4 left-1/2 w-full h-[2px] ${
                      index < currentIndex ? 'bg-[#111111]' : 'bg-neutral-300'
                    }`}
                  />
                )}

                {canNavigateBack ? (
                  <button
                    type="button"
                    onClick={() => navigate(step.path)}
                    title={`Go back to ${step.label}`}
                    className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none"
                  >
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#111111] text-white shadow-xs transition-transform group-hover:scale-105">
                      <Icon className="text-xs" />
                    </span>
                    <span className="mt-1.5 text-[10px] sm:text-xs font-semibold text-[#111111] group-hover:underline leading-tight">
                      {step.label}
                    </span>
                  </button>
                ) : (
                  <div className="relative z-10 flex flex-col items-center">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-colors ${
                        isCurrent
                          ? 'border-[#111111] bg-[#111111] text-white shadow-xs'
                          : isCompleted
                          ? 'border-[#111111] bg-[#111111] text-white'
                          : 'border-neutral-300 bg-white text-neutral-400'
                      }`}
                    >
                      <Icon className="text-xs" />
                    </span>
                    <span
                      className={`mt-1.5 text-[10px] sm:text-xs leading-tight ${
                        isCurrent || isCompleted
                          ? 'font-semibold text-[#111111]'
                          : 'font-medium text-neutral-500'
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

export default CheckoutProgressHeader;
