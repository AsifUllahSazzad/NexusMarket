import { useState, useEffect } from "react";
import { AccountNavigation } from "../../components/buyer/AccountNavigation";

const BuyerSidebar = ({
  profile,
  totalOrders = 0,
  wishlistCount = 0,
  unreadNotifications = 0,
  activeRoute,
  onNavigateRoute,
  onLogout,
}) => {
  const [imgBroken, setImgBroken] = useState(false);

  useEffect(() => {
    setImgBroken(false);
  }, [profile?.avatarUrl]);

  const firstName =
    (profile?.fullName || "Buyer").trim().split(/\s+/)[0] || "Buyer";
  const initials =
    (profile?.fullName || "Buyer")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "B";
  const hasAvatar = Boolean(profile?.avatarUrl && !imgBroken);

  return (
    <aside className="w-full lg:w-72 shrink-0 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3.5 lg:gap-5">
      {/* Buyer Brand & Identity Header */}
      <div className="pb-3 lg:pb-4 border-b border-outline-variant/40 space-y-3 lg:space-y-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold tracking-tight text-primary">
            NexusMarket
          </span>
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-on-surface-variant">
              {profile?.tier || "Buyer Account"}
            </span>
            <button
              type="button"
              onClick={onLogout}
              aria-label="Logout"
              className="lg:hidden min-h-[36px] px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-semibold text-error hover:bg-error/5 transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">logout</span>
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 lg:w-11 lg:h-11 rounded-xl overflow-hidden bg-primary text-on-primary flex items-center justify-center font-bold text-sm shrink-0 border border-outline-variant/40">
              {hasAvatar ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile?.fullName || "Buyer avatar"}
                  onError={() => setImgBroken(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials
              )}
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-bold text-on-surface truncate">
                Welcome back, {firstName}
              </h2>
              <p className="text-xs text-on-surface-variant truncate">
                {profile?.email || "buyer@example.com"}
              </p>
            </div>
          </div>

          <div className="lg:hidden flex items-center gap-3 shrink-0 text-right">
            <button
              type="button"
              onClick={() => onNavigateRoute("/buyer/orders")}
              className="min-h-[40px] px-1 flex flex-col justify-center cursor-pointer"
            >
              <span className="block text-sm font-extrabold font-mono tabular-nums text-on-surface leading-none">
                {totalOrders}
              </span>
              <span className="text-[10px] text-on-surface-variant mt-0.5">
                Orders
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateRoute("/buyer/wishlist")}
              className="min-h-[40px] pl-3 pr-1 border-l border-outline-variant/40 flex flex-col justify-center cursor-pointer"
            >
              <span className="block text-sm font-extrabold font-mono tabular-nums text-on-surface leading-none">
                {wishlistCount}
              </span>
              <span className="text-[10px] text-on-surface-variant mt-0.5">
                Saved
              </span>
            </button>
          </div>
        </div>

        {/* Summary Counters: Total Orders & Wishlist Items (Desktop sidebar) */}
        <div className="hidden lg:grid grid-cols-2 gap-3 pt-3 border-t border-outline-variant/40">
          <button
            type="button"
            onClick={() => onNavigateRoute("/buyer/orders")}
            className="text-left hover:text-primary transition-colors cursor-pointer"
          >
            <p className="text-lg font-extrabold text-on-surface font-mono tabular-nums leading-tight">
              {totalOrders}
            </p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              Total Orders
            </p>
          </button>

          <button
            type="button"
            onClick={() => onNavigateRoute("/buyer/wishlist")}
            className="text-left pl-3 border-l border-outline-variant/40 hover:text-primary transition-colors cursor-pointer"
          >
            <p className="text-lg font-extrabold text-on-surface font-mono tabular-nums leading-tight">
              {wishlistCount}
            </p>
            <p className="text-[11px] text-on-surface-variant mt-0.5">
              Wishlist Items
            </p>
          </button>
        </div>
      </div>

      {/* Account Navigation */}
      <AccountNavigation
        activeRoute={activeRoute}
        onNavigateRoute={onNavigateRoute}
        counts={{
          orders: totalOrders,
          wishlist: wishlistCount,
          unreadNotifications,
        }}
      />

      {/* Logout (Desktop sidebar) */}
      <div className="hidden lg:block pt-4 border-t border-outline-variant/40">
        <button
          type="button"
          onClick={onLogout}
          className="w-full py-2.5 px-4 rounded-xl border border-outline-variant/60 hover:border-error text-xs font-semibold text-error hover:bg-error/5 transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-base">logout</span>
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default BuyerSidebar;
