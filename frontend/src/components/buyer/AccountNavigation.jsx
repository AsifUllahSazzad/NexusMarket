import { useEffect, useState } from "react";

export const BUYER_NAV_ITEMS = [
  {
    id: "overview",
    route: "/buyer",
    label: "Overview",
    sublabel: "Account summary",
    icon: "dashboard"
  },
  {
    id: "profile",
    route: "/buyer/profile",
    label: "Personal Information",
    sublabel: "Name, email and phone",
    icon: "person"
  },
  {
    id: "orders",
    route: "/buyer/orders",
    label: "My Orders",
    sublabel: "Order history and tracking",
    icon: "package_2"
  },
  {
    id: "addresses",
    route: "/buyer/addresses",
    label: "My Addresses",
    sublabel: "Shipping addresses",
    icon: "location_on"
  },
  {
    id: "wishlist",
    route: "/buyer/wishlist",
    label: "My Wishlist",
    sublabel: "Saved products",
    icon: "favorite"
  },
  {
    id: "payments",
    route: "/buyer/payments",
    label: "Payment Methods",
    sublabel: "Payment preferences",
    icon: "credit_card"
  },
  {
    id: "notifications",
    route: "/buyer/notifications",
    label: "Notifications",
    sublabel: "Order and account alerts",
    icon: "notifications"
  },
  {
    id: "security",
    route: "/buyer/security",
    label: "Security",
    sublabel: "Password and account security",
    icon: "shield"
  },
  {
    id: "reviews",
    route: "/buyer/reviews",
    label: "Reviews",
    sublabel: "Manage product reviews",
    icon: "star"
  }
];

export const AccountNavigation = ({
  activeRoute,
  onNavigateRoute,
  counts = {}
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(
    activeRoute === "/buyer"
  );

  useEffect(() => {
    setIsMobileMenuOpen(activeRoute === "/buyer");
  }, [activeRoute]);

  const getItemCount = (id) => {
    if (id === "orders") return counts.orders;
    if (id === "wishlist") return counts.wishlist;
    if (id === "notifications" && counts.unreadNotifications > 0) {
      return counts.unreadNotifications;
    }
    return undefined;
  };

  const isRouteActive = (itemRoute) =>
    itemRoute === "/buyer"
      ? activeRoute === "/buyer"
      : activeRoute === itemRoute || activeRoute.startsWith(`${itemRoute}/`);

  const activeItem =
    BUYER_NAV_ITEMS.find((item) => isRouteActive(item.route)) || BUYER_NAV_ITEMS[0];
  const activeCount = getItemCount(activeItem.id);

  const handleMobileSelect = (route) => {
    onNavigateRoute(route);
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="space-y-2.5">
      {/* Header Row */}
      <div className="px-1 lg:px-2 flex items-center justify-between gap-2">
        <p className="text-[11px] font-semibold text-on-surface-variant">
          Account Navigation
        </p>
        <button
          type="button"
          onClick={() => setIsMobileMenuOpen((prev) => !prev)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-account-nav-list"
          className="lg:hidden inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:text-primary-container transition-colors py-1 px-1.5 rounded-lg cursor-pointer"
        >
          <span>{isMobileMenuOpen ? "Hide menu" : "All sections"}</span>
          <span
            className={`material-symbols-outlined text-sm transition-transform duration-200 ${
              isMobileMenuOpen ? "rotate-180" : ""
            }`}
          >
            expand_more
          </span>
        </button>
      </div>

      {/* Mobile Native Vertical Navigation (< lg) — Zero horizontal scroll */}
      <div className="lg:hidden space-y-2">
        {!isMobileMenuOpen && (
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            aria-expanded={false}
            aria-controls="mobile-account-nav-list"
            className="w-full min-h-[52px] px-3 py-2.5 rounded-xl bg-surface-container-low/80 hover:bg-surface-container-low border border-outline-variant/50 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <span className="flex items-center gap-3 min-w-0 flex-1">
              <span className="w-9 h-9 rounded-lg bg-primary text-on-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-[18px]">
                  {activeItem.icon}
                </span>
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-xs font-bold text-on-surface truncate">
                  {activeItem.label}
                </span>
                <span className="block text-[11px] text-on-surface-variant truncate mt-0.5">
                  {activeItem.sublabel}
                </span>
              </span>
            </span>

            <span className="flex items-center gap-2 shrink-0">
              {activeCount !== undefined && (
                <span className="font-mono text-xs font-bold tabular-nums text-primary">
                  {activeCount}
                </span>
              )}
              <span className="material-symbols-outlined text-lg text-on-surface-variant">
                expand_more
              </span>
            </span>
          </button>
        )}

        {isMobileMenuOpen && (
          <nav
            id="mobile-account-nav-list"
            aria-label="Mobile Buyer Account Navigation"
            className="rounded-xl border border-outline-variant/50 bg-surface-container-low/40 divide-y divide-outline-variant/40 overflow-hidden"
          >
            {BUYER_NAV_ITEMS.map((item) => {
              const isActive = isRouteActive(item.route);
              const countValue = getItemCount(item.id);

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleMobileSelect(item.route)}
                  aria-current={isActive ? "page" : undefined}
                  className={`w-full min-h-[50px] px-3 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-surface-container-low active:bg-surface-container-low/80 text-on-surface"
                  }`}
                >
                  <span className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                        isActive
                          ? "bg-primary text-on-primary"
                          : "bg-surface-container-lowest border border-outline-variant/50 text-on-surface-variant"
                      }`}
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        {item.icon}
                      </span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-xs leading-snug truncate ${
                          isActive
                            ? "font-bold text-primary"
                            : "font-semibold text-on-surface"
                        }`}
                      >
                        {item.label}
                      </span>
                      <span className="block text-[11px] text-on-surface-variant truncate">
                        {item.sublabel}
                      </span>
                    </span>
                  </span>

                  <span className="flex items-center gap-1.5 shrink-0">
                    {countValue !== undefined && (
                      <span
                        className={`font-mono text-xs tabular-nums ${
                          isActive
                            ? "text-primary font-bold"
                            : "text-on-surface-variant font-semibold"
                        }`}
                      >
                        {countValue}
                      </span>
                    )}
                    <span
                      className={`material-symbols-outlined text-base ${
                        isActive ? "text-primary" : "text-outline"
                      }`}
                    >
                      chevron_right
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        )}
      </div>

      {/* Desktop Sidebar Navigation (lg+) */}
      <nav
        aria-label="Buyer Account Navigation"
        className="hidden lg:flex lg:flex-col gap-1"
      >
        {BUYER_NAV_ITEMS.map((item) => {
          const isActive = isRouteActive(item.route);
          const countValue = getItemCount(item.id);

          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigateRoute(item.route)}
              aria-current={isActive ? "page" : undefined}
              className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl text-left transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="flex items-start gap-2.5 min-w-0">
                <span className="material-symbols-outlined text-base mt-0.5 shrink-0">
                  {item.icon}
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-xs leading-tight ${
                      isActive ? "font-bold text-primary" : "font-semibold text-on-surface"
                    }`}
                  >
                    {item.label}
                  </span>
                  <span className="block text-[11px] text-on-surface-variant mt-0.5 truncate">
                    {item.sublabel}
                  </span>
                </span>
              </span>

              {countValue !== undefined && (
                <span
                  className={`font-mono text-[11px] tabular-nums shrink-0 ${
                    isActive ? "text-primary font-bold" : "text-outline"
                  }`}
                >
                  {countValue}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
};
