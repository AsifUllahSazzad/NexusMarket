import { useState, useMemo } from "react";
import { getOrderStatusMeta } from "../../components/buyer/RecentOrders";

const BuyerOrders = ({ orders = [], formatPrice, onSelectOrder }) => {
  const [statusFilter, setStatusFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filterTabs = ["All", "Pending", "Shipped", "Delivered", "Cancelled"];

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesStatus =
        statusFilter === "All" ||
        (statusFilter === "Pending"
          ? order.status === "Pending" || order.status === "Processing"
          : order.status === statusFilter);

      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.items?.some(
          (item) =>
            item.title.toLowerCase().includes(q) ||
            item.vendorName.toLowerCase().includes(q),
        );

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  return (
    <div className="flex flex-col gap-5 text-xs">
      {/* Filter & Search Toolbar */}
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter orders by status"
          className="flex flex-wrap sm:flex-nowrap items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl w-full sm:w-auto"
        >
          {filterTabs.map((tab) => {
            const isActive = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setStatusFilter(tab)}
                className={`flex-1 sm:flex-initial min-h-[36px] sm:min-h-0 px-2.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-medium transition-colors whitespace-nowrap flex items-center justify-center cursor-pointer ${
                  isActive
                    ? "bg-surface-container-lowest text-on-surface font-semibold shadow-xs"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <div className="relative flex items-center w-full lg:w-72 shrink-0">
          <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
            search
          </span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search order ID or product..."
            className="w-full h-9 pl-9 pr-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Orders List / Table */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6">
        <div className="pb-3.5 border-b border-outline-variant/40 flex items-center justify-between gap-3 mb-3">
          <div>
            <h2 className="text-base font-bold text-on-surface">
              Order History
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
              Showing {filteredOrders.length} of {orders.length} orders
            </p>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <p className="text-sm font-semibold text-on-surface">
              No matching orders found
            </p>
            <p className="text-xs text-on-surface-variant">
              Try clearing your search filter or switching the order status tab.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Stacked Order Cards */}
            <div className="md:hidden divide-y divide-outline-variant/40">
              {filteredOrders.map((order) => {
                const statusMeta = getOrderStatusMeta(order.status);
                const leadItem = order.items?.[0];
                const extraItems = (order.items?.length || 1) - 1;

                return (
                  <article
                    key={order.id}
                    className="py-4 first:pt-1 last:pb-1 space-y-3"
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

                    <div className="flex items-center gap-3 min-w-0">
                      {leadItem?.imageUrl ? (
                        <img
                          src={leadItem.imageUrl}
                          alt={leadItem.title}
                          referrerPolicy="no-referrer"
                          className="w-11 h-11 rounded-lg object-cover border border-outline-variant/40 bg-surface-container-low shrink-0"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center justify-center shrink-0 text-outline">
                          <span className="material-symbols-outlined text-base">
                            package_2
                          </span>
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-semibold text-on-surface truncate">
                          {leadItem?.title || "Marketplace Purchase"}
                        </p>
                        <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                          {leadItem?.vendorName}
                          {extraItems > 0 ? ` · +${extraItems} more` : ""}
                        </p>
                        <p className="text-[11px] text-on-surface-variant font-mono tabular-nums mt-0.5">
                          {order.date}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="font-mono font-bold tabular-nums text-sm text-on-surface">
                        {formatPrice(order.totalBDT)}
                      </span>
                      <button
                        type="button"
                        onClick={() => onSelectOrder(order.id)}
                        className="px-3.5 py-2 rounded-lg bg-surface-container-low hover:bg-primary hover:text-on-primary border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {order.status === "Shipped" ||
                        order.status === "Pending"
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
                    <th className="py-2.5 pr-4 font-semibold">Order Status</th>
                    <th className="py-2.5 pr-4 font-semibold text-right">
                      Total Amount
                    </th>
                    <th className="py-2.5 pl-2 font-semibold text-right">
                      Track Order
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/40">
                  {filteredOrders.map((order) => {
                    const statusMeta = getOrderStatusMeta(order.status);
                    const leadItem = order.items?.[0];
                    const extraItems = (order.items?.length || 1) - 1;

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-surface-container-low/50 transition-colors"
                      >
                        <td className="py-4 pr-4 font-mono font-bold text-on-surface whitespace-nowrap">
                          #{order.id}
                        </td>
                        <td className="py-4 pr-4 min-w-[240px] max-w-[340px]">
                          <div className="flex items-center gap-3">
                            {leadItem?.imageUrl ? (
                              <img
                                src={leadItem.imageUrl}
                                alt={leadItem.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 rounded-lg object-cover border border-outline-variant/40 bg-surface-container-low shrink-0"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant/40 flex items-center justify-center shrink-0 text-outline">
                                <span className="material-symbols-outlined text-base">
                                  package_2
                                </span>
                              </div>
                            )}
                            <div className="min-w-0">
                              <p className="font-semibold text-on-surface truncate">
                                {leadItem?.title || "Marketplace Purchase"}
                              </p>
                              <p className="text-[11px] text-on-surface-variant mt-0.5 truncate">
                                {leadItem?.vendorName}
                                {extraItems > 0
                                  ? ` · +${extraItems} more item${extraItems > 1 ? "s" : ""}`
                                  : ""}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-on-surface-variant font-mono tabular-nums whitespace-nowrap">
                          {order.date}
                        </td>
                        <td className="py-4 pr-4 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 font-semibold ${statusMeta.tone}`}
                          >
                            <span className="material-symbols-outlined text-[15px] shrink-0">
                              {statusMeta.icon}
                            </span>
                            <span>{statusMeta.text}</span>
                          </span>
                        </td>
                        <td className="py-4 pr-4 text-right font-mono font-bold tabular-nums text-on-surface whitespace-nowrap">
                          {formatPrice(order.totalBDT)}
                        </td>
                        <td className="py-4 pl-2 text-right whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => onSelectOrder(order.id)}
                            className="px-3.5 py-1.5 rounded-lg bg-surface-container-low hover:bg-primary hover:text-on-primary border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
    </div>
  );
};
export default BuyerOrders;
