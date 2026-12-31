import { useState, useMemo, useEffect } from "react";
import axios from "axios";

const SELLER_TYPE_META = {
  "Registered Business": {
    label: "Registered Business / SME",
    icon: "business_center",
  },
  "Individual Maker": {
    label: "Individual Seller / Maker",
    icon: "person",
  },
  "Official Brand": {
    label: "Official Brand / Manufacturer",
    icon: "verified",
  },
  "Authorized Distributor": {
    label: "Authorized Distributor",
    icon: "local_shipping",
  },
};

const NOTIFICATION_OPTIONS = [
  {
    key: "newOrders",
    icon: "shopping_bag",
    title: "New Customer Orders",
    channel: "Instant Push · Email · SMS",
    desc: "Real-time alerts when buyers complete checkout on your store.",
  },
  {
    key: "lowStockAlerts",
    icon: "inventory_2",
    title: "Low Stock Threshold Alerts",
    channel: "Dashboard · Daily Digest",
    desc: "Notify when active SKU inventory drops to 10 units or fewer.",
  },
  {
    key: "customerReviews",
    icon: "star",
    title: "Customer Reviews & Ratings",
    channel: "Email",
    desc: "Alerts whenever a verified buyer leaves product feedback.",
  },
  {
    key: "payoutSettlements",
    icon: "account_balance_wallet",
    title: "Payout Settlements",
    channel: "Email · SMS",
    desc: "Confirmations for bank withdrawals and cleared settlement batches.",
  },
  {
    key: "marketingUpdates",
    icon: "campaign",
    title: "NexusMarket Campaigns",
    channel: "Weekly Digest",
    desc: "Invitations to seasonal flash drops and featured seller spotlights.",
  },
];

const SETTING_TABS = [
  {
    id: "all",
    label: "All Settings",
    shortLabel: "All",
    icon: "tune",
    desc: "Overview",
  },
  {
    id: "account",
    label: "Account Profile",
    shortLabel: "Profile",
    icon: "person",
    desc: "Identity & contact",
  },
  {
    id: "security",
    label: "Password",
    shortLabel: "Password",
    icon: "lock_reset",
    desc: "Sign-in security",
  },
  {
    id: "notifications",
    label: "Notifications",
    shortLabel: "Alerts",
    icon: "notifications",
    desc: "Email & SMS alerts",
  },
];

const API_URL = "http://localhost:3000";

