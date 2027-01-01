import { getOrderStatusMeta } from "../../components/buyer/RecentOrders";

const BuyerOrderDetails = ({
  order,
  formatPrice,
  onBackToOrders,
  onReorderItems,
  onOpenLiveTracker,
  onNavigateReviews
}) => {
  if (!order) {
    return (
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-8 text-center space-y-3">
        <p className="text-base font-bold text-on-surface">Order not found</p>
        <p className="text-xs text-on-surface-variant">
          The requested order ID could not be located in your buyer order history.
        </p>
        <button
          type="button"
          onClick={onBackToOrders}
          className="px-4 py-2 rounded-xl bg-primary text-on-primary text-xs font-semibold cursor-pointer"
        >
          Back to My Orders
        </button>
      </section>
    );
  }

  const statusMeta = getOrderStatusMeta(order.status);
  const itemsSubtotal = (order.items || []).reduce(
    (sum, item) => sum + item.priceBDT * item.quantity,
    0
  );

  return (
    <div className="flex flex-col gap-6 text-xs">
      {/* Order Summary Top Card */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/40">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <h2 className="text-lg font-bold text-on-surface font-mono">
                Order #{order.id}
              </h2>
              <span aria-hidden="true" className="text-outline">·</span>
              <span className={`inline-flex items-center gap-1 font-semibold ${statusMeta.tone}`}>
                <span className="material-symbols-outlined text-sm">{statusMeta.icon}</span>
                <span>{statusMeta.text}</span>
              </span>
            </div>
            <p className="text-xs text-on-surface-variant mt-1">
              Placed on {order.date} · {order.carrier} · Tracking:{" "}
              <span className="font-mono text-on-surface">{order.trackingNumber}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(order.status === "Shipped" || order.status === "Pending") && (
              <button
                type="button"
                onClick={onOpenLiveTracker}
                className="px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:border-primary text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm">local_shipping</span>
                <span>Live Map Tracker</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onReorderItems(order)}
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">add_shopping_cart</span>
              <span>Buy Again</span>
            </button>
          </div>
        </div>

        {/* Fulfillment Progress Timeline */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {(order.timeline || []).map((step, idx) => (
            <div
              key={`${step.label}-${idx}`}
              className={`p-3.5 rounded-xl border ${
                step.current
                  ? "bg-primary/5 border-primary/50"
                  : step.completed
                  ? "bg-surface-container-low/60 border-outline-variant/50"
                  : "bg-surface-container-low/30 border-outline-variant/30 opacity-75"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`material-symbols-outlined text-base ${
                    step.completed ? "text-primary" : "text-outline"
                  }`}
                >
                  {step.completed ? "check_circle" : "radio_button_unchecked"}
                </span>
                <span className="font-semibold text-on-surface">{step.label}</span>
              </div>
              <p className="text-[11px] text-on-surface-variant mt-1.5 font-mono tabular-nums">
                {step.time}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Items & Breakdown Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section className="xl:col-span-8 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="pb-3 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-on-surface">
              Order Items ({order.items?.length || 0})
            </h3>
            {order.status === "Delivered" && (
              <button
                type="button"
                onClick={onNavigateReviews}
                className="text-xs font-semibold text-primary hover:underline whitespace-nowrap cursor-pointer"
              >
                Write Product Review
              </button>
            )}
          </div>

          <div className="divide-y divide-outline-variant/40">
            {(order.items || []).map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-xl object-cover border border-outline-variant/40 bg-surface-container-low shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-surface-container-low border border-outline-variant/40 flex items-center justify-center shrink-0 text-outline">
                      <span className="material-symbols-outlined text-lg">inventory_2</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-on-surface truncate">{item.title}</p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Sold by {item.vendorName} · Variant: {item.variant}
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 font-mono tabular-nums">
                      Qty {item.quantity} × {formatPrice(item.priceBDT)}
                    </p>
                  </div>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-sm font-bold text-on-surface font-mono tabular-nums">
                    {formatPrice(item.priceBDT * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <aside className="xl:col-span-4 flex flex-col gap-5 sm:gap-6">
          <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-3">
            <h3 className="text-sm font-bold text-on-surface pb-3 border-b border-outline-variant/40">
              Payment Summary
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-on-surface-variant">
                <span>Items Subtotal</span>
                <span className="font-mono tabular-nums text-on-surface">
                  {formatPrice(itemsSubtotal)}
                </span>
              </div>
              <div className="flex justify-between text-on-surface-variant">
                <span>Shipping Fee</span>
                <span className="font-mono tabular-nums text-on-surface">
                  {order.shippingBDT > 0 ? formatPrice(order.shippingBDT) : "Free"}
                </span>
              </div>
              {order.discountBDT > 0 && (
                <div className="flex justify-between text-secondary font-medium">
                  <span>Promo Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatPrice(order.discountBDT)}
                  </span>
                </div>
              )}
              <div className="pt-2.5 border-t border-outline-variant/40 flex justify-between font-bold text-on-surface text-sm">
                <span>Total Paid</span>
                <span className="font-mono tabular-nums text-primary">
                  {formatPrice(order.totalBDT)}
                </span>
              </div>
            </div>
            <p className="text-[11px] text-on-surface-variant pt-1">
              Method: {order.paymentMethod}
            </p>
          </section>

          <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-2">
            <h3 className="text-sm font-bold text-on-surface pb-2 border-b border-outline-variant/40">
              Delivery Destination
            </h3>
            <p className="text-xs text-on-surface-variant leading-relaxed pt-1">
              {order.shippingAddress}
            </p>
            <p className="text-[11px] font-medium text-on-surface pt-1">
              {order.estimatedDelivery}
            </p>
          </section>
        </aside>
      </div>
    </div>
  );
};
export default BuyerOrderDetails