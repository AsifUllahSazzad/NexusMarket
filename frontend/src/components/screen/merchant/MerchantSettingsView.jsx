import { useState, useMemo, useEffect } from "react";

export const MerchantSettingsView = ({
  settings,
  onSaveSettings,
  onSavePassword,
}) => {
  const [activeTab, setActiveTab] = useState("all");

  // console.log("MerchantSettingsView: ", settings);

  const roleType =
    settings.role.charAt(0).toUpperCase() + settings.role.slice(1);

  const [personal, setPersonal] = useState({
    ownerName: settings.owner_name || "",
    role: roleType || "",
    email: settings.email || "",
    phone: settings.phone || "",
  });

  const [personalErrors, setPersonalErrors] = useState({});

  const [notifications, setNotifications] = useState({
    ...settings.notifications,
  });
  const [security, setSecurity] = useState({ ...settings.security });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  const isPersonalDirty =
    personal.ownerName.trim() !== (settings.owner_name || "").trim() ||
    personal.phone.trim() !== (settings.phone || "").trim();

  useEffect(() => {
    setPersonal({
      ownerName: settings.owner_name || "",
      role: settings.role
        ? settings.role.charAt(0).toUpperCase() + settings.role.slice(1)
        : "",
      email: settings.email || "",
      phone: settings.phone || "",
    });
  }, [settings.owner_name, settings.role, settings.email, settings.phone]);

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
    if (!passwords.next)
      return {
        score: 0,
        label: "Not set",
        tone: "text-on-surface-variant",
        bar: "bg-outline-variant/40",
      };
    const passed =
      passwordChecks.slice(0, 3).filter((c) => c.met).length +
      (passwords.next.length >= 12 ? 1 : 0);
    if (passed <= 1)
      return { score: 1, label: "Weak", tone: "text-error", bar: "bg-error" };
    if (passed === 2)
      return {
        score: 2,
        label: "Fair",
        tone: "text-amber-600 dark:text-amber-400",
        bar: "bg-amber-500",
      };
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

  const enabledNotificationCount =
    Object.values(notifications).filter(Boolean).length;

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
      ownerName: settings.owner_name || "",
      role: roleType || "",
      email: settings.email || "",
      phone: settings.phone || "",
    });
    setPersonalErrors({});
  };

  // Phone Normalization and Validation for Bangladesh numbers
  function normalizeBDPhone(phone) {
    // remove spaces, dashes, parentheses
    let v = String(phone).replace(/[\s\-()]/g, "");

    // strip country code: +880 or 880
    if (v.startsWith("+880")) v = v.slice(4);
    else if (v.startsWith("880")) v = v.slice(3);

    // add leading 0 if missing
    if (!v.startsWith("0")) v = "0" + v;

    // valid BD mobile: 01 + [3-9] + 8 digits = 11 digits
    return /^01[3-9]\d{8}$/.test(v) ? v : null;
  }

  // Validate and save personal information
  const handleSavePersonal = (e) => {
    e.preventDefault();
    const nextErrors = {};

    console.log(personal.ownerName);

    // Name
    const name = personal.ownerName.trim();
    if (name) {
      if (name.length < 4) {
        nextErrors.ownerName = "Enter your full name (at least 4 characters).";
      } else if (!/^[A-Za-z\s]+$/.test(name)) {
        nextErrors.ownerName = "Name can only contain letters and spaces";
      }
    }

    // Phone
    const cleanPhone = personal.phone.trim();
    if (cleanPhone) {
      const normalizedPhone = normalizeBDPhone(cleanPhone);

      if (!normalizedPhone) {
        nextErrors.phone = "Enter a valid Bangladesh phone number";
      }
    }

    setPersonalErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const cleanedPersonal = {
      owner_name: personal.ownerName.trim(),
      role: roleType || personal.role,
      email: settings.email || personal.email,
      phone: personal.phone.trim(),
    };

    onSaveSettings(cleanedPersonal, "Personal information updated.");
  };

  // Validate and save password change
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    if (!passwords.current.trim()) {
      setPasswordError("Enter your current password.");
      return;
    }

    if (passwords.next.length < 8) {
      setPasswordError("Password must be at least 8 characters.");
      return;
    }

    if (
      !/[A-Z]/.test(passwords.next) ||
      !/[a-z]/.test(passwords.next) ||
      !/[0-9]/.test(passwords.next)
    ) {
      setPasswordError(
        "Password must contain uppercase, lowercase and a number.",
      );
      return;
    }

    if (passwords.next !== passwords.confirm) {
      setPasswordError("New passwords do not match.");
      return;
    }

    try {
      setPasswordError("");

      const result = await onSavePassword({
        currentPassword: passwords.current,
        newPassword: passwords.next,
        confirmPassword: passwords.confirm,
      });

      setSecurity((prev) => ({
        ...prev,
        lastPasswordUpdate: result.passwordChangedAt,
      }));

      setPasswords({
        current: "",
        next: "",
        confirm: "",
      });
    } catch (error) {
      setPasswordError(
        error.response?.data?.errors?.[0]?.message ||
          error.response?.data?.message ||
          error.message ||
          "Unable to update password.",
      );
    }
  };

  const handleToggleNotification = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    onSaveSettings(
      { ...settings, ...personal, notifications: updated, security },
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
      { ...settings, ...personal, notifications: updated, security },
      mode === "all"
        ? "All merchant notifications enabled."
        : "Switched to essential order & payout alerts only.",
    );
  };

  const notificationOptions = [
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

  const settingTabs = [
    { id: "all", label: "All Settings", icon: "tune" },
    { id: "account", label: "Account Profile", icon: "person" },
    { id: "security", label: "Password", icon: "lock_reset" },
    { id: "notifications", label: "Notifications", icon: "notifications" },
  ];

  const showAccount = activeTab === "all" || activeTab === "account";
  const showSecurity = activeTab === "all" || activeTab === "security";
  const showNotifications =
    activeTab === "all" || activeTab === "notifications";

  return (
    <div className="flex flex-col gap-6 text-xs">
      {/* Account Overview Header & Section Filter Bar */}
      <section
        aria-label="Merchant account overview"
        className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 flex flex-col gap-5"
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-14 h-14 rounded-2xl bg-primary text-on-primary flex items-center justify-center font-bold text-lg tracking-tight shrink-0 shadow-xs">
              {ownerInitials}
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                <h2 className="text-lg font-bold text-on-surface truncate">
                  {personal.ownerName || "Merchant Administrator"}
                </h2>
                <span aria-hidden="true" className="text-outline">
                  ·
                </span>
                <span className="text-xs font-medium text-primary">
                  {personal.role || "Store Owner"}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-on-surface-variant">
                <span className="truncate">{personal.email}</span>
                <span aria-hidden="true" className="text-outline">
                  ·
                </span>
                <span className="font-mono tabular-nums">{personal.phone}</span>
              </div>
            </div>
          </div>

          <div className="pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-outline-variant/40 lg:pl-6 shrink-0">
            <div>
              <span className="text-[11px] text-on-surface-variant block">
                Alert Channels
              </span>
              <p className="mt-0.5 text-sm font-bold font-mono tabular-nums text-on-surface">
                {enabledNotificationCount}/{notificationOptions.length} On
              </p>
            </div>
          </div>
        </div>

        {/* Interactive Workspace Focus Tabs */}
        <div className="pt-4 border-t border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div
            className="flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl overflow-x-auto no-scrollbar"
            role="tablist"
            aria-label="Filter settings sections"
          >
            {settingTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                    isActive
                      ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">
                    {tab.icon}
                  </span>
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <span className="text-[11px] text-on-surface-variant font-mono tabular-nums shrink-0">
            Last password update · {security.lastPasswordUpdate}
          </span>
        </div>
      </section>

      {/* Main Two-Column Settings Workspace */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Column: Account Profile & Password Management */}
        {(showAccount || showSecurity) && (
          <div
            className={`flex flex-col gap-6 ${
              showNotifications ? "xl:col-span-6" : "xl:col-span-12"
            }`}
          >
            {showAccount && (
              <form
                noValidate
                onSubmit={handleSavePersonal}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 space-y-5"
              >
                <div className="pb-3.5 border-b border-outline-variant/40 flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-on-surface">
                      Personal Information
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Primary store administrator contact and settlement
                      authority
                    </p>
                  </div>
                  {isPersonalDirty && (
                    <span className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 shrink-0">
                      Unsaved changes
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <label className="block font-medium text-on-surface mb-1.5">
                      Full Name <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        person
                      </span>
                      <input
                        type="text"
                        value={personal.ownerName}
                        aria-invalid={Boolean(personalErrors.ownerName)}
                        onChange={(e) =>
                          updatePersonalField("ownerName", e.target.value)
                        }
                        placeholder="Tanvir Ahmed"
                        className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface focus:outline-none focus:ring-1 border ${
                          personalErrors.ownerName
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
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
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block font-medium text-on-surface">
                        Account Type (Role / Title)
                      </label>
                      <span className="text-[11px] text-on-surface-variant">
                        Locked
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        badge
                      </span>
                      <input
                        type="text"
                        value={roleType || personal.role}
                        readOnly
                        disabled
                        aria-readonly="true"
                        className="w-full h-10 pl-9 pr-9 rounded-xl bg-surface-container-low/50 border border-outline-variant/40 text-on-surface-variant cursor-not-allowed select-none"
                      />
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined absolute right-3 text-outline text-sm pointer-events-none"
                      >
                        lock
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label className="block font-medium text-on-surface">
                        Account Email
                      </label>
                      <span className="text-[11px] text-on-surface-variant">
                        Verified · Fixed
                      </span>
                    </div>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        mail
                      </span>
                      <input
                        type="email"
                        value={settings.email || personal.email}
                        readOnly
                        disabled
                        aria-readonly="true"
                        className="w-full h-10 pl-9 pr-9 rounded-xl bg-surface-container-low/50 border border-outline-variant/40 text-on-surface-variant cursor-not-allowed select-none"
                      />
                      <span
                        aria-hidden="true"
                        className="material-symbols-outlined absolute right-3 text-outline text-sm pointer-events-none"
                      >
                        lock
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block font-medium text-on-surface mb-1.5">
                      Mobile Phone <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        call
                      </span>
                      <input
                        type="tel"
                        value={personal.phone}
                        aria-invalid={Boolean(personalErrors.phone)}
                        onChange={(e) =>
                          updatePersonalField("phone", e.target.value)
                        }
                        placeholder="+880 1711-904820"
                        className={`w-full h-10 pl-9 pr-3 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 border ${
                          personalErrors.phone
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low border-outline-variant/60 focus:ring-primary"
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

                <div className="pt-3 border-t border-outline-variant/40 flex flex-wrap items-center justify-end gap-2.5">
                  {isPersonalDirty && (
                    <button
                      type="button"
                      onClick={handleResetPersonal}
                      className="px-4 py-2 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low font-medium text-on-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Discard Changes
                    </button>
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">
                      save
                    </span>
                    <span>Save Personal Info</span>
                  </button>
                </div>
              </form>
            )}

            {showSecurity && (
              <form
                noValidate
                onSubmit={handlePasswordSubmit}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 space-y-5"
              >
                <div className="pb-3.5 border-b border-outline-variant/40 flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-on-surface">
                      Password & Credentials
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Last updated ·{" "}
                      <span className="font-mono tabular-nums">
                        {security.lastPasswordUpdate}
                      </span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPasswords((prev) => !prev)}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-xs font-medium text-on-surface hover:text-primary cursor-pointer inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors"
                  >
                    <span className="material-symbols-outlined text-sm">
                      {showPasswords ? "visibility_off" : "visibility"}
                    </span>
                    <span>
                      {showPasswords ? "Hide Passwords" : "Show Passwords"}
                    </span>
                  </button>
                </div>

                <div>
                  <label className="block font-medium text-on-surface mb-1.5">
                    Current Password <span className="text-error">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                      key
                    </span>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={passwords.current}
                      onChange={(e) => {
                        setPasswords({ ...passwords, current: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Enter current password"
                      className="w-full h-10 pl-9 pr-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-medium text-on-surface mb-1.5">
                      New Password <span className="text-error">*</span>
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={passwords.next}
                      onChange={(e) => {
                        setPasswords({ ...passwords, next: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Min. 8 characters"
                      className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block font-medium text-on-surface mb-1.5">
                      Confirm New Password <span className="text-error">*</span>
                    </label>
                    <input
                      type={showPasswords ? "text" : "password"}
                      value={passwords.confirm}
                      onChange={(e) => {
                        setPasswords({ ...passwords, confirm: e.target.value });
                        if (passwordError) setPasswordError("");
                      }}
                      placeholder="Repeat new password"
                      className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {/* Password Strength Meter & Live Checklist */}
                <div className="pt-1 space-y-3">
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
                    className="text-error font-medium flex items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-sm shrink-0">
                      error
                    </span>
                    <span>{passwordError}</span>
                  </p>
                )}

                <div className="pt-3 border-t border-outline-variant/40 flex justify-end">
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-sm">
                      lock_reset
                    </span>
                    <span>Update Password</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {/* Right Column: Notification Preferences */}
        {showNotifications && (
          <div
            className={`flex flex-col gap-6 ${
              showAccount || showSecurity ? "xl:col-span-6" : "xl:col-span-12"
            }`}
          >
            {showNotifications && (
              <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-6 space-y-4">
                <div className="pb-3.5 border-b border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-on-surface">
                      Notification Preferences
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5 tabular-nums">
                      {enabledNotificationCount} of {notificationOptions.length}{" "}
                      operational channels active
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleApplyNotificationPreset("all")}
                      className="px-2.5 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-medium text-on-surface hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Enable All
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyNotificationPreset("essential")}
                      className="px-2.5 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-medium text-on-surface hover:text-primary transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Essential Only
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-outline-variant/40">
                  {notificationOptions.map((item) => {
                    const enabled = !!notifications[item.key];
                    return (
                      <div
                        key={item.key}
                        className="py-3.5 first:pt-1 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-start gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                              enabled
                                ? "bg-primary/10 text-primary"
                                : "bg-surface-container-low text-outline"
                            }`}
                          >
                            <span className="material-symbols-outlined text-lg">
                              {item.icon}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                              <p className="font-semibold text-on-surface">
                                {item.title}
                              </p>
                              <span aria-hidden="true" className="text-outline">
                                ·
                              </span>
                              <span className="text-[11px] text-on-surface-variant">
                                {item.channel}
                              </span>
                            </div>
                            <p className="text-on-surface-variant mt-0.5 leading-relaxed">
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
            )}
          </div>
        )}
      </div>
    </div>
  );
};