export const MerchantSettingsView = ({
  settings,
  application = {},
  sellerType,
  onSaveSettings,
  requestedTab,
  requestedTabNonce,
}) => {
  const [activeTab, setActiveTab] = useState(requestedTab || "all");

  // console.log(settings.documents.ownerPhotoUrl);

  useEffect(() => {
    if (requestedTabNonce && requestedTab) {
      setActiveTab(requestedTab);
    }
  }, [requestedTabNonce, requestedTab]);

  const resolvedSellerTypeKey =
    application?.sellerType ||
    sellerType ||
    settings?.sellerType ||
    "Registered Business";
  const sellerTypeMeta = SELLER_TYPE_META[resolvedSellerTypeKey] || {
    label: resolvedSellerTypeKey,
    icon: "storefront",
  };
  const resolvedEmail = application?.email || settings?.email || "";
  const resolvedApplicationId = application?.applicationId || "";

  const [personal, setPersonal] = useState({
    ownerName: settings?.ownerName || application?.ownerName || "",
    email: resolvedEmail,
    phone: settings?.phone || application?.phone || "",
  });
  const [personalErrors, setPersonalErrors] = useState({});

  const [notifications, setNotifications] = useState({
    ...(settings?.notifications || {}),
  });
  const [security, setSecurity] = useState({ ...(settings || {}) });

  // console.log("Security:", security)

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const savedOwnerName = settings?.ownerName || application?.ownerName || "";
  const savedPhone = settings?.phone || application?.phone || "";

  const isPersonalDirty =
    personal.ownerName.trim() !== savedOwnerName.trim() ||
    personal.phone.trim() !== savedPhone.trim();

  const hasPasswordDraft =
    passwords.current.length > 0 ||
    passwords.next.length > 0 ||
    passwords.confirm.length > 0;

  const passwordChecks = useMemo(() => {
    const val = passwords.next;
    return [
      { label: "At least 8 characters", met: val.length >= 8 },
      {
        label: "Uppercase & lowercase letter",
        met: /[a-z]/.test(val) && /[A-Z]/.test(val),
      },
      { label: "Number or special character", met: /[\d\W_]/.test(val) },
      {
        label: "Matches confirmation",
        met: val.length > 0 && val === passwords.confirm,
      },
    ];
  }, [passwords.next, passwords.confirm]);

  const strengthLevel = useMemo(() => {
    if (!passwords.next) {
      return {
        score: 0,
        label: "Not set",
        tone: "text-on-surface-variant",
        bar: "bg-outline-variant/40",
      };
    }
    const passed =
      passwordChecks.slice(0, 3).filter((c) => c.met).length +
      (passwords.next.length >= 12 ? 1 : 0);
    if (passed <= 1)
      return { score: 1, label: "Weak", tone: "text-error", bar: "bg-error" };
    if (passed === 2) {
      return {
        score: 2,
        label: "Fair",
        tone: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
      };
    }
    if (passed === 3)
      return {
        score: 3,
        label: "Good",
        tone: "text-primary",
        bar: "bg-primary",
      };
    return {
      score: 4,
      label: "Strong",
      tone: "text-emerald-600 dark:text-emerald-400",
      bar: "bg-emerald-500",
    };
  }, [passwords.next, passwordChecks]);

  const enabledNotificationCount = NOTIFICATION_OPTIONS.filter((opt) =>
    Boolean(notifications[opt.key]),
  ).length;

  const ownerInitials =
    (personal.ownerName || "Merchant")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "M";

  const updatePersonalField = (field, value) => {
    setPersonal((prev) => ({ ...prev, [field]: value }));
    if (personalErrors[field]) {
      setPersonalErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleResetPersonal = () => {
    setPersonal({
      ownerName: savedOwnerName,
      email: resolvedEmail,
      phone: savedPhone,
    });
    setPersonalErrors({});
  };

  const handleSavePersonal = (e) => {
    e.preventDefault();
    const nextErrors = {};

    // Name
    if (!personal.ownerName.trim() || personal.ownerName.trim().length < 4) {
      nextErrors.ownerName = "Enter your full name (at least 4 characters).";
    } else if (
      !/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(personal.ownerName.trim())
    ) {
      nextErrors.ownerName =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    const cleanPhone = personal.phone.replace(/[\s-]/g, "");
    if (!cleanPhone) {
      nextErrors.phone = "Mobile number is required.";
    } else if (!/^(?:\+?880|0)1[3-9]\d{8}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid mobile number (e.g. 01712345678).";
    }

    setPersonalErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanedPersonal = {
      ownerName: personal.ownerName.trim(),
      email: resolvedEmail,
      phone: personal.phone.trim(),
      sellerType: resolvedSellerTypeKey,
    };
    setPersonal((prev) => ({ ...prev, ...cleanedPersonal }));
    onSaveSettings(
      {
        ...settings,
        ...cleanedPersonal,
        notifications,
        security,
      },
      "Personal information updated.",
    );
  };

  // Handle Password Change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    // Validate current password
    if (!passwords.current.trim()) {
      setPasswordError("Enter your current password to verify this change.");
      return;
    }

    // Validate new password
    if (passwords.next.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    } else if (!/[A-Z]/.test(passwords.next)) {
      setPasswordError(
        "New password must contain at least one uppercase letter.",
      );
      return;
    } else if (!/[a-z]/.test(passwords.next)) {
      setPasswordError(
        "New password must contain at least one lowercase letter.",
      );
      return;
    } else if (!/[\d\W_]/.test(passwords.next)) {
      setPasswordError(
        "New password must contain at least one number or special character.",
      );
      return;
    }

    // Confirm password
    if (passwords.next !== passwords.confirm) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    // Prevent same password
    if (passwords.current === passwords.next) {
      setPasswordError(
        "New password must be different from your current password.",
      );
      return;
    }

    try {
      setPasswordError("");

      const token = localStorage.getItem("token");

      const response = await axios.patch(
        "http://localhost:3000/api/merchant/profile/password",
        {
          currentPassword: passwords.current,
          newPassword: passwords.next,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      // console.log("Response: ", response.data)

      // Update security information after API success
      const updatedSecurity = {
        ...security,
        lastPasswordUpdate: "Just now",
      };

      setSecurity(updatedSecurity);

      // Clear password fields
      setPasswords({
        current: "",
        next: "",
        confirm: "",
      });

      // Save settings
      onSaveSettings(
        {
          ...settings,
          ownerName: personal.ownerName,
          email: resolvedEmail,
          phone: personal.phone,
          sellerType: resolvedSellerTypeKey,
          notifications,
          security: updatedSecurity,
        },
        response.data.message || "Merchant account password updated.",
      );
    } catch (error) {
      // console.log("error: ",error)

      setPasswordError(
        error.response?.data?.message ||
          "Unable to update your password. Please try again.",
      );
    }
  };

  const handleToggleNotification = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    onSaveSettings(
      {
        ...settings,
        ownerName: personal.ownerName,
        email: resolvedEmail,
        phone: personal.phone,
        sellerType: resolvedSellerTypeKey,
        notifications: updated,
        security,
      },
      "Notification preferences saved.",
    );
  };

  const handleApplyNotificationPreset = (mode) => {
    const updated =
      mode === "all"
        ? {
            newOrders: true,
            lowStockAlerts: true,
            customerReviews: true,
            payoutSettlements: true,
            marketingUpdates: true,
          }
        : {
            newOrders: true,
            lowStockAlerts: true,
            customerReviews: false,
            payoutSettlements: true,
            marketingUpdates: false,
          };
    setNotifications(updated);
    onSaveSettings(
      {
        ...settings,
        ownerName: personal.ownerName,
        email: resolvedEmail,
        phone: personal.phone,
        sellerType: resolvedSellerTypeKey,
        notifications: updated,
        security,
      },
      mode === "all"
        ? "All merchant notifications enabled."
        : "Switched to essential order & payout alerts only.",
    );
  };

  const showAccount = activeTab === "all" || activeTab === "account";
  const showSecurity = activeTab === "all" || activeTab === "security";
  const showNotifications =
    activeTab === "all" || activeTab === "notifications";

  const isAllEnabled = enabledNotificationCount === NOTIFICATION_OPTIONS.length;
  const isEssentialOnly =
    Boolean(notifications.newOrders) &&
    Boolean(notifications.lowStockAlerts) &&
    !notifications.customerReviews &&
    Boolean(notifications.payoutSettlements) &&
    !notifications.marketingUpdates;

  // console.log(`${API_URL}/${settings.documents.ownerPhotoUrl}`);

  return (
    <div className="flex flex-col gap-6 text-xs">
      {/* Merchant Account Summary Strip */}
      <section
        aria-label="Merchant account overview"
        className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl">
              {/* {ownerInitials} */}
              <img
                src={`${API_URL}/${settings.documents.ownerPhotoUrl}`}
                alt="Owner Profile"
                className="w-full h-full rounded-2xl object-cover object-center"
              />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
                <h2 className="text-base sm:text-lg font-bold text-on-surface tracking-tight truncate">
                  {personal.ownerName || "Merchant Administrator"}
                </h2>
                <span
                  aria-hidden="true"
                  className="text-outline hidden sm:inline"
                >
                  ·
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
                  <span className="material-symbols-outlined text-[15px] shrink-0">
                    {sellerTypeMeta.icon}
                  </span>
                  <span>{sellerTypeMeta.label}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-on-surface-variant">
                {resolvedEmail && (
                  <span className="truncate">{resolvedEmail}</span>
                )}
                {resolvedEmail && personal.phone && (
                  <span aria-hidden="true" className="text-outline">
                    ·
                  </span>
                )}
                {personal.phone && (
                  <span className="font-mono tabular-nums">
                    {personal.phone}
                  </span>
                )}
                {resolvedApplicationId && (
                  <>
                    <span aria-hidden="true" className="text-outline">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">
                      ID {resolvedApplicationId}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-outline-variant/50 md:pl-6 flex items-center gap-6 sm:gap-8 shrink-0">
            <div>
              <span className="block text-[11px] text-on-surface-variant">
                Alert Channels
              </span>
              <p className="mt-0.5 text-sm font-bold font-mono tabular-nums text-on-surface">
                {enabledNotificationCount}/{NOTIFICATION_OPTIONS.length} active
              </p>
            </div>
            <div>
              <span className="block text-[11px] text-on-surface-variant">
                Password Updated
              </span>
              <p className="mt-0.5 text-sm font-bold font-mono tabular-nums text-on-surface">
                {security.updatedAt || "—"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Responsive Settings Layout: Sidebar Nav + Split-Row Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-[224px_minmax(0,1fr)] gap-5 lg:gap-6 items-start">
        {/* Desktop Vertical Navigation Rail */}
        <nav
          aria-label="Settings sections"
          className="hidden lg:flex flex-col gap-1 lg:sticky lg:top-6 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-2"
        >
          {SETTING_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full px-3 py-2.5 rounded-xl text-left transition-colors flex items-center gap-3 cursor-pointer ${
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[19px] shrink-0">
                  {tab.icon}
                </span>
                <div className="min-w-0 flex-1">
                  <span
                    className={`block text-[13px] truncate ${
                      isActive ? "font-semibold" : "font-medium"
                    }`}
                  >
                    {tab.label}
                  </span>
                  <span
                    className={`block text-[11px] truncate ${
                      isActive ? "text-primary/80" : "text-on-surface-variant"
                    }`}
                  >
                    {tab.desc}
                  </span>
                </div>
                {isActive && (
                  <span className="material-symbols-outlined text-[16px] shrink-0">
                    chevron_right
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile / Tablet Underline Tab Bar */}
        <div
          role="tablist"
          aria-label="Filter settings sections"
          className="lg:hidden flex items-center gap-1 border-b border-outline-variant/60 overflow-x-auto"
        >
          {SETTING_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-3.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border-b-2 cursor-pointer -mb-px ${
                  isActive
                    ? "border-primary text-primary font-semibold"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-[16px] shrink-0">
                  {tab.icon}
                </span>
                <span>{tab.shortLabel}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Content Sheet with Hairline Split Rows */}
        <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl divide-y divide-outline-variant/50 overflow-hidden">
          {/* SECTION 1: ACCOUNT PROFILE */}
          {showAccount && (
            <form
              noValidate
              onSubmit={handleSavePersonal}
              className="p-5 sm:p-7 grid grid-cols-1 xl:grid-cols-[minmax(200px,260px)_minmax(0,1fr)] gap-6 xl:gap-10"
            >
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-[15px] font-bold text-on-surface tracking-tight">
                  Account Profile
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Manage your primary administrator contact details. Your
                  registered seller account type and sign-in email are locked to
                  keep verification records consistent.
                </p>
                {isPersonalDirty && (
                  <p className="pt-1.5 text-[11px] font-semibold text-amber-600 dark:text-amber-400">
                    Unsaved changes pending
                  </p>
                )}
              </div>

              <div className="space-y-5 min-w-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <label
                      htmlFor="merchant-owner-name"
                      className="block text-xs font-medium text-on-surface mb-1.5"
                    >
                      Full Name <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-[18px] pointer-events-none">
                        person
                      </span>
                      <input
                        id="merchant-owner-name"
                        type="text"
                        value={personal.ownerName}
                        aria-invalid={Boolean(personalErrors.ownerName)}
                        onChange={(e) =>
                          updatePersonalField("ownerName", e.target.value)
                        }
                        placeholder="Tanvir Ahmed"
                        className={`w-full h-11 sm:h-10 pl-10 pr-3 rounded-xl text-xs text-on-surface focus:outline-none focus:ring-2 transition-colors border ${
                          personalErrors.ownerName
                            ? "bg-error/[0.04] border-error focus:ring-error/30"
                            : "bg-surface-container-low border-outline-variant/70 focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                    </div>
                    {personalErrors.ownerName && (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                      >
                        <span className="material-symbols-outlined text-[14px] shrink-0">
                          error
                        </span>
                        <span>{personalErrors.ownerName}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="merchant-mobile-phone"
                      className="block text-xs font-medium text-on-surface mb-1.5"
                    >
                      Mobile Phone <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-[18px] pointer-events-none">
                        call
                      </span>
                      <input
                        id="merchant-mobile-phone"
                        type="tel"
                        value={personal.phone}
                        aria-invalid={Boolean(personalErrors.phone)}
                        onChange={(e) =>
                          updatePersonalField("phone", e.target.value)
                        }
                        placeholder="+880 1711-904820"
                        className={`w-full h-11 sm:h-10 pl-10 pr-3 rounded-xl text-xs text-on-surface font-mono tabular-nums focus:outline-none focus:ring-2 transition-colors border ${
                          personalErrors.phone
                            ? "bg-error/[0.04] border-error focus:ring-error/30"
                            : "bg-surface-container-low border-outline-variant/70 focus:border-primary focus:ring-primary/20"
                        }`}
                      />
                    </div>
                    {personalErrors.phone && (
                      <p
                        role="alert"
                        className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-error"
                      >
                        <span className="material-symbols-outlined text-[14px] shrink-0">
                          error
                        </span>
                        <span>{personalErrors.phone}</span>
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="merchant-seller-account-type"
                        className="block text-xs font-medium text-on-surface"
                      >
                        Seller Account Type
                      </label>
                      <span className="text-[11px] text-on-surface-variant">
                        Registered
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-primary text-[18px] pointer-events-none">
                        {sellerTypeMeta.icon}
                      </span>
                      <input
                        id="merchant-seller-account-type"
                        type="text"
                        value={sellerTypeMeta.label}
                        readOnly
                        disabled
                        aria-readonly="true"
                        className="w-full h-11 sm:h-10 pl-10 pr-9 rounded-xl bg-surface-container-low/60 border border-outline-variant/50 text-xs font-medium text-on-surface cursor-not-allowed select-none"
                      />
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined absolute right-3 text-outline text-[16px] pointer-events-none"
                      >
                        lock
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-on-surface-variant">
                      Set during merchant registration.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="merchant-account-email"
                        className="block text-xs font-medium text-on-surface"
                      >
                        Account Email
                      </label>
                      <span className="text-[11px] text-on-surface-variant">
                        Verified
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-[18px] pointer-events-none">
                        mail
                      </span>
                      <input
                        id="merchant-account-email"
                        type="email"
                        value={resolvedEmail}
                        readOnly
                        disabled
                        aria-readonly="true"
                        className="w-full h-11 sm:h-10 pl-10 pr-9 rounded-xl bg-surface-container-low/60 border border-outline-variant/50 text-xs text-on-surface-variant cursor-not-allowed select-none"
                      />
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined absolute right-3 text-outline text-[16px] pointer-events-none"
                      >
                        lock
                      </span>
                    </div>
                    <p className="mt-1.5 text-[11px] text-on-surface-variant">
                      Used for login and verification notices.
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-outline-variant/40 flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-3">
                  <span className="text-[11px] text-on-surface-variant">
                    {isPersonalDirty
                      ? "Review your edits and save to apply."
                      : "Profile details are up to date."}
                  </span>
                  <div className="flex items-center justify-end gap-2.5 shrink-0">
                    {isPersonalDirty && (
                      <button
                        type="button"
                        onClick={handleResetPersonal}
                        className="min-h-[40px] sm:min-h-[36px] px-4 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Discard
                      </button>
                    )}
                    <button
                      type="submit"
                      className="min-h-[40px] sm:min-h-[36px] px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="material-symbols-outlined text-[16px]">
                        save
                      </span>
                      <span>Save Changes</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          )}

          {/* SECTION 2: PASSWORD & SECURITY */}
          {showSecurity && (
            <form
              noValidate
              onSubmit={handlePasswordSubmit}
              className="p-5 sm:p-7 grid grid-cols-1 xl:grid-cols-[minmax(200px,260px)_minmax(0,1fr)] gap-6 xl:gap-10"
            >
              <div className="space-y-1.5">
                <h3 className="text-sm sm:text-[15px] font-bold text-on-surface tracking-tight">
                  Password & Security
                </h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Use a strong, unique password to protect your storefront,
                  inventory, and payout controls.
                </p>
                <p className="pt-1 text-[11px] text-on-surface-variant font-mono tabular-nums">
                  Last updated · {security.updatedAt || "—"}
                </p>
              </div>

              <div className="space-y-5 min-w-0">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-xs font-medium text-on-surface-variant">
                    Change sign-in password
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="min-h-[34px] px-3 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-medium text-on-surface hover:text-primary cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span className="material-symbols-outlined text-[15px]">
                      {showPasswords ? "visibility_off" : "visibility"}
                    </span>
                    <span>
                      {showPasswords ? "Hide Passwords" : "Show Passwords"}
                    </span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="merchant-current-password"
                    className="block text-xs font-medium text-on-surface mb-1.5"
                  >
                    Current Password <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-[18px] pointer-events-none">
                      key
                    </span>
                    <input
                      id="merchant-current-password"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.current}
                      onChange={(e) => {
                        setPasswords({ ...passwords, current: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Enter current password"
                      autoComplete="current-password"
                      className="w-full h-11 sm:h-10 pl-10 pr-3 bg-surface-container-low border border-outline-variant/70 focus:border-primary rounded-xl text-xs text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="merchant-new-password"
                      className="block text-xs font-medium text-on-surface mb-1.5"
                    >
                      New Password <span className="text-error">*</span>
                    </label>
                    <input
                      id="merchant-new-password"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.next}
                      onChange={(e) => {
                        setPasswords({ ...passwords, next: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Min. 8 characters"
                      autoComplete="new-password"
                      className="w-full h-11 sm:h-10 px-3 bg-surface-container-low border border-outline-variant/70 focus:border-primary rounded-xl text-xs text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="merchant-confirm-password"
                      className="block text-xs font-medium text-on-surface mb-1.5"
                    >
                      Confirm New Password <span className="text-error">*</span>
                    </label>
                    <input
                      id="merchant-confirm-password"
                      type={showPasswords ? "text" : "password"}
                      value={passwords.confirm}
                      onChange={(e) => {
                        setPasswords({ ...passwords, confirm: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Repeat new password"
                      autoComplete="new-password"
                      className="w-full h-11 sm:h-10 px-3 bg-surface-container-low border border-outline-variant/70 focus:border-primary rounded-xl text-xs text-on-surface font-mono focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                    />
                  </div>
                </div>

                {/* Strength Meter & Live Checklist */}
                <div className="space-y-3 pt-1">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-on-surface-variant font-medium">
                        Password strength
                      </span>
                      <span className={`font-semibold ${strengthLevel.tone}`}>
                        {strengthLevel.label}
                      </span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map((step) => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-colors ${
                            strengthLevel.score >= step
                              ? strengthLevel.bar
                              : "bg-surface-container-low border border-outline-variant/40"
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5">
                    {passwordChecks.map((check) => (
                      <div
                        key={check.label}
                        className={`flex items-center gap-1.5 text-[11px] ${
                          check.met
                            ? "text-emerald-600 dark:text-emerald-400 font-medium"
                            : "text-on-surface-variant"
                        }`}
                      >
                        <span className="material-symbols-outlined text-[15px] shrink-0">
                          {check.met
                            ? "check_circle"
                            : "radio_button_unchecked"}
                        </span>
                        <span>{check.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {passwordError && (
                  <p
                    role="alert"
                    className="text-xs text-error font-medium flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[16px] shrink-0">
                      error
                    </span>
                    <span>{passwordError}</span>
                  </p>
                )}

                <div className="pt-4 border-t border-outline-variant/40 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
                  {hasPasswordDraft && (
                    <button
                      type="button"
                      onClick={() => {
                        setPasswords({ current: "", next: "", confirm: "" });
                        setPasswordError("");
                      }}
                      className="min-h-[40px] sm:min-h-[36px] px-4 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    className="min-h-[40px] sm:min-h-[36px] px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[16px]">
                      lock_reset
                    </span>
                    <span>Update Password</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* SECTION 3: NOTIFICATIONS */}
          {showNotifications && (
            <section className="p-5 sm:p-7 grid grid-cols-1 xl:grid-cols-[minmax(200px,260px)_minmax(0,1fr)] gap-6 xl:gap-10">
              <div className="space-y-3">
                <div className="space-y-1.5">
                  <h3 className="text-sm sm:text-[15px] font-bold text-on-surface tracking-tight">
                    Notifications
                  </h3>
                  <p className="text-xs text-on-surface-variant leading-relaxed">
                    Choose which store events trigger push, email, or SMS
                    updates.
                  </p>
                  <p className="pt-0.5 text-[11px] font-mono tabular-nums text-on-surface-variant">
                    {enabledNotificationCount} of {NOTIFICATION_OPTIONS.length}{" "}
                    active
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleApplyNotificationPreset("all")}
                    className={`min-h-[34px] px-3 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isAllEnabled
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-outline-variant/70 text-on-surface hover:border-primary hover:text-primary"
                    }`}
                  >
                    Enable All
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyNotificationPreset("essential")}
                    className={`min-h-[34px] px-3 rounded-lg border text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isEssentialOnly
                        ? "border-primary bg-primary/10 text-primary font-semibold"
                        : "border-outline-variant/70 text-on-surface hover:border-primary hover:text-primary"
                    }`}
                  >
                    Essential Only
                  </button>
                </div>
              </div>

              <div className="divide-y divide-outline-variant/45 min-w-0">
                {NOTIFICATION_OPTIONS.map((item) => {
                  const enabled = Boolean(notifications[item.key]);
                  return (
                    <div
                      key={item.key}
                      className="py-4 first:pt-0 last:pb-0 flex items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                            enabled
                              ? "bg-primary/10 text-primary"
                              : "bg-surface-container-low text-outline"
                          }`}
                        >
                          <span className="material-symbols-outlined text-[18px]">
                            {item.icon}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                            <p className="text-[13px] font-semibold text-on-surface">
                              {item.title}
                            </p>
                            <span aria-hidden="true" className="text-outline">
                              ·
                            </span>
                            <span className="text-[11px] text-on-surface-variant">
                              {item.channel}
                            </span>
                          </div>
                          <p className="text-xs text-on-surface-variant mt-0.5 leading-relaxed">
                            {item.desc}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        role="switch"
                        aria-label={item.title}
                        aria-checked={enabled}
                        onClick={() => handleToggleNotification(item.key)}
                        className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer mt-0.5 sm:mt-0 ${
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
          )}
        </div>
      </div>
    </div>
  );
};
