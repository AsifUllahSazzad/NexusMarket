const BuyerHeader = ({
  breadcrumb = "Overview",
  title = "Buyer Dashboard",
  subtitle = "",
  cartCount = 0,
  onNavigateApp,
  onNavigateRoute,
  showBackToOrders = false,
}) => {
  return (
    <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5 text-xs text-on-surface-variant mb-1">
          <button
            type="button"
            onClick={() => onNavigateRoute("/buyer")}
            className="hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
          >
            NexusMarket Buyer
          </button>
          <span aria-hidden="true">/</span>
          <span className="text-on-surface font-medium truncate">
            {breadcrumb}
          </span>
        </div>
        <h1 className="font-headline-lg text-2xl font-bold text-on-surface tracking-tight text-balance">
          {title}
        </h1>
        {subtitle && (
          <p className="text-xs text-on-surface-variant mt-0.5">{subtitle}</p>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2.5 shrink-0">
        {showBackToOrders && (
          <button
            type="button"
            onClick={() => onNavigateRoute("/buyer/orders")}
            className="px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:border-primary text-xs font-medium text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">
              arrow_back
            </span>
            <span>All Orders</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => onNavigateApp("catalog")}
          className="px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:border-primary text-xs font-medium text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">storefront</span>
          <span>Browse Store</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigateApp("cart")}
          className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">
            shopping_bag
          </span>
          <span className="tabular-nums">View Bag ({cartCount})</span>
        </button>
      </div>
    </header>
  );
};

export default BuyerHeader;
