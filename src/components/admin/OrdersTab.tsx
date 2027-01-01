import React from 'react';
import { Trash2 } from 'lucide-react';
import {
  CartItem,
  CustomerAccount,
  SessionOrder,
  SessionOrderStatus
} from '../../types';
import { getLoyaltyTier, getPaymentPlanLabel } from '../../utils/creditAccount';
import { AccountAvatar } from '../AccountAvatar';

const STATUSES: SessionOrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered'];

interface OrdersTabProps {
  orders: SessionOrder[];
  cartItems: CartItem[];
  customerAccount?: CustomerAccount | null;
  onUpdateOrderStatus: (orderNumber: string, status: SessionOrderStatus) => void;
  onClearBag: () => void;
}

export const OrdersTab: React.FC<OrdersTabProps> = ({
  orders,
  cartItems,
  customerAccount = null,
  onUpdateOrderStatus,
  onClearBag
}) => {
  const bagSubtotal = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const accountTier = customerAccount
    ? getLoyaltyTier(customerAccount.lifetimeSpend).tier
    : null;
  const availableCredit = customerAccount
    ? Math.max(0, customerAccount.creditLimit - customerAccount.currentBalance)
    : 0;

  return (
    <div className="space-y-8">
      {/* Session Customer Account Snapshot */}
      <div className="bg-[#121210] border border-[#252422]">
        <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
              Customer Account Snapshot
            </h2>
            <p className="text-xs text-[#77736D] mt-0.5">
              Live overview of the store credit account opened in this session.
            </p>
          </div>
          {customerAccount && (
            <span className="font-mono text-[11px] text-[#C9BDAA]">
              {customerAccount.accountNumber}
            </span>
          )}
        </div>

        {!customerAccount ? (
          <div className="p-8 text-center text-xs text-[#77736D]">
            No customer account opened yet this session. Visit <span className="font-mono text-[#C9BDAA]">/account</span> to test registration, instalment plans, vouchers, and repayments.
          </div>
        ) : (
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-[#252422]">
            <div className="p-4 sm:p-5 space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#77736D]">
                Account Holder
              </p>
              <div className="flex items-center gap-2.5 pt-0.5">
                <AccountAvatar
                  name={customerAccount.fullName}
                  avatarUrl={customerAccount.avatarUrl}
                  isSignedIn
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="text-sm text-[#F3F0E9] truncate">{customerAccount.fullName}</p>
                  <p className="text-[11px] font-mono text-[#C9BDAA]">{accountTier}</p>
                </div>
              </div>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#77736D]">
                Balance / Limit
              </p>
              <p className="text-sm font-mono tabular-nums text-[#F3F0E9]">
                R{customerAccount.currentBalance.toLocaleString()}
              </p>
              <p className="text-[11px] font-mono tabular-nums text-[#77736D]">
                of R{customerAccount.creditLimit.toLocaleString()} limit
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#77736D]">
                Available Credit
              </p>
              <p className="text-sm font-mono tabular-nums text-[#C9BDAA]">
                R{availableCredit.toLocaleString()}
              </p>
              <p className="text-[11px] font-mono text-[#77736D]">
                {customerAccount.instalmentPlans.filter((p) => p.remainingBalance > 0).length} active plans
              </p>
            </div>
            <div className="p-4 sm:p-5 space-y-1">
              <p className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#77736D]">
                Loyalty &amp; Standing
              </p>
              <p className="text-sm font-mono tabular-nums text-[#F3F0E9]">
                {customerAccount.loyaltyPoints} pts
              </p>
              <p className="text-[11px] font-mono tabular-nums text-[#77736D]">
                {customerAccount.onTimePayments} on-time payments
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Session Orders */}
      <div className="bg-[#121210] border border-[#252422]">
        <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
              Session Orders
            </h2>
            <p className="text-xs text-[#77736D] mt-0.5">
              Orders placed through storefront checkout during this session appear here.
            </p>
          </div>
          <span className="font-mono text-xs text-[#C9BDAA] tabular-nums">
            {orders.length} {orders.length === 1 ? 'order' : 'orders'}
          </span>
        </div>

        {orders.length === 0 ? (
          <div className="p-10 text-center space-y-2">
            <p className="font-serif text-xl uppercase text-[#F3F0E9]">No orders placed yet</p>
            <p className="text-xs text-[#77736D] max-w-md mx-auto">
              Add an item to the bag from the shop and complete checkout to test order capture here. Nothing is saved after refresh.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#252422] text-[10px] font-mono uppercase tracking-[0.15em] text-[#77736D]">
                  <th className="py-3 px-4 font-normal">Order</th>
                  <th className="py-3 px-3 font-normal">Client</th>
                  <th className="py-3 px-3 font-normal">Items</th>
                  <th className="py-3 px-3 font-normal">Payment</th>
                  <th className="py-3 px-3 font-normal text-right">Total</th>
                  <th className="py-3 px-4 font-normal text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#252422] text-xs">
                {orders.map((order) => (
                  <tr key={order.orderNumber} className="hover:bg-[#161614]">
                    <td className="py-3 px-4">
                      <p className="font-mono text-[#F3F0E9]">{order.orderNumber}</p>
                      <p className="text-[10px] text-[#77736D]">{order.date}</p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="text-[#F3F0E9]">{order.customerName}</p>
                      <p className="text-[10px] font-mono text-[#77736D]">{order.city}</p>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-[#C9BDAA]">
                      {order.items
                        .map((i) => `${i.product.code} (${i.size}×${i.quantity})`)
                        .join(' · ')}
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-mono text-[11px] text-[#F3F0E9]">
                        {getPaymentPlanLabel(order.paymentPlan)}
                      </p>
                      {order.voucherCode && (
                        <p className="text-[10px] font-mono text-[#C9BDAA]">
                          Voucher: {order.voucherCode}
                        </p>
                      )}
                    </td>
                    <td className="py-3 px-3 font-mono text-[#F3F0E9] text-right tabular-nums whitespace-nowrap">
                      R{order.total.toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          onUpdateOrderStatus(
                            order.orderNumber,
                            e.target.value as SessionOrderStatus
                          )
                        }
                        className="bg-[#0B0B0A] border border-[#252422] px-2.5 py-1 text-[11px] font-mono text-[#F3F0E9] focus:border-[#C9BDAA] focus:outline-none cursor-pointer"
                      >
                        {STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Live Shopping Bag Inspector */}
      <div className="bg-[#121210] border border-[#252422]">
        <div className="px-5 py-4 border-b border-[#252422] flex items-center justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl uppercase tracking-wide text-[#F3F0E9]">
              Active Shopping Bag
            </h2>
            <p className="text-xs text-[#77736D] mt-0.5">
              Items currently held in the storefront bag.
            </p>
          </div>
          {cartItems.length > 0 && (
            <button
              onClick={onClearBag}
              className="px-3 py-1.5 border border-[#252422] hover:border-[#EF4444] text-[10px] font-mono uppercase text-[#77736D] hover:text-[#EF4444] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Empty Bag</span>
            </button>
          )}
        </div>

        {cartItems.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#77736D]">
            The shopping bag is empty.
          </div>
        ) : (
          <div className="divide-y divide-[#252422]">
            {cartItems.map((item) => (
              <div
                key={`${item.product.id}-${item.size}`}
                className="px-5 py-3 flex items-center justify-between gap-4 text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={item.product.primaryImage}
                    alt={item.product.name}
                    className="w-9 h-11 object-cover border border-[#252422] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[#F3F0E9] truncate">{item.product.name}</p>
                    <p className="text-[10px] font-mono text-[#77736D]">
                      Size {item.size} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-mono text-[#F3F0E9] tabular-nums shrink-0">
                  R{(item.product.price * item.quantity).toLocaleString()}
                </span>
              </div>
            ))}
            <div className="px-5 py-3.5 flex items-center justify-between text-xs bg-[#0E0E0D]">
              <span className="font-mono uppercase text-[#77736D]">Bag Subtotal</span>
              <span className="font-mono text-[#F3F0E9] font-semibold tabular-nums">
                R{bagSubtotal.toLocaleString()}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
