export const BuyerStats = ({
  totalOrders = 0,
  pendingOrders = 0,
  deliveredOrders = 0,
  wishlistCount = 0,
  onNavigateRoute,
}) => {
  const stats = [
    {
      label: "Total Orders",
      value: totalOrders,
      note: "Lifetime purchases",
      route: "/buyer/orders",
      tone: "text-on-surface",
    },
    {
      label: "Pending Orders",
      value: pendingOrders,
      note: "In transit & processing",
      route: "/buyer/orders",
      tone:
        pendingOrders > 0
          ? "text-amber-600 dark:text-amber-400"
          : "text-on-surface",
    },
    {
      label: "Delivered Orders",
      value: deliveredOrders,
      note: "Completed doorstep deliveries",
      route: "/buyer/orders",
      tone: "text-emerald-600 dark:text-emerald-400",
    },
    {
      label: "Wishlist Items",
      value: wishlistCount,
      note: "Saved products",
      route: "/buyer/wishlist",
      tone: "text-primary",
    },
  ];

  return (
    <section
      aria-label="Buyer order and wishlist summary"
      className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4"
    >
      {stats.map((stat) => (
        <button
          key={stat.label}
          type="button"
          onClick={() => onNavigateRoute(stat.route)}
          className="text-left bg-surface-container-lowest border border-outline-variant/60 hover:border-primary/50 rounded-2xl p-3.5 sm:p-5 transition-colors cursor-pointer"
        >
          <span className="text-xs font-medium text-on-surface-variant block">
            {stat.label}
          </span>
          <p
            className={`mt-1.5 sm:mt-2 text-xl sm:text-2xl font-extrabold font-mono tabular-nums ${stat.tone}`}
          >
            {stat.value}
          </p>
          <span className="mt-1 text-[11px] text-on-surface-variant block leading-snug">
            {stat.note}
          </span>
        </button>
      ))}
    </section>
  );
};
