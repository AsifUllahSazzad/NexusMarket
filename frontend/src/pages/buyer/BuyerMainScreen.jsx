import { useState, useMemo } from "react";
import BuyerSidebar from "../../components/buyer/BuyerSidebar";
import BuyerHeader from "../../components/buyer/BuyerHeader";
import BuyerDashboard from "./BuyerDashboard";
import BuyerProfile from "../../components/buyer/BuyerProfile";
import BuyerOrders from "../../components/buyer/BuyerOrders";
import BuyerOrderDetails from "../../components/buyer/BuyerOrderDetails";
import BuyerAddresses from "../../components/buyer/BuyerAddresses";
import BuyerWishlist from "../../components/buyer/BuyerWishlist";
import BuyerPayments from "../../components/buyer/BuyerPayments";
import BuyerNotifications from "../../components/buyer/BuyerNotifications";
import BuyerSecurity from "../../components/buyer/BuyerSecurity";
import BuyerReviews from "../../components/buyer/BuyerReviews";
import { ALL_MARKETPLACE_PRODUCTS } from "../../merchant/Tample Data/tampleData";
import { useLoaderData, useLocation, useNavigate } from "react-router";
import axios from "axios";

const BuyerMainScreen = ({
  onNavigateApp = () => {},

  cartCount = 0,
  formatPrice = (price) => price,

  buyerData = {
    profile: {},
    orders: [],
    addresses: [],
    paymentMethods: [],
    notifications: [],
    notificationPreferences: {},
    reviews: [],
    security: {},
    codEnabled: true,
  },

  onUpdateBuyerData = () => {},

  wishlistIds = [],
  onToggleWishlist = () => {},
  onAddToCart = () => {},

  onLogout = () => {},
  onDeleteBuyerAccount = () => {},
}) => {
  const buyerProfileData = useLoaderData();

  // console.log("Buyer Profile Data->",buyerProfileData)

  const [bannerMessage, setBannerMessage] = useState("");

  const navigate = useNavigate();
  const location = useLocation();

  // Current URL determines the active buyer screen.
  const activeRoute = location.pathname;

  // Centralized navigation function.
  const onNavigateRoute = (path) => {
    navigate(path);
  };

  // Continue with your existing logic...

  const notify = (msg) => {
    setBannerMessage(msg);
    setTimeout(() => {
      setBannerMessage((prev) => (prev === msg ? "" : prev));
    }, 3200);
  };

  const wishlistProducts = useMemo(() => {
    return wishlistIds
      .map((id) => ALL_MARKETPLACE_PRODUCTS.find((p) => p.id === id))
      .filter(Boolean);
  }, [wishlistIds]);

  const unreadNotifications = useMemo(
    () => (buyerData.notifications || []).filter((n) => !n.read).length,
    [buyerData.notifications],
  );

  const accountSummary = useMemo(() => {
    const allOrders = buyerData.orders || [];
    const activeStatuses = new Set([
      "Pending",
      "Processing",
      "Shipped",
      "Out for Delivery",
    ]);
    return {
      totalOrders: allOrders.length,
      activeOrdersCount: allOrders.filter((o) => activeStatuses.has(o.status))
        .length,
      addressesCount: (buyerData.addresses || []).length,
      paymentMethodsCount: (buyerData.paymentMethods || []).length,
      wishlistCount: wishlistProducts.length,
      reviewsCount: (buyerData.reviews || []).length,
    };
  }, [buyerData, wishlistProducts.length]);

  // Route matching for /buyer/*
  const normalizedRoute = activeRoute.startsWith("/buyer")
    ? activeRoute
    : "/buyer";
  const orderDetailMatch = normalizedRoute.match(/^\/buyer\/orders\/([^/]+)$/);
  const selectedOrderId = orderDetailMatch
    ? decodeURIComponent(orderDetailMatch[1])
    : null;
  const selectedOrder = selectedOrderId
    ? (buyerData.orders || []).find((o) => o.id === selectedOrderId)
    : null;

  const headerMeta = useMemo(() => {
    if (selectedOrderId) {
      return {
        breadcrumb: `Orders / #${selectedOrderId}`,
        title: `Order #${selectedOrderId}`,
        subtitle: "Shipment milestones, itemized summary, and delivery details",
        showBackToOrders: true,
      };
    }
    switch (normalizedRoute) {
      case "/buyer/profile":
        return {
          breadcrumb: "Personal Information",
          title: "Personal Information",
          subtitle:
            "Update your full name, email, phone number, and delivery city",
        };
      case "/buyer/orders":
        return {
          breadcrumb: "My Orders",
          title: "My Orders",
          subtitle:
            "Review order history, payment totals, and live shipment status",
        };
      case "/buyer/addresses":
        return {
          breadcrumb: "My Addresses",
          title: "My Addresses",
          subtitle:
            "Add, edit, delete, and select your default shipping destination",
        };
      case "/buyer/wishlist":
        return {
          breadcrumb: "My Wishlist",
          title: "My Wishlist",
          subtitle:
            "Saved marketplace items with live stock status and instant bag actions",
        };
      case "/buyer/payments":
        return {
          breadcrumb: "Payment Methods",
          title: "Payment Methods",
          subtitle:
            "Manage tokenized wallets, gateway cards, and Cash on Delivery preferences",
        };
      case "/buyer/notifications":
        return {
          breadcrumb: "Notifications",
          title: "Notifications",
          subtitle:
            "Track order alerts, delivery updates, and wishlist price drops",
        };
      case "/buyer/security":
        return {
          breadcrumb: "Security",
          title: "Account Security",
          subtitle: "Update your password and configure two-factor protection",
        };
      case "/buyer/reviews":
        return {
          breadcrumb: "Reviews",
          title: "My Product Reviews",
          subtitle: "Manage published reviews or rate recently delivered items",
        };
      default:
        return {
          breadcrumb: "Overview",
          title: "Buyer Dashboard",
          subtitle:
            "Account summary, active shipments, and quick account shortcuts",
        };
    }
  }, [normalizedRoute, selectedOrderId]);

  const [emailError, setEmailError] = useState("");

  const API_URL = "http://localhost:3000/api/buyer";

  const handleSaveProfile = async (updatedProfile) => {
    try {
      setEmailError("");

      const token = localStorage.getItem("token");

      const response = await axios.patch(`${API_URL}/profile`, updatedProfile, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      onUpdateBuyerData((prev) => ({
        ...prev,
        profile: response.data.profile,
      }));

      setEmailError("");
      notify("Personal information updated.");
    } catch (error) {
      const status = error.response?.status;
      const message = error.response?.data?.message;

      if (
        status === 409 &&
        message === "This email address is already registered."
      ) {
        setEmailError(message);
        return;
      }

      notify(message || "Failed to update personal information.");
    }
  };

  const handleSaveAddress = (address) => {
    onUpdateBuyerData((prev) => {
      const exists = prev.addresses.some((a) => a.id === address.id);
      let nextList = exists
        ? prev.addresses.map((a) => (a.id === address.id ? address : a))
        : [address, ...prev.addresses];

      if (address.isDefault) {
        nextList = nextList.map((a) => ({
          ...a,
          isDefault: a.id === address.id,
        }));
      }
      return { ...prev, addresses: nextList };
    });
    notify("Shipping address saved.");
  };

  const handleDeleteAddress = (addressId) => {
    onUpdateBuyerData((prev) => {
      const remaining = prev.addresses.filter((a) => a.id !== addressId);
      if (remaining.length > 0 && !remaining.some((a) => a.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, addresses: remaining };
    });
    notify("Shipping address removed.");
  };

  const handleSetDefaultAddress = (addressId) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      addresses: prev.addresses.map((a) => ({
        ...a,
        isDefault: a.id === addressId,
      })),
    }));
    notify("Default shipping address updated.");
  };

  const handleAddPaymentMethod = (method) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      paymentMethods: [
        method,
        ...prev.paymentMethods.map((m) =>
          method.isDefault ? { ...m, isDefault: false } : m,
        ),
      ],
    }));
    notify("Tokenized payment method linked.");
  };

  const handleSetDefaultPayment = (methodId) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      paymentMethods: prev.paymentMethods.map((m) => ({
        ...m,
        isDefault: m.id === methodId,
      })),
    }));
    notify("Primary payment preference updated.");
  };

  const handleRemovePaymentMethod = (methodId) => {
    onUpdateBuyerData((prev) => {
      const remaining = prev.paymentMethods.filter((m) => m.id !== methodId);
      if (remaining.length > 0 && !remaining.some((m) => m.isDefault)) {
        remaining[0] = { ...remaining[0], isDefault: true };
      }
      return { ...prev, paymentMethods: remaining };
    });
    notify("Payment token removed.");
  };

  const handleToggleCod = () => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      codEnabled: !prev.codEnabled,
    }));
    notify("Cash on Delivery preference updated.");
  };

  const handleMarkNotifRead = (id) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n,
      ),
    }));
  };

  const handleMarkAllNotifsRead = () => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
    notify("All notifications marked as read.");
  };

  const handleToggleNotifPreference = (key) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      notificationPreferences: {
        ...prev.notificationPreferences,
        [key]: !prev.notificationPreferences[key],
      },
    }));
    notify("Notification preferences saved.");
  };

  const handleUpdatePassword = () => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        lastPasswordUpdate: "Just now",
      },
    }));
    notify("Buyer account password updated.");
  };

  const handleToggleSecurityFlag = (key) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      security: {
        ...prev.security,
        [key]: !prev.security[key],
      },
    }));
    notify("Account security preference updated.");
  };

  const handleSaveReview = (review) => {
    onUpdateBuyerData((prev) => {
      const exists = prev.reviews.some((r) => r.id === review.id);
      const nextReviews = exists
        ? prev.reviews.map((r) => (r.id === review.id ? review : r))
        : [review, ...prev.reviews];
      return { ...prev, reviews: nextReviews };
    });
    notify("Product review saved.");
  };

  const handleDeleteReview = (reviewId) => {
    onUpdateBuyerData((prev) => ({
      ...prev,
      reviews: prev.reviews.filter((r) => r.id !== reviewId),
    }));
    notify("Review deleted.");
  };

  const handleAddWishlistItemToCart = (product) => {
    onAddToCart(product, 1, "Standard");
    notify(`Added ${product.title} to your bag.`);
  };

  const handleRemoveWishlistItem = (productId) => {
    onToggleWishlist(productId);
    notify("Removed item from wishlist.");
  };

  const handleReorderOrder = (order) => {
    (order.items || []).forEach((item) => {
      const matched = ALL_MARKETPLACE_PRODUCTS.find(
        (p) => p.id === item.productId,
      );
      const productPayload = matched || {
        id: item.productId,
        title: item.title,
        priceBDT: item.priceBDT,
        imageUrl: item.imageUrl,
        vendor: { name: item.vendorName, isVerified: true },
        inStock: true,
      };
      onAddToCart(
        productPayload,
        item.quantity || 1,
        item.variant || "Standard",
      );
    });
    notify(`Added items from #${order.id} to your shopping bag.`);
  };

  // console.log("B", buyerData.profile)

  return (
    <div className="w-full max-w-[1440px] mx-auto px-gutter py-space-lg">
      <div className="flex flex-col lg:flex-row gap-6 items-start">
        <BuyerSidebar
          profile={buyerData.profile}
          totalOrders={buyerData.orders.length}
          wishlistCount={wishlistProducts.length}
          unreadNotifications={unreadNotifications}
          activeRoute={normalizedRoute}
          onNavigateRoute={onNavigateRoute}
          onLogout={onLogout || (() => onNavigateApp("signin"))}
        />

        <main className="flex-1 min-w-0 w-full flex flex-col gap-6">
          <BuyerHeader
            breadcrumb={headerMeta.breadcrumb}
            title={headerMeta.title}
            subtitle={headerMeta.subtitle}
            cartCount={cartCount}
            onNavigateApp={onNavigateApp}
            onNavigateRoute={onNavigateRoute}
            showBackToOrders={Boolean(headerMeta.showBackToOrders)}
          />

          {bannerMessage && (
            <div
              role="status"
              className="px-4 py-3 rounded-xl bg-surface-container-lowest border border-primary/40 text-xs font-medium text-on-surface flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-base text-primary">
                  check_circle
                </span>
                <span>{bannerMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => setBannerMessage("")}
                className="text-on-surface-variant hover:text-on-surface cursor-pointer"
                aria-label="Dismiss notification"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </div>
          )}

          {selectedOrderId ? (
            <BuyerOrderDetails
              order={selectedOrder}
              formatPrice={formatPrice}
              onBackToOrders={() => onNavigateRoute("/buyer/orders")}
              onReorderItems={handleReorderOrder}
              onOpenLiveTracker={() => onNavigateApp("order-tracking")}
              onNavigateReviews={() => onNavigateRoute("/buyer/reviews")}
            />
          ) : normalizedRoute === "/buyer/profile" ? (
            <BuyerProfile
              profile={buyerProfileData}
              onSaveProfile={handleSaveProfile}
              onNavigateRoute={onNavigateRoute}
              emailError={emailError}
            />
          ) : normalizedRoute === "/buyer/orders" ? (
            <BuyerOrders
              orders={buyerData.orders}
              formatPrice={formatPrice}
              onSelectOrder={(orderId) =>
                onNavigateRoute(`/buyer/orders/${orderId}`)
              }
            />
          ) : normalizedRoute === "/buyer/addresses" ? (
            <BuyerAddresses
              addresses={buyerData.addresses}
              onSaveAddress={handleSaveAddress}
              onDeleteAddress={handleDeleteAddress}
              onSetDefaultAddress={handleSetDefaultAddress}
            />
          ) : normalizedRoute === "/buyer/wishlist" ? (
            <BuyerWishlist
              products={wishlistProducts}
              formatPrice={formatPrice}
              onAddToCart={handleAddWishlistItemToCart}
              onRemoveFromWishlist={handleRemoveWishlistItem}
              onBrowseCatalog={() => onNavigateApp("catalog")}
            />
          ) : normalizedRoute === "/buyer/payments" ? (
            <BuyerPayments
              paymentMethods={buyerData.paymentMethods}
              codEnabled={buyerData.codEnabled !== false}
              onToggleCod={handleToggleCod}
              onAddPaymentMethod={handleAddPaymentMethod}
              onSetDefaultPayment={handleSetDefaultPayment}
              onRemovePaymentMethod={handleRemovePaymentMethod}
            />
          ) : normalizedRoute === "/buyer/notifications" ? (
            <BuyerNotifications
              notifications={buyerData.notifications}
              preferences={buyerData.notificationPreferences}
              onMarkRead={handleMarkNotifRead}
              onMarkAllRead={handleMarkAllNotifsRead}
              onTogglePreference={handleToggleNotifPreference}
              onSelectOrder={(orderId) =>
                onNavigateRoute(`/buyer/orders/${orderId}`)
              }
            />
          ) : normalizedRoute === "/buyer/security" ? (
            <BuyerSecurity
              security={buyerData.security}
              profile={buyerData.profile}
              accountSummary={accountSummary}
              onUpdatePassword={handleUpdatePassword}
              onToggleSecurityFlag={handleToggleSecurityFlag}
              onDeleteAccount={onDeleteBuyerAccount}
              onNavigateRoute={onNavigateRoute}
            />
          ) : normalizedRoute === "/buyer/reviews" ? (
            <BuyerReviews
              reviews={buyerData.reviews}
              orders={buyerData.orders}
              onSaveReview={handleSaveReview}
              onDeleteReview={handleDeleteReview}
            />
          ) : (
            <BuyerDashboard
              profile={buyerData.profile}
              orders={buyerData.orders}
              addresses={buyerData.addresses}
              paymentMethods={buyerData.paymentMethods}
              wishlistCount={wishlistProducts.length}
              formatPrice={formatPrice}
              onNavigateRoute={onNavigateRoute}
            />
          )}
        </main>
      </div>
    </div>
  );
};
export default BuyerMainScreen;
