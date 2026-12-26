import { useState, useEffect, useRef } from "react";

const Navbar = ({
  currentScreen,
  onNavigate,
  cartCount = 0,
  wishlistCount = 0,
  isDark = false,
  onToggleTheme,
  currency = "BDT",
  onToggleCurrency,
  searchQuery = "",
  onSearchChange,
  onSearchSubmit,
  authRole = null,
  buyerProfile = {},
  merchantProfile = {},
  merchantEmail = "tanvir@nexus.market",
  hasCreatedStore = false,
  merchantApplicationStatus = "approved",
  storeProfile = {},
  onLogout = () => {},
}) => {
  const [department, setDepartment] = useState("All Departments");
  const [isDeptOpen, setIsDeptOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [isJoinUsOpen, setIsJoinUsOpen] = useState(false);
  const [isScreensMenuOpen, setIsScreensMenuOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileDeptOpen, setIsMobileDeptOpen] = useState(false);
  const navRootRef = useRef(null);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (navRootRef.current && !navRootRef.current.contains(event.target)) {
        setIsDeptOpen(false);
        setIsAccountOpen(false);
        setIsJoinUsOpen(false);
        setIsScreensMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsDeptOpen(false);
        setIsAccountOpen(false);
        setIsJoinUsOpen(false);
        setIsScreensMenuOpen(false);
        setIsMobileMenuOpen(false);
      }
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const departments = [
    "All Departments",
    "Computing",
    "Phones & Audio",
    "Smart Wear",
    "Apparel & Gear",
    "Cameras",
    "Smart Home",
  ];

  const screensList = [
    { id: "home", label: "1. Home Marketplace", icon: "storefront" },
    { id: "catalog", label: "2. All Products Catalog", icon: "grid_view" },
    {
      id: "product-detail",
      label: "3. Product Detail (AeroPro)",
      icon: "headphones",
    },
    { id: "cart", label: "4. Shopping Cart / Bag", icon: "shopping_bag" },
    { id: "checkout", label: "5. Secure Checkout", icon: "credit_card" },
    {
      id: "track-order",
      label: "6. Track Your Order (/track-order)",
      icon: "local_shipping",
    },
    { id: "signin", label: "7. Sign In", icon: "login" },
    { id: "signup", label: "8. Sign Up / Register", icon: "person_add" },
    {
      id: "merchant-dashboard",
      label: "9. Merchant Dashboard",
      icon: "analytics",
    },
    {
      id: "create-store-profile",
      label: "10. Create Store Profile",
      icon: "add_business",
    },
    {
      id: "buyer",
      label: "11. Buyer Account Portal",
      icon: "account_circle",
    },
    {
      id: "wishlist",
      label: "12. Guest Wishlist (/wishlist)",
      icon: "favorite",
    },
  ];

  const secondaryLinks = (
    <div className="w-full max-w-[1440px] mx-auto px-gutter flex items-center justify-between overflow-x-auto py-2 sm:py-2.5 gap-6 no-scrollbar">
      <div className="flex items-center gap-5 sm:gap-7 text-xs font-label-md whitespace-nowrap">
        <button
          type="button"
          onClick={() => onNavigate("catalog")}
          className="flex items-center gap-1.5 sm:gap-2 text-on-surface font-bold hover:text-primary transition-colors pr-3 border-r border-outline-variant/40 cursor-pointer py-1"
        >
          <span className="material-symbols-outlined text-base">menu</span>
          <span>All Categories</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate("catalog")}
          className="text-on-surface hover:text-primary font-medium transition-colors cursor-pointer py-1"
        >
          Deals of the Week
        </button>
        <button
          type="button"
          onClick={() => onNavigate("catalog")}
          className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer py-1"
        >
          Best Sellers
        </button>
        <button
          type="button"
          onClick={() => onNavigate("catalog")}
          className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer py-1"
        >
          New Arrivals
        </button>
        <button
          type="button"
          onClick={() => onNavigate("home")}
          className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer py-1"
        >
          Verified Independent Stores
        </button>
        <button
          type="button"
          onClick={() => onNavigate("product-detail")}
          className="text-on-surface-variant hover:text-on-surface transition-colors cursor-pointer py-1"
        >
          Editorial Collections
        </button>
      </div>

      <div className="hidden md:flex items-center gap-4 text-xs font-label-md text-outline flex-shrink-0">
        <button
          type="button"
          onClick={() => onNavigate("track-order")}
          className="text-on-surface-variant hover:text-primary transition-colors font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm text-secondary">
            support_agent
          </span>
          <span>Customer Service</span>
        </button>
      </div>
    </div>
  );

  return (
    <div ref={navRootRef} className="contents">
      {/* 1. Top Announcement Notification (scrolls naturally on mobile to preserve sticky viewport height) */}
      <div className="bg-surface-container-lowest border-b border-outline-variant/40 text-xs text-on-surface-variant py-1.5 sm:py-2 px-gutter transition-colors duration-200 relative z-[55]">
        <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2 truncate min-w-0">
            <span className="material-symbols-outlined text-sm text-primary flex-shrink-0">
              local_shipping
            </span>
            <span className="font-semibold text-on-surface truncate text-[11px] sm:text-xs">
              Free Worldwide Delivery Over $75
            </span>
            <span className="text-outline-variant hidden sm:inline">•</span>
            <span className="text-on-surface-variant hidden md:inline truncate">
              Curated Network of 5,000+ Independent Designers & Artisans
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-4 flex-shrink-0 text-xs">
            {/* Quick Screen Switcher Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setIsScreensMenuOpen((prev) => !prev);
                  setIsAccountOpen(false);
                  setIsJoinUsOpen(false);
                  setIsDeptOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                aria-expanded={isScreensMenuOpen}
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 min-h-[32px] rounded-full bg-primary/10 text-primary hover:bg-primary hover:text-on-primary transition-all font-semibold cursor-pointer text-[11px] sm:text-xs"
                title="Switch between application screens"
              >
                <span className="material-symbols-outlined text-sm">
                  dashboard
                </span>
                <span className="hidden sm:inline">Explore Screens (12)</span>
                <span className="sm:hidden">Screens</span>
                <span className="material-symbols-outlined text-xs">
                  expand_more
                </span>
              </button>

              {isScreensMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-[min(17rem,calc(100vw-1.5rem))] max-h-[75vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant/80 rounded-xl shadow-xl py-2 z-[60] text-left">
                  <div className="px-3 py-1.5 border-b border-outline-variant/30 text-[11px] font-bold uppercase tracking-wider text-outline">
                    Application Screens
                  </div>
                  {screensList.map((screen) => (
                    <button
                      key={screen.id}
                      type="button"
                      onClick={() => {
                        onNavigate(screen.id);
                        setIsScreensMenuOpen(false);
                      }}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 text-xs text-left transition-colors cursor-pointer ${
                        currentScreen === screen.id
                          ? "bg-primary/10 text-primary font-bold"
                          : "text-on-surface hover:bg-surface-container-low"
                      }`}
                    >
                      <span className="material-symbols-outlined text-sm">
                        {screen.icon}
                      </span>
                      <span>{screen.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <a
              href="#customer-service"
              onClick={(e) => {
                e.preventDefault();
                onNavigate("track-order");
              }}
              className="hover:text-primary transition-colors hidden md:inline text-on-surface-variant cursor-pointer"
            >
              Customer Service
            </a>

            <span className="text-outline-variant hidden md:inline">|</span>

            {/* Currency Switcher */}
            <button
              type="button"
              onClick={onToggleCurrency}
              className="flex items-center gap-1 hover:text-primary transition-colors cursor-pointer min-h-[32px] px-1 text-[11px] sm:text-xs"
              title="Click to toggle currency"
            >
              <span className="font-semibold text-on-surface">
                {currency === "BDT" ? "BDT (৳)" : "USD ($)"}
              </span>
              <span className="material-symbols-outlined text-xs">
                sync_alt
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. Sticky Main Header (stays compact on mobile) */}
      <header className="sticky top-0 z-50 bg-surface-container-lowest/95 backdrop-blur-md border-b border-outline-variant/60 shadow-xs transition-colors duration-200">
        {/* Main Navigation Bar */}
        <div className="relative w-full max-w-[1440px] mx-auto px-gutter py-2 sm:py-3 flex items-center justify-between gap-2 sm:gap-4 md:gap-6">
          {/* Left: Mobile Menu Button + Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 flex-shrink-0">
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen((prev) => !prev);
                setIsAccountOpen(false);
                setIsJoinUsOpen(false);
                setIsScreensMenuOpen(false);
                setIsDeptOpen(false);
              }}
              aria-expanded={isMobileMenuOpen}
              aria-label={
                isMobileMenuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              className={`md:hidden w-10 h-10 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                isMobileMenuOpen
                  ? "bg-primary/10 text-primary"
                  : "text-on-surface hover:bg-surface-container-low"
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                {isMobileMenuOpen ? "close" : "menu"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate("home");
                setIsMobileMenuOpen(false);
              }}
              className="flex items-center gap-2 text-left group flex-shrink-0 cursor-pointer"
            >
              <span className="font-headline-lg text-lg sm:text-2xl tracking-tight font-extrabold text-on-surface group-hover:text-primary transition-colors">
                Nexus<span className="text-primary font-bold">Market</span>
              </span>
            </button>
          </div>

          {/* Center Pill Search Bar with Department Selector */}
          <div className="flex-1 max-w-2xl hidden md:flex items-center">
            <div className="w-full flex items-center bg-surface-container-lowest rounded-full border border-outline-variant hover:border-primary/60 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 pl-4 pr-1 py-1 transition-all shadow-xs">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsDeptOpen(!isDeptOpen)}
                  className="flex items-center gap-1 text-xs font-label-md text-on-surface hover:text-primary pr-3 flex-shrink-0 focus:outline-none cursor-pointer"
                >
                  <span className="truncate max-w-[110px]">{department}</span>
                  <span className="material-symbols-outlined text-xs text-outline">
                    expand_more
                  </span>
                </button>

                {isDeptOpen && (
                  <div
                    className="absolute left-0 top-full mt-2 w-48 bg-surface-container-lowest border border-outline-variant/60 rounded-xl shadow-lg py-1.5 z-50"
                    onMouseLeave={() => setIsDeptOpen(false)}
                  >
                    {departments.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setDepartment(dept);
                          setIsDeptOpen(false);
                        }}
                        className="w-full text-left px-3 py-1.5 text-xs text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
                      >
                        {dept}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="h-4 w-px bg-outline-variant flex-shrink-0" />

              <input
                type="text"
                value={searchQuery || ""}
                onChange={(e) => onSearchChange?.(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    onSearchSubmit?.();
                  }
                }}
                placeholder="Search curated goods, categories, independent stores..."
                className="w-full bg-transparent border-0 font-body-sm text-xs focus:ring-0 text-on-surface placeholder:text-outline py-1 px-3 focus:outline-none"
              />

              <button
                type="button"
                onClick={onSearchSubmit}
                className="w-8 h-8 rounded-full bg-on-surface text-surface hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer shadow-xs active:scale-95"
                aria-label="Search"
              >
                <span className="material-symbols-outlined text-base">
                  search
                </span>
              </button>
            </div>
          </div>

          {/* Right Action Utilities */}
          <div className="flex items-center gap-1.5 sm:gap-3 md:gap-4 flex-shrink-0">
            {/* Join Us / Seller Entry Dropdown */}
            {authRole === "merchant" ? (
              <button
                type="button"
                onClick={() => onNavigate("merchant-dashboard")}
                className="hidden lg:inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-full text-xs font-label-md text-on-surface hover:text-primary hover:bg-surface-container-low transition-colors font-semibold cursor-pointer whitespace-nowrap shrink-0"
              >
                <span className="material-symbols-outlined text-base text-secondary">
                  storefront
                </span>
                <span>Seller Hub</span>
              </button>
            ) : (
              <div className="hidden lg:block relative">
                <button
                  type="button"
                  onClick={() => {
                    setIsJoinUsOpen((prev) => !prev);
                    setIsAccountOpen(false);
                    setIsScreensMenuOpen(false);
                    setIsDeptOpen(false);
                    setIsMobileMenuOpen(false);
                  }}
                  aria-expanded={isJoinUsOpen}
                  className={`inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 rounded-full text-xs font-label-md transition-colors font-semibold cursor-pointer whitespace-nowrap shrink-0 ${
                    isJoinUsOpen
                      ? "bg-primary/10 text-primary"
                      : "text-on-surface hover:text-primary hover:bg-surface-container-low"
                  }`}
                >
                  <span>
                    {authRole === "buyer" ? "Sell with Us" : "Join Us"}
                  </span>
                  <span
                    className={`material-symbols-outlined text-xs transition-transform duration-200 ${
                      isJoinUsOpen ? "rotate-180 text-primary" : "text-outline"
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {isJoinUsOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 sm:w-80 bg-surface-container-lowest border border-outline-variant/80 rounded-2xl shadow-xl p-4 z-50 text-left">
                    {!authRole ? (
                      <>
                        <div className="space-y-1">
                          <p className="text-sm font-bold text-on-surface">
                            Welcome to NexusMarket!
                          </p>
                          <p className="text-xs text-on-surface-variant leading-relaxed">
                            Sign in or create an account to enjoy your shopping
                            experience.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-3">
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate("signin", { role: "buyer" });
                              setIsJoinUsOpen(false);
                            }}
                            className="min-h-[38px] py-2 px-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Sign In
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onNavigate("/register", { role: "buyer" });
                              setIsJoinUsOpen(false);
                            }}
                            className="min-h-[38px] py-2 px-3 rounded-xl border border-outline-variant/70 hover:border-primary text-on-surface hover:text-primary text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                          >
                            Create Account
                          </button>
                        </div>

                        <div className="my-3.5 border-t border-outline-variant/40" />
                      </>
                    ) : null}

                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-semibold text-on-surface-variant">
                          Want to sell?
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("signin", { role: "merchant" });
                            setIsJoinUsOpen(false);
                          }}
                          className="text-[11px] font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap"
                        >
                          Seller Sign In
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate("signup", { role: "merchant" });
                          setIsJoinUsOpen(false);
                        }}
                        className="w-full min-h-[42px] flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-surface-container-low/80 hover:bg-primary/10 border border-outline-variant/50 hover:border-primary/40 text-xs font-bold text-on-surface hover:text-primary transition-colors cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <span className="material-symbols-outlined text-base text-secondary shrink-0">
                            storefront
                          </span>
                          <span className="truncate">Become a Seller</span>
                        </span>
                        <span className="material-symbols-outlined text-sm text-outline shrink-0">
                          arrow_forward
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Wishlist Button */}
            <button
              type="button"
              onClick={() =>
                onNavigate(authRole === "buyer" ? "buyer/wishlist" : "wishlist")
              }
              className="relative w-10 h-10 text-on-surface-variant hover:text-primary transition-colors rounded-full hover:bg-surface-container-low flex items-center justify-center cursor-pointer"
              aria-label="Wishlist"
              title="My Wishlist"
            >
              <span className="material-symbols-outlined text-xl">
                favorite_border
              </span>
              {wishlistCount > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-error text-on-error text-[10px] font-bold flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Theme Toggle Button (shown in mobile dropdown menu on xs screens to keep header roomy) */}
            <button
              id="themeToggle"
              type="button"
              onClick={onToggleTheme}
              className="hidden sm:flex w-9 h-9 rounded-full border border-outline-variant/60 hover:border-primary text-on-surface hover:text-primary bg-surface-container-lowest items-center justify-center transition-all duration-200 shadow-xs cursor-pointer active:scale-95"
              title={isDark ? "Switch to Light Theme" : "Switch to Dark Theme"}
              aria-label="Toggle theme"
            >
              <span className="material-symbols-outlined text-lg">
                {isDark ? "light_mode" : "dark_mode"}
              </span>
            </button>

            {/* Account Menu */}
            <div className="sm:relative">
              <button
                type="button"
                onClick={() => {
                  setIsAccountOpen((prev) => !prev);
                  setIsJoinUsOpen(false);
                  setIsScreensMenuOpen(false);
                  setIsDeptOpen(false);
                  setIsMobileMenuOpen(false);
                }}
                aria-expanded={isAccountOpen}
                className="flex items-center gap-1 sm:gap-1.5 min-h-[40px] px-1.5 text-xs font-label-md text-on-surface hover:text-primary transition-colors cursor-pointer whitespace-nowrap rounded-full hover:bg-surface-container-low"
              >
                <span className="material-symbols-outlined text-xl">
                  person
                </span>
                <span className="hidden sm:inline font-medium max-w-[130px] truncate">
                  {authRole === "buyer"
                    ? (buyerProfile?.fullName || "Buyer").split(" ")[0]
                    : authRole === "merchant"
                      ? hasCreatedStore && storeProfile?.name
                        ? storeProfile.name
                        : (merchantProfile?.ownerName || "Merchant").split(
                            " ",
                          )[0]
                      : "My Account"}
                </span>
                <span className="material-symbols-outlined text-xs text-outline">
                  expand_more
                </span>
              </button>

              {isAccountOpen && (
                <div
                  className={`absolute left-gutter right-gutter sm:left-auto sm:right-0 top-full mt-1.5 sm:mt-2 ${
                    authRole === "merchant" && !hasCreatedStore
                      ? "sm:w-80"
                      : "sm:w-72"
                  } max-h-[80vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant/80 rounded-2xl shadow-xl py-2 z-50 text-left`}
                >
                  {!authRole ? (
                    <>
                      {/* 1. Guest user (not logged in) */}
                      <div className="px-4 py-3 border-b border-outline-variant/40 space-y-0.5">
                        <p className="text-[11px] font-semibold text-on-surface-variant">
                          My Account
                        </p>
                        <p className="text-sm font-bold text-on-surface">
                          Welcome, Guest!
                        </p>
                      </div>

                      <div className="py-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("track-order");
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[44px] sm:min-h-[38px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base text-outline shrink-0">
                            local_shipping
                          </span>
                          <span className="truncate">Track Your Order</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("wishlist");
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[44px] sm:min-h-[38px] flex items-center justify-between gap-2 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="material-symbols-outlined text-base text-outline shrink-0">
                              favorite_border
                            </span>
                            <span className="truncate">My Wishlist</span>
                          </span>
                          {wishlistCount > 0 && (
                            <span className="font-mono text-[11px] font-semibold text-on-surface-variant tabular-nums shrink-0">
                              {wishlistCount}
                            </span>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("cart");
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[44px] sm:min-h-[38px] flex items-center justify-between gap-2 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span className="material-symbols-outlined text-base text-outline shrink-0">
                              shopping_bag
                            </span>
                            <span className="truncate">My Cart</span>
                          </span>
                          {cartCount > 0 && (
                            <span className="font-mono text-[11px] font-semibold text-on-surface-variant tabular-nums shrink-0">
                              {cartCount}
                            </span>
                          )}
                        </button>
                      </div>

                      <div className="my-1 border-t border-outline-variant/40" />

                      <div className="py-1.5">
                        <p className="px-4 pb-1 text-[11px] font-bold tracking-wider uppercase text-outline">
                          ACCOUNT
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("signin", { role: "buyer" });
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[44px] sm:min-h-[38px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/5 transition-colors text-left cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base shrink-0">
                            login
                          </span>
                          <span>Sign In</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("signup", { role: "buyer" });
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[44px] sm:min-h-[38px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base text-outline shrink-0">
                            person_add
                          </span>
                          <span>Create Account</span>
                        </button>
                      </div>
                    </>
                  ) : authRole === "buyer" ? (
                    <>
                      {/* 2. Buyer is logged in */}
                      <div className="px-4 py-3 border-b border-outline-variant/40 space-y-0.5">
                        <p className="text-sm font-bold text-on-surface truncate">
                          {buyerProfile?.fullName || "Asif Ullah"}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {buyerProfile?.email || "buyer@example.com"}
                        </p>
                        <p className="text-[11px] font-semibold text-primary pt-0.5">
                          Buyer Account
                        </p>
                      </div>

                      <div className="py-1.5">
                        <p className="px-4 pb-1 text-[11px] font-semibold text-on-surface-variant">
                          My Account
                        </p>
                        {[
                          {
                            label: "Dashboard",
                            icon: "dashboard",
                            route: "buyer",
                          },
                          {
                            label: "My Profile",
                            icon: "person",
                            route: "buyer/profile",
                          },
                          {
                            label: "My Orders",
                            icon: "package_2",
                            route: "buyer/orders",
                          },
                          {
                            label: "My Wishlist",
                            icon: "favorite",
                            route: "buyer/wishlist",
                            count: wishlistCount,
                          },
                          {
                            label: "My Addresses",
                            icon: "location_on",
                            route: "buyer/addresses",
                          },
                          {
                            label: "Payment Methods",
                            icon: "credit_card",
                            route: "buyer/payments",
                          },
                          {
                            label: "Account Settings",
                            icon: "settings",
                            route: "buyer/security",
                          },
                        ].map((item) => (
                          <button
                            key={item.route}
                            type="button"
                            onClick={() => {
                              onNavigate(item.route);
                              setIsAccountOpen(false);
                            }}
                            className="w-full min-h-[42px] sm:min-h-[36px] flex items-center justify-between gap-2 px-4 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <span className="material-symbols-outlined text-sm text-outline">
                                {item.icon}
                              </span>
                              <span>{item.label}</span>
                            </span>
                            {item.count !== undefined && (
                              <span className="font-mono text-[11px] text-on-surface-variant tabular-nums">
                                {item.count}
                              </span>
                            )}
                          </button>
                        ))}
                      </div>

                      <div className="my-1 border-t border-outline-variant/40" />

                      <button
                        type="button"
                        onClick={() => {
                          onNavigate("signup", { role: "merchant" });
                          setIsAccountOpen(false);
                        }}
                        className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm text-secondary">
                          storefront
                        </span>
                        <span>Become a Seller</span>
                      </button>

                      <div className="my-1 border-t border-outline-variant/40" />

                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setIsAccountOpen(false);
                        }}
                        className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-error hover:bg-error/5 transition-colors text-left cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">
                          logout
                        </span>
                        <span>Logout</span>
                      </button>
                    </>
                  ) : !hasCreatedStore ? (
                    <>
                      {/* 3. Merchant is logged in WITHOUT a store */}
                      <div className="px-4 pt-2.5 pb-3.5 border-b border-outline-variant/40 space-y-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-on-surface">
                            Merchant Account
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-500/15 text-amber-700 dark:text-amber-400 whitespace-nowrap">
                            {merchantApplicationStatus === "pending"
                              ? "Application pending"
                              : merchantApplicationStatus === "rejected"
                                ? "Review required"
                                : "Store setup required"}
                          </span>
                        </div>

                        <div className="flex items-start gap-2.5">
                          <span className="material-symbols-outlined text-lg text-on-surface shrink-0 mt-0.5">
                            storefront
                          </span>
                          <div className="space-y-0.5 min-w-0">
                            <p className="text-xs font-bold text-on-surface">
                              {merchantApplicationStatus === "pending"
                                ? "Application Under Review"
                                : merchantApplicationStatus === "rejected"
                                  ? "Application Needs Attention"
                                  : "Create Your Store"}
                            </p>
                            <p className="text-[11px] text-on-surface-variant leading-snug">
                              {merchantApplicationStatus === "pending"
                                ? "Your merchant account is pending review. Check status for updates."
                                : merchantApplicationStatus === "rejected"
                                  ? "Review the verification feedback and update your merchant application."
                                  : "Your merchant account is approved. Complete your store profile to start selling."}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            if (merchantApplicationStatus === "approved") {
                              onNavigate("create-store-profile");
                            } else {
                              onNavigate("merchant-dashboard", {
                                merchantSection: "overview",
                              });
                            }
                            setIsAccountOpen(false);
                          }}
                          className="w-full py-2.5 px-4 rounded-full bg-on-surface text-surface hover:bg-primary hover:text-on-primary text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                        >
                          {merchantApplicationStatus === "approved"
                            ? "Set Up My Store"
                            : "View Application Status"}
                        </button>
                      </div>

                      <div className="pt-1.5 pb-0.5">
                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("merchant-dashboard", {
                              merchantSection: "settings",
                              settingsTab: "account",
                            });
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left whitespace-nowrap cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base text-on-surface-variant">
                            person
                          </span>
                          <span>My Profile</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onNavigate("merchant-dashboard", {
                              merchantSection: "settings",
                              settingsTab: "all",
                            });
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors text-left whitespace-nowrap cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base text-on-surface-variant">
                            settings
                          </span>
                          <span>Account Settings</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            onLogout();
                            setIsAccountOpen(false);
                          }}
                          className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-error hover:bg-error/5 transition-colors text-left whitespace-nowrap cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-base">
                            logout
                          </span>
                          <span>Logout</span>
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      {/* 4. Merchant is logged in WITH a store */}
                      <div className="px-4 py-3 border-b border-outline-variant/40 space-y-0.5">
                        <p className="text-sm font-bold text-on-surface truncate">
                          {storeProfile?.name || "Gadget BD"}
                        </p>
                        <p className="text-[11px] text-on-surface-variant truncate">
                          {merchantProfile?.email ||
                            merchantEmail ||
                            "merchant@example.com"}
                        </p>
                        <p className="text-[11px] font-semibold text-secondary pt-0.5">
                          Merchant Account
                        </p>
                      </div>

                      <div className="py-1.5">
                        <p className="px-4 pb-1 text-[11px] font-semibold text-on-surface-variant">
                          Merchant Center
                        </p>
                        {[
                          {
                            label: "Merchant Dashboard",
                            icon: "dashboard",
                            section: "dashboard",
                          },
                          {
                            label: "My Store",
                            icon: "storefront",
                            section: "profile",
                          },
                          {
                            label: "My Products",
                            icon: "inventory_2",
                            section: "products",
                          },
                          {
                            label: "Orders",
                            icon: "receipt_long",
                            section: "orders",
                          },
                          {
                            label: "Sales & Analytics",
                            icon: "monitoring",
                            section: "analytics",
                          },
                          {
                            label: "Earnings & Payments",
                            icon: "account_balance_wallet",
                            section: "earnings",
                          },
                          {
                            label: "Store Settings",
                            icon: "settings",
                            section: "settings",
                            settingsTab: "all",
                          },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              onNavigate("merchant-dashboard", {
                                merchantSection: item.section,
                                settingsTab: item.settingsTab,
                              });
                              setIsAccountOpen(false);
                            }}
                            className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors text-left whitespace-nowrap cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm text-outline">
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="my-1 border-t border-outline-variant/40" />

                      <div className="py-1.5">
                        <p className="px-4 pb-1 text-[11px] font-semibold text-on-surface-variant">
                          Account
                        </p>
                        {[
                          {
                            label: "My Profile",
                            icon: "person",
                            section: "settings",
                            settingsTab: "account",
                          },
                          {
                            label: "Security",
                            icon: "lock",
                            section: "settings",
                            settingsTab: "security",
                          },
                        ].map((item) => (
                          <button
                            key={item.label}
                            type="button"
                            onClick={() => {
                              onNavigate("merchant-dashboard", {
                                merchantSection: item.section,
                                settingsTab: item.settingsTab,
                              });
                              setIsAccountOpen(false);
                            }}
                            className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs text-on-surface hover:bg-surface-container-low transition-colors text-left whitespace-nowrap cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-sm text-outline">
                              {item.icon}
                            </span>
                            <span>{item.label}</span>
                          </button>
                        ))}
                      </div>

                      <div className="my-1 border-t border-outline-variant/40" />

                      <button
                        type="button"
                        onClick={() => {
                          onLogout();
                          setIsAccountOpen(false);
                        }}
                        className="w-full min-h-[42px] sm:min-h-[36px] flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-error hover:bg-error/5 transition-colors text-left whitespace-nowrap cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-sm">
                          logout
                        </span>
                        <span>Logout</span>
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Bag Button */}
            <button
              type="button"
              onClick={() => onNavigate("cart")}
              className="flex items-center gap-1.5 min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full bg-on-surface text-surface-container-lowest hover:bg-primary hover:text-on-primary transition-all text-xs font-label-md active:scale-[0.98] cursor-pointer shadow-xs whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-base">
                shopping_bag
              </span>
              <span className="font-semibold">
                <span className="hidden sm:inline">Bag </span>({cartCount})
              </span>
            </button>
          </div>
        </div>

        {/* Mobile & Small-Tablet Search Bar */}
        <div className="md:hidden w-full px-gutter pb-2.5">
          <div className="w-full flex items-center bg-surface-container-lowest rounded-full border border-outline-variant focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20 pl-3.5 pr-1 py-1 transition-all shadow-xs">
            <input
              type="text"
              value={searchQuery || ""}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setIsMobileMenuOpen(false);
                  onSearchSubmit?.();
                }
              }}
              placeholder="Search products, categories, stores..."
              aria-label="Search marketplace"
              className="w-full bg-transparent border-0 text-xs text-on-surface placeholder:text-outline py-1 pr-2 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                onSearchSubmit?.();
              }}
              className="w-8 h-8 rounded-full bg-on-surface text-surface hover:bg-primary hover:text-on-primary transition-colors flex items-center justify-center flex-shrink-0 cursor-pointer"
              aria-label="Submit search"
            >
              <span className="material-symbols-outlined text-base">
                search
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Navbar Dropdown Menu */}
        {isMobileMenuOpen && (
          <nav
            aria-label="Mobile navigation menu"
            className="md:hidden border-t border-outline-variant/50 bg-surface-container-lowest shadow-xl max-h-[calc(100vh-8.5rem)] overflow-y-auto"
          >
            <div className="px-gutter py-3.5 space-y-3.5">
              {/* Mobile Join Us / Account Quick Card */}
              {!authRole ? (
                <div className="rounded-2xl border border-outline-variant/50 bg-surface-container-low/70 p-3.5 space-y-3">
                  <div className="space-y-0.5">
                    <p className="text-[11px] font-bold text-primary">
                      Join Us
                    </p>
                    <p className="text-sm font-bold text-on-surface">
                      Welcome to NexusMarket!
                    </p>
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Sign in or create an account to enjoy your shopping
                      experience.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate("signin", { role: "buyer" });
                        setIsMobileMenuOpen(false);
                      }}
                      className="min-h-[42px] py-2 px-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate("signup", { role: "buyer" });
                        setIsMobileMenuOpen(false);
                      }}
                      className="min-h-[42px] py-2 px-3 rounded-xl bg-surface-container-lowest border border-outline-variant/70 hover:border-primary text-on-surface hover:text-primary text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Create Account
                    </button>
                  </div>

                  <div className="pt-2.5 border-t border-outline-variant/40 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[11px] font-semibold text-on-surface-variant">
                        Want to sell?
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate("signin", { role: "merchant" });
                          setIsMobileMenuOpen(false);
                        }}
                        className="text-[11px] font-semibold text-primary hover:underline cursor-pointer whitespace-nowrap"
                      >
                        Seller Sign In
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        onNavigate("signup", { role: "merchant" });
                        setIsMobileMenuOpen(false);
                      }}
                      className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-surface-container-lowest hover:bg-primary/5 border border-outline-variant/50 hover:border-primary/40 text-xs font-bold text-on-surface hover:text-primary transition-colors cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span className="material-symbols-outlined text-base text-secondary shrink-0">
                          storefront
                        </span>
                        <span className="truncate">Become a Seller</span>
                      </span>
                      <span className="material-symbols-outlined text-sm text-outline shrink-0">
                        arrow_forward
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low/70 p-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-on-surface truncate">
                      {authRole === "buyer"
                        ? `Hi, ${(buyerProfile?.fullName || "Buyer").split(" ")[0]}`
                        : hasCreatedStore && storeProfile?.name
                          ? storeProfile.name
                          : `Hi, ${(merchantProfile?.ownerName || "Merchant").split(" ")[0]}`}
                    </p>
                    <p className="text-[11px] text-on-surface-variant truncate">
                      {authRole === "buyer"
                        ? "Verified Buyer · Track orders & wishlist"
                        : "Merchant Workspace · Manage store & orders"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate(
                        authRole === "buyer" ? "buyer" : "merchant-dashboard",
                      );
                      setIsMobileMenuOpen(false);
                    }}
                    className="min-h-[38px] px-3 py-1.5 rounded-lg bg-primary text-on-primary text-[11px] font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {authRole === "buyer" ? "Dashboard" : "Store Hub"}
                  </button>
                </div>
              )}

              {/* Collapsible Departments Dropdown */}
              <div className="rounded-xl border border-outline-variant/50 bg-surface-container-low/50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setIsMobileDeptOpen((prev) => !prev)}
                  aria-expanded={isMobileDeptOpen}
                  className="w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 text-xs font-bold text-on-surface cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <span className="material-symbols-outlined text-base text-primary shrink-0">
                      category
                    </span>
                    <span className="truncate">Department: {department}</span>
                  </span>
                  <span
                    className={`material-symbols-outlined text-base text-outline transition-transform duration-200 shrink-0 ${
                      isMobileDeptOpen ? "rotate-180" : ""
                    }`}
                  >
                    expand_more
                  </span>
                </button>

                {isMobileDeptOpen && (
                  <div className="border-t border-outline-variant/40 bg-surface-container-lowest divide-y divide-outline-variant/25">
                    {departments.map((dept) => (
                      <button
                        key={dept}
                        type="button"
                        onClick={() => {
                          setDepartment(dept);
                          setIsMobileDeptOpen(false);
                          setIsMobileMenuOpen(false);
                          onNavigate("catalog");
                        }}
                        className={`w-full min-h-[42px] flex items-center justify-between gap-2 px-4 py-2.5 text-xs text-left transition-colors cursor-pointer ${
                          department === dept
                            ? "bg-primary/10 text-primary font-bold"
                            : "text-on-surface hover:bg-surface-container-low"
                        }`}
                      >
                        <span className="truncate">{dept}</span>
                        {department === dept && (
                          <span className="material-symbols-outlined text-sm shrink-0">
                            check
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Primary Browse Links */}
              <div className="space-y-0.5">
                <p className="px-2 pb-1 text-[11px] font-bold tracking-wide text-outline">
                  Browse Marketplace
                </p>
                {[
                  {
                    label: "All Categories",
                    icon: "grid_view",
                    screen: "catalog",
                  },
                  {
                    label: "Deals of the Week",
                    icon: "local_offer",
                    screen: "catalog",
                    note: "Up to 22% off",
                  },
                  {
                    label: "Best Sellers",
                    icon: "trending_up",
                    screen: "catalog",
                  },
                  {
                    label: "New Arrivals",
                    icon: "auto_awesome",
                    screen: "catalog",
                  },
                  {
                    label: "Verified Independent Stores",
                    icon: "verified",
                    screen: "home",
                  },
                  {
                    label: "Editorial Collections",
                    icon: "collections_bookmark",
                    screen: "product-detail",
                  },
                ].map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => {
                      onNavigate(item.screen);
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl text-xs font-medium text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-base text-outline shrink-0">
                        {item.icon}
                      </span>
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      {item.note && (
                        <span className="text-[11px] font-semibold text-secondary">
                          {item.note}
                        </span>
                      )}
                      <span className="material-symbols-outlined text-sm text-outline">
                        chevron_right
                      </span>
                    </span>
                  </button>
                ))}
              </div>

              {/* Services & Quick Actions */}
              <div className="pt-2 border-t border-outline-variant/40 space-y-0.5">
                <p className="px-2 pb-1 text-[11px] font-bold tracking-wide text-outline">
                  Services & Selling
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate("track-order");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full min-h-[44px] flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl text-xs font-medium text-on-surface hover:bg-surface-container-low hover:text-primary transition-colors text-left cursor-pointer"
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span className="material-symbols-outlined text-base text-secondary shrink-0">
                      support_agent
                    </span>
                    <span className="truncate">
                      Track Order & Customer Service
                    </span>
                  </span>
                  <span className="material-symbols-outlined text-sm text-outline shrink-0">
                    chevron_right
                  </span>
                </button>

                {authRole === "merchant" ? (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("merchant-dashboard");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-primary hover:bg-primary/5 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-base text-primary shrink-0">
                        storefront
                      </span>
                      <span className="truncate">
                        Seller Hub & Store Manager
                      </span>
                    </span>
                    <span className="material-symbols-outlined text-sm shrink-0">
                      chevron_right
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate("signup", { role: "merchant" });
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full min-h-[44px] flex items-center justify-between gap-3 px-2.5 py-2.5 rounded-xl text-xs font-semibold text-primary hover:bg-primary/5 transition-colors text-left cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <span className="material-symbols-outlined text-base text-primary shrink-0">
                        storefront
                      </span>
                      <span className="truncate">
                        Want to sell? Become a Seller
                      </span>
                    </span>
                    <span className="material-symbols-outlined text-sm shrink-0">
                      chevron_right
                    </span>
                  </button>
                )}
              </div>

              {/* Mobile Preferences Footer */}
              <div className="pt-2.5 border-t border-outline-variant/40 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={onToggleTheme}
                  className="min-h-[42px] flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base shrink-0">
                    {isDark ? "light_mode" : "dark_mode"}
                  </span>
                  <span>{isDark ? "Light Theme" : "Dark Theme"}</span>
                </button>

                <button
                  type="button"
                  onClick={onToggleCurrency}
                  className="min-h-[42px] flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-surface-container-low hover:bg-surface-container text-xs font-semibold text-on-surface transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base shrink-0">
                    sync_alt
                  </span>
                  <span>{currency === "BDT" ? "BDT (৳)" : "USD ($)"}</span>
                </button>
              </div>
            </div>
          </nav>
        )}

        {/* 3. Desktop Secondary Sub-Navigation Bar (sticky on md+) */}
        <nav className="hidden md:block bg-surface-container-lowest border-t border-outline-variant/30 transition-colors duration-200">
          {secondaryLinks}
        </nav>
      </header>
    </div>
  );
};

export default Navbar;
