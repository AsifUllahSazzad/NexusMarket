import { useState } from "react";

const BuyerNotifications = ({
  notifications = [],
  preferences = {},
  onMarkRead,
  onMarkAllRead,
  onTogglePreference,
  onSelectOrder,
}) => {
  const [filter, setFilter] = useState("All");
  const unreadCount = notifications.filter((n) => !n.read).length;

  const filtered = notifications.filter((n) => {
    if (filter === "Unread") return !n.read;
    if (filter === "Orders")
      return n.category === "Orders" || n.category === "Delivery";
    return true;
  });

  const prefItems = [
    {
      key: "orderUpdates",
      title: "Order Status Updates",
      desc: "Confirmations when sellers pack or dispatch your order.",
    },
    {
      key: "deliveryAlerts",
      title: "Doorstep Delivery & OTP Alerts",
      desc: "Courier arrival timing and delivery verification PINs.",
    },
    {
      key: "wishlistPriceDrops",
      title: "Wishlist Price Drops & Restocks",
      desc: "Instant alerts when saved items drop in price or restock.",
    },
    {
      key: "securityAlerts",
      title: "Account & Payment Security",
      desc: "Password updates and newly linked payment method notices.",
    },
    {
      key: "promotionalOffers",
      title: "Curated Studio Drops",
      desc: "Weekly highlights from verified independent makers.",
    },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start text-xs">
      {/* Notification Feed */}
      <section className="xl:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="pb-3.5 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Inbox &amp; Activity Alerts
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              {unreadCount} unread notification{unreadCount === 1 ? "" : "s"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl">
              {["All", "Unread", "Orders"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    filter === tab
                      ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-primary whitespace-nowrap cursor-pointer"
              >
                Mark All Read
              </button>
            )}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="py-10 text-center space-y-1.5">
            <p className="text-sm font-semibold text-on-surface">
              No notifications here
            </p>
            <p className="text-xs text-on-surface-variant">
              You are caught up on all order and account notifications.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-outline-variant/40">
            {filtered.map((notif) => (
              <div
                key={notif.id}
                className={`py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-start justify-between gap-3 ${
                  !notif.read ? "text-on-surface" : "text-on-surface-variant"
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-bold text-on-surface">
                      {notif.title}
                    </span>
                    <span aria-hidden="true" className="text-outline">
                      ·
                    </span>
                    <span className="text-[11px] text-on-surface-variant">
                      {notif.category}
                    </span>
                    {!notif.read && (
                      <>
                        <span aria-hidden="true" className="text-outline">
                          ·
                        </span>
                        <span className="text-[11px] font-semibold text-primary">
                          Unread
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-on-surface-variant leading-relaxed">
                    {notif.message}
                  </p>
                  <p className="text-[11px] text-outline font-mono">
                    {notif.time}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {notif.orderId && (
                    <button
                      type="button"
                      onClick={() => onSelectOrder(notif.orderId)}
                      className="px-2.5 py-1 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface hover:text-primary whitespace-nowrap cursor-pointer"
                    >
                      View Order
                    </button>
                  )}
                  {!notif.read && (
                    <button
                      type="button"
                      onClick={() => onMarkRead(notif.id)}
                      className="px-2.5 py-1 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-[11px] font-medium text-on-surface whitespace-nowrap cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Channel Preferences */}
      <section className="xl:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
        <div className="pb-3.5 border-b border-outline-variant/40">
          <h3 className="text-base font-bold text-on-surface">
            Notification Channels
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Choose which alerts are sent to your email and SMS
          </p>
        </div>

        <div className="divide-y divide-outline-variant/40">
          {prefItems.map((item) => {
            const enabled = Boolean(preferences[item.key]);
            return (
              <div
                key={item.key}
                className="py-3.5 first:pt-1 last:pb-1 flex items-center justify-between gap-4"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-on-surface">{item.title}</p>
                  <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-label={item.title}
                  aria-checked={enabled}
                  onClick={() => onTogglePreference(item.key)}
                  className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                    enabled ? "bg-primary" : "bg-outline-variant"
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                      enabled ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
export default BuyerNotifications;
