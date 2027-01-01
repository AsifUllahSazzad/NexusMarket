export const getOrderStatusMeta = (status) => {
  switch (status) {
    case "Delivered":
      return {
        icon: "check_circle",
        text: "Delivered",
        tone: "text-emerald-600 dark:text-emerald-400",
      };
    case "Shipped":
      return {
        icon: "local_shipping",
        text: "In Transit",
        tone: "text-primary",
      };
    case "Pending":
    case "Processing":
      return {
        icon: "schedule",
        text: status,
        tone: "text-amber-600 dark:text-amber-400",
      };
    case "Cancelled":
      return {
        icon: "cancel",
        text: "Cancelled",
        tone: "text-error",
      };
    default:
      return {
        icon: "info",
        text: status || "Unknown",
        tone: "text-on-surface-variant",
      };
  }
};

export const RecentOrders = ({
  orders = [],
  formatPrice,
  onSelectOrder,
  onViewAllOrders,
}) => {
  const recent = orders.slice(0, 5);

  return (
    <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
      <div className="pb-3.5 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-on-surface">Recent Orders</h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Latest shipments and order activity across NexusMarket stores
          </p>
        </div>

        <button
          type="button"
          onClick={onViewAllOrders}
          className="text-xs font-semibold text-primary hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>View All Orders</span>
          <span className="material-symbols-outlined text-sm">
            arrow_forward
          </span>
        </button>
      </div>

      {recent.length === 0 ? (
        <div className="py-10 text-center space-y-2">
          <p className="text-sm font-semibold text-on-surface">
            No orders placed yet
          </p>
          <p className="text-xs text-on-surface-variant">
            Your recent marketplace purchases and tracking links will appear
            here.
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Order Cards */}
          <div className="md:hidden divide-y divide-outline-variant/40 text-xs">
            {recent.map((order) => {
              const statusMeta = getOrderStatusMeta(order.status);
              const leadItem = order.items?.[0];
              const extraCount = (order.items?.length || 1) - 1;

              return (
                <article
                  key={order.id}
                  className="py-3.5 first:pt-0 last:pb-0 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-on-surface">
                      #{order.id}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${statusMeta.tone}`}
                    >
                      <span className="material-symbols-outlined text-[15px] shrink-0">
                        {statusMeta.icon}
                      </span>
                      <span>{statusMeta.text}</span>
                    </span>
                  </div>

                  <div className="min-w-0">
                    <p className="font-semibold text-on-surface truncate">
                      {leadItem?.title || "Marketplace Order"}
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                      {leadItem?.vendorName || "Verified Store"}
                      {extraCount > 0 ? ` · +${extraCount} more` : ""} ·{" "}
                      {order.date}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="font-mono font-bold tabular-nums text-sm text-on-surface">
                      {formatPrice(order.totalBDT)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectOrder(order.id)}
                      className="px-3.5 py-2 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {order.status === "Shipped" || order.status === "Pending"
                        ? "Track Order"
                        : "View Details"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-outline-variant/50 text-[11px] text-on-surface-variant">
                  <th className="py-2.5 pr-4 font-semibold">Order ID</th>
                  <th className="py-2.5 pr-4 font-semibold">Products</th>
                  <th className="py-2.5 pr-4 font-semibold">Order Date</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 pr-4 font-semibold text-right">
                    Total
                  </th>
                  <th className="py-2.5 pl-2 font-semibold text-right">
                    Action
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/40">
                {recent.map((order) => {
                  const statusMeta = getOrderStatusMeta(order.status);
                  const leadItem = order.items?.[0];
                  const extraCount = (order.items?.length || 1) - 1;

                  return (
                    <tr
                      key={order.id}
                      className="hover:bg-surface-container-low/50 transition-colors"
                    >
                      <td className="py-3.5 pr-4 font-mono font-semibold text-on-surface whitespace-nowrap">
                        #{order.id}
                      </td>
                      <td className="py-3.5 pr-4 min-w-[200px] max-w-[280px]">
                        <div className="font-medium text-on-surface truncate">
                          {leadItem?.title || "Marketplace Order"}
                        </div>
                        <div className="text-[11px] text-on-surface-variant mt-0.5">
                          {leadItem?.vendorName || "Verified Store"}
                          {extraCount > 0 ? ` · +${extraCount} more` : ""}
                        </div>
                      </td>
                      <td className="py-3.5 pr-4 text-on-surface-variant whitespace-nowrap font-mono tabular-nums">
                        {order.date}
                      </td>
                      <td className="py-3.5 pr-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 font-semibold ${statusMeta.tone}`}
                        >
                          <span className="material-symbols-outlined text-[15px] shrink-0">
                            {statusMeta.icon}
                          </span>
                          <span>{statusMeta.text}</span>
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 text-right font-mono font-semibold tabular-nums text-on-surface whitespace-nowrap">
                        {formatPrice(order.totalBDT)}
                      </td>
                      <td className="py-3.5 pl-2 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onSelectOrder(order.id)}
                          className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {order.status === "Shipped" ||
                          order.status === "Pending"
                            ? "Track Order"
                            : "View Details"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
};
