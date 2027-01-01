import { BuyerStats } from "../../components/buyer/BuyerStats";
import { RecentOrders } from "../../components/buyer/RecentOrders";

const BuyerDashboard = ({
  profile,
  orders = [],
  addresses = [],
  paymentMethods = [],
  wishlistCount = 0,
  formatPrice,
  onNavigateRoute,
}) => {
  const pendingCount = orders.filter(
    (o) =>
      o.status === "Pending" ||
      o.status === "Processing" ||
      o.status === "Shipped",
  ).length;
  const deliveredCount = orders.filter((o) => o.status === "Delivered").length;

  const defaultAddress = addresses.find((a) => a.isDefault) || addresses[0];
  const defaultPayment =
    paymentMethods.find((p) => p.isDefault) || paymentMethods[0];

  const shortcuts = [
    {
      label: "Edit Profile",
      detail: `${profile?.fullName || "Buyer"} · ${profile?.deliveryCity || "Dhaka"}`,
      icon: "person",
      route: "/buyer/profile",
    },
    {
      label: "Manage Addresses",
      detail: `${addresses.length} saved shipping locations`,
      icon: "location_on",
      route: "/buyer/addresses",
    },
    {
      label: "Saved Wishlist",
      detail: `${wishlistCount} tracked products`,
      icon: "favorite",
      route: "/buyer/wishlist",
    },
    {
      label: "Payment Methods",
      detail: defaultPayment
        ? `${defaultPayment.type} (${defaultPayment.maskedIdentifier})`
        : "Manage preferences",
      icon: "credit_card",
      route: "/buyer/payments",
    },
    {
      label: "Notifications",
      detail: "Order alerts & price drops",
      icon: "notifications",
      route: "/buyer/notifications",
    },
    {
      label: "Security & Reviews",
      detail: "Password & verified product feedback",
      icon: "shield",
      route: "/buyer/security",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <BuyerStats
        totalOrders={orders.length}
        pendingOrders={pendingCount}
        deliveredOrders={deliveredCount}
        wishlistCount={wishlistCount}
        onNavigateRoute={onNavigateRoute}
      />

      {/* Quick Account Shortcuts */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="pb-3.5 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Quick Account Shortcuts
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Jump directly to common account settings and delivery tools
            </p>
          </div>
          <span className="text-[11px] text-on-surface-variant">
            Member since {profile?.memberSince || "2025"}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          {shortcuts.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => onNavigateRoute(item.route)}
              className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low/60 hover:bg-surface-container-low border border-outline-variant/40 hover:border-primary/50 text-left transition-colors cursor-pointer"
            >
              <div className="w-9 h-9 rounded-lg bg-surface-container-lowest border border-outline-variant/50 text-primary flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-lg">
                  {item.icon}
                </span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-on-surface">
                  {item.label}
                </p>
                <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                  {item.detail}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      <RecentOrders
        orders={orders}
        formatPrice={formatPrice}
        onSelectOrder={(orderId) => onNavigateRoute(`/buyer/orders/${orderId}`)}
        onViewAllOrders={() => onNavigateRoute("/buyer/orders")}
      />

      {/* Default Shipping & Payment Summary Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
              <h3 className="text-sm font-bold text-on-surface">
                Default Shipping Address
              </h3>
              <button
                type="button"
                onClick={() => onNavigateRoute("/buyer/addresses")}
                className="text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage
              </button>
            </div>
            {defaultAddress ? (
              <div className="pt-1 space-y-1 text-xs">
                <p className="font-semibold text-on-surface">
                  {defaultAddress.recipientName} · {defaultAddress.label}
                </p>
                <p className="text-on-surface-variant leading-relaxed">
                  {defaultAddress.street}, {defaultAddress.area},{" "}
                  {defaultAddress.city} {defaultAddress.postalCode}
                </p>
                <p className="font-mono tabular-nums text-on-surface-variant pt-0.5">
                  {defaultAddress.phone}
                </p>
              </div>
            ) : (
              <p className="text-xs text-on-surface-variant pt-1">
                No default shipping address saved yet.
              </p>
            )}
          </div>
        </section>

        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
              <h3 className="text-sm font-bold text-on-surface">
                Primary Payment Preference
              </h3>
              <button
                type="button"
                onClick={() => onNavigateRoute("/buyer/payments")}
                className="text-xs font-semibold text-primary hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Update
              </button>
            </div>
            {defaultPayment ? (
              <div className="pt-1 space-y-1 text-xs">
                <p className="font-semibold text-on-surface">
                  {defaultPayment.label}
                </p>
                <p className="font-mono tabular-nums text-on-surface-variant">
                  {defaultPayment.maskedIdentifier}
                </p>
                <p className="text-[11px] text-secondary font-medium pt-0.5">
                  {defaultPayment.expiryOrMeta}
                </p>
              </div>
            ) : (
              <p className="text-xs text-on-surface-variant pt-1">
                No payment preference selected yet.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
export default BuyerDashboard