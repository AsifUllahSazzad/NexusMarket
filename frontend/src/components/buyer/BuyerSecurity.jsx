import { useState, useMemo, useEffect } from "react";

const DELETE_REASONS = [
  "I no longer need this account",
  "Privacy or data concerns",
  "Too many emails or notifications",
  "Switching to a different account",
  "Created this account by mistake",
  "Other",
];

const BuyerSecurity = ({
  security = {},
  profile = {},
  accountSummary = {},
  onUpdatePassword,
  onToggleSecurityFlag,
  onDeleteAccount,
  onNavigateRoute,
}) => {
  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordError, setPasswordError] = useState("");

  // Delete Account modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deleteReason, setDeleteReason] = useState("");
  const [customReason, setCustomReason] = useState("");
  const [confirmKeyword, setConfirmKeyword] = useState("");
  const [deletePassword, setDeletePassword] = useState("");
  const [showDeletePassword, setShowDeletePassword] = useState(false);
  const [acknowledgePermanent, setAcknowledgePermanent] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!isDeleteModalOpen) return;
    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isDeleting) {
        setIsDeleteModalOpen(false);
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isDeleteModalOpen, isDeleting]);

  const activeOrdersCount = accountSummary.activeOrdersCount || 0;
  const totalOrders = accountSummary.totalOrders || 0;
  const addressesCount = accountSummary.addressesCount || 0;
  const paymentMethodsCount = accountSummary.paymentMethodsCount || 0;
  const wishlistCount = accountSummary.wishlistCount || 0;
  const reviewsCount = accountSummary.reviewsCount || 0;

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!passwords.current.trim()) {
      setPasswordError("Enter your current password to verify this change.");
      return;
    }
    if (passwords.next.length < 8) {
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }
    setPasswordError("");
    onUpdatePassword();
    setPasswords({ current: "", next: "", confirm: "" });
  };

  const openDeleteModal = () => {
    setDeleteReason("");
    setCustomReason("");
    setConfirmKeyword("");
    setDeletePassword("");
    setShowDeletePassword(false);
    setAcknowledgePermanent(false);
    setDeleteError("");
    setIsDeleting(false);
    setIsDeleteModalOpen(true);
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;
    setIsDeleteModalOpen(false);
    setDeleteError("");
  };

  const isDeleteReady =
    confirmKeyword.trim().toUpperCase() === "DELETE" &&
    deletePassword.trim().length > 0 &&
    acknowledgePermanent;

  const handleConfirmDeleteAccount = (e) => {
    e.preventDefault();
    if (confirmKeyword.trim().toUpperCase() !== "DELETE") {
      setDeleteError(
        'Type "DELETE" exactly to confirm permanent account removal.',
      );
      return;
    }
    if (!deletePassword.trim()) {
      setDeleteError(
        "Enter your current password to verify account ownership.",
      );
      return;
    }
    if (!acknowledgePermanent) {
      setDeleteError("Confirm that you understand this action is permanent.");
      return;
    }

    setDeleteError("");
    setIsDeleting(true);

    const finalReason =
      deleteReason === "Other" ? customReason.trim() || "Other" : deleteReason;

    setTimeout(() => {
      setIsDeleting(false);
      setIsDeleteModalOpen(false);
      onDeleteAccount?.({
        email: profile?.email || "",
        reason: finalReason,
      });
    }, 550);
  };

  const accountDataSummary = [
    `${totalOrders} order${totalOrders === 1 ? "" : "s"}`,
    `${addressesCount} saved address${addressesCount === 1 ? "" : "es"}`,
    `${paymentMethodsCount} payment method${paymentMethodsCount === 1 ? "" : "s"}`,
    `${wishlistCount} wishlist item${wishlistCount === 1 ? "" : "s"}`,
    `${reviewsCount} review${reviewsCount === 1 ? "" : "s"}`,
  ];

  return (
    <div className="flex flex-col gap-6 text-xs">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form
          noValidate
          onSubmit={handleSubmit}
          className="xl:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-5"
        >
          <div className="pb-3.5 border-b border-outline-variant/40 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-bold text-on-surface">
                Change Password
              </h2>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Last updated ·{" "}
                <span className="font-mono tabular-nums">
                  {security.lastPasswordUpdate || "12 Oct 2026"}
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
              <span>{showPasswords ? "Hide Passwords" : "Show Passwords"}</span>
            </button>
          </div>

          <div>
            <label
              htmlFor="buyer-current-password"
              className="block font-medium text-on-surface mb-1.5"
            >
              Current Password <span className="text-error">*</span>
            </label>
            <input
              id="buyer-current-password"
              type={showPasswords ? "text" : "password"}
              value={passwords.current}
              onChange={(e) => {
                setPasswords({ ...passwords, current: e.target.value });
                if (passwordError) setPasswordError("");
              }}
              placeholder="Enter current password"
              autoComplete="current-password"
              className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="buyer-new-password"
                className="block font-medium text-on-surface mb-1.5"
              >
                New Password <span className="text-error">*</span>
              </label>
              <input
                id="buyer-new-password"
                type={showPasswords ? "text" : "password"}
                value={passwords.next}
                onChange={(e) => {
                  setPasswords({ ...passwords, next: e.target.value });
                  if (passwordError) setPasswordError("");
                }}
                placeholder="Min. 8 characters"
                autoComplete="new-password"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label
                htmlFor="buyer-confirm-password"
                className="block font-medium text-on-surface mb-1.5"
              >
                Confirm New Password <span className="text-error">*</span>
              </label>
              <input
                id="buyer-confirm-password"
                type={showPasswords ? "text" : "password"}
                value={passwords.confirm}
                onChange={(e) => {
                  setPasswords({ ...passwords, confirm: e.target.value });
                  if (passwordError) setPasswordError("");
                }}
                placeholder="Repeat new password"
                autoComplete="new-password"
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          <div className="space-y-3">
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
                    {check.met ? "check_circle" : "radio_button_unchecked"}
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

        {/* Account Protection Preferences */}
        <section className="xl:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-6 space-y-4">
          <div className="pb-3.5 border-b border-outline-variant/40">
            <h3 className="text-base font-bold text-on-surface">
              Account Protection
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Extra safeguards for checkout verification and sign-ins
            </p>
          </div>

          <div className="divide-y divide-outline-variant/40">
            <div className="py-3.5 first:pt-1 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-on-surface">
                  Two-Factor OTP Verification
                </p>
                <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                  Require a mobile verification code when signing in from a new
                  device.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Two-Factor OTP Verification"
                aria-checked={Boolean(security.twoFactorEnabled)}
                onClick={() => onToggleSecurityFlag("twoFactorEnabled")}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  security.twoFactorEnabled
                    ? "bg-primary"
                    : "bg-outline-variant"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    security.twoFactorEnabled
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="py-3.5 last:pb-1 flex items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-on-surface">
                  Sign-In Email Alerts
                </p>
                <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                  Send an immediate confirmation email whenever your account is
                  accessed.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-label="Sign-In Email Alerts"
                aria-checked={Boolean(security.loginAlerts)}
                onClick={() => onToggleSecurityFlag("loginAlerts")}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
                  security.loginAlerts ? "bg-primary" : "bg-outline-variant"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                    security.loginAlerts ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Delete Buyer Account (Danger Zone) */}
      <section
        aria-labelledby="delete-buyer-account-heading"
        className="bg-surface-container-lowest border border-error/35 rounded-2xl p-4 sm:p-6 space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0 mt-0.5">
              <span className="material-symbols-outlined text-[20px]">
                person_remove
              </span>
            </div>
            <div className="min-w-0 space-y-1">
              <h3
                id="delete-buyer-account-heading"
                className="text-base font-bold text-on-surface"
              >
                Delete Buyer Account
              </h3>
              <p className="text-xs text-on-surface-variant leading-relaxed max-w-2xl">
                Permanently close your buyer account and erase your saved
                profile, shipping addresses, linked payment tokens, wishlist
                items, and notification settings. This action cannot be undone.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openDeleteModal}
            className="min-h-[40px] px-4 rounded-xl bg-error/10 hover:bg-error text-error hover:text-white border border-error/40 hover:border-error text-xs font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer self-start md:self-center"
          >
            <span className="material-symbols-outlined text-[16px]">
              delete_forever
            </span>
            <span>Delete Account</span>
          </button>
        </div>

        <div className="pt-3.5 border-t border-outline-variant/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <p className="text-[11px] text-on-surface-variant tabular-nums leading-relaxed">
            Associated records:{" "}
            <span className="text-on-surface font-medium">
              {accountDataSummary.join(" · ")}
            </span>
          </p>

          {activeOrdersCount > 0 && (
            <div className="flex items-center gap-2 text-[11px] text-amber-700 dark:text-amber-400 shrink-0">
              <span className="material-symbols-outlined text-[15px] shrink-0">
                info
              </span>
              <span className="tabular-nums">
                {activeOrdersCount} active order
                {activeOrdersCount === 1 ? "" : "s"} in progress
              </span>
              {onNavigateRoute && (
                <button
                  type="button"
                  onClick={() => onNavigateRoute("/buyer/orders")}
                  className="font-semibold underline underline-offset-2 hover:opacity-80 cursor-pointer whitespace-nowrap"
                >
                  View orders
                </button>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Confirmation Modal */}
      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={closeDeleteModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-account-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-surface-container-lowest border border-outline-variant/70 rounded-2xl shadow-2xl"
          >
            {/* Modal Header */}
            <div className="p-5 pb-4 border-b border-outline-variant/50 flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-error/10 text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[20px]">
                    warning
                  </span>
                </div>
                <div className="min-w-0">
                  <h4
                    id="delete-account-modal-title"
                    className="text-base font-bold text-on-surface"
                  >
                    Permanently delete account?
                  </h4>
                  <p className="text-xs text-on-surface-variant mt-0.5 truncate">
                    {profile?.fullName || "Buyer Account"}
                    {profile?.email ? ` · ${profile.email}` : ""}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDeleteModal}
                disabled={isDeleting}
                aria-label="Close confirmation dialog"
                className="w-8 h-8 rounded-lg hover:bg-surface-container-low text-on-surface-variant flex items-center justify-center cursor-pointer disabled:opacity-50 shrink-0"
              >
                <span className="material-symbols-outlined text-[18px]">
                  close
                </span>
              </button>
            </div>

            {/* Modal Form Body */}
            <form
              noValidate
              onSubmit={handleConfirmDeleteAccount}
              className="p-5 space-y-5"
            >
              {/* What gets removed */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-on-surface">
                  Deleting your account will permanently remove:
                </p>
                <ul className="space-y-1.5 text-xs text-on-surface-variant">
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[15px] text-error shrink-0 mt-0.5">
                      remove_circle
                    </span>
                    <span>
                      Your personal profile, contact details, and sign-in
                      credentials.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[15px] text-error shrink-0 mt-0.5">
                      remove_circle
                    </span>
                    <span className="tabular-nums">
                      {addressesCount} saved shipping address
                      {addressesCount === 1 ? "" : "es"} and{" "}
                      {paymentMethodsCount} linked payment method
                      {paymentMethodsCount === 1 ? "" : "s"}.
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-[15px] text-error shrink-0 mt-0.5">
                      remove_circle
                    </span>
                    <span className="tabular-nums">
                      {wishlistCount} wishlist item
                      {wishlistCount === 1 ? "" : "s"}, {reviewsCount} product
                      review{reviewsCount === 1 ? "" : "s"}, and notification
                      preferences.
                    </span>
                  </li>
                </ul>
              </div>

              {activeOrdersCount > 0 && (
                <div className="px-3.5 py-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-800 dark:text-amber-300 flex items-start gap-2">
                  <span className="material-symbols-outlined text-[16px] shrink-0 mt-px">
                    local_shipping
                  </span>
                  <span className="leading-relaxed">
                    You have{" "}
                    <strong className="tabular-nums">
                      {activeOrdersCount}
                    </strong>{" "}
                    active order{activeOrdersCount === 1 ? "" : "s"}. You can
                    still track shipments via Track Order using your order ID
                    after closing this account.
                  </span>
                </div>
              )}

              {/* Optional Reason */}
              <div>
                <label
                  htmlFor="delete-account-reason"
                  className="block font-medium text-on-surface mb-1.5"
                >
                  Why are you leaving?{" "}
                  <span className="text-on-surface-variant font-normal">
                    (optional)
                  </span>
                </label>
                <select
                  id="delete-account-reason"
                  value={deleteReason}
                  onChange={(e) => setDeleteReason(e.target.value)}
                  className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 cursor-pointer"
                >
                  <option value="">Select a reason</option>
                  {DELETE_REASONS.map((reason) => (
                    <option key={reason} value={reason}>
                      {reason}
                    </option>
                  ))}
                </select>

                {deleteReason === "Other" && (
                  <input
                    type="text"
                    value={customReason}
                    onChange={(e) => setCustomReason(e.target.value)}
                    placeholder="Share a quick note (optional)"
                    maxLength={200}
                    className="mt-2 w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs text-on-surface focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                  />
                )}
              </div>

              {/* Typed Confirmation */}
              <div>
                <label
                  htmlFor="delete-confirm-keyword"
                  className="block font-medium text-on-surface mb-1.5"
                >
                  Type{" "}
                  <span className="font-mono font-bold text-error">DELETE</span>{" "}
                  to confirm <span className="text-error">*</span>
                </label>
                <input
                  id="delete-confirm-keyword"
                  type="text"
                  value={confirmKeyword}
                  onChange={(e) => {
                    setConfirmKeyword(e.target.value);
                    if (deleteError) setDeleteError("");
                  }}
                  placeholder="DELETE"
                  autoComplete="off"
                  className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs font-mono text-on-surface focus:outline-none focus:border-error focus:ring-2 focus:ring-error/20"
                />
              </div>

              {/* Password Verification */}
              <div>
                <label
                  htmlFor="delete-confirm-password"
                  className="block font-medium text-on-surface mb-1.5"
                >
                  Current Password <span className="text-error">*</span>
                </label>
                <div className="relative flex items-center">
                  <input
                    id="delete-confirm-password"
                    type={showDeletePassword ? "text" : "password"}
                    value={deletePassword}
                    onChange={(e) => {
                      setDeletePassword(e.target.value);
                      if (deleteError) setDeleteError("");
                    }}
                    placeholder="Enter your password to verify"
                    autoComplete="current-password"
                    className="w-full h-10 pl-3 pr-10 bg-surface-container-low border border-outline-variant/60 rounded-xl text-xs font-mono text-on-surface focus:outline-none focus:border-error focus:ring-2 focus:ring-error/20"
                  />
                  <button
                    type="button"
                    onClick={() => setShowDeletePassword((prev) => !prev)}
                    aria-label={
                      showDeletePassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-2.5 text-on-surface-variant hover:text-on-surface cursor-pointer p-1"
                  >
                    <span className="material-symbols-outlined text-[17px]">
                      {showDeletePassword ? "visibility_off" : "visibility"}
                    </span>
                  </button>
                </div>
              </div>

              {/* Permanent Action Acknowledgement */}
              <label className="flex items-start gap-2.5 cursor-pointer pt-0.5">
                <input
                  type="checkbox"
                  checked={acknowledgePermanent}
                  onChange={(e) => {
                    setAcknowledgePermanent(e.target.checked);
                    if (deleteError) setDeleteError("");
                  }}
                  className="w-4 h-4 rounded accent-error mt-0.5 shrink-0 cursor-pointer"
                />
                <span className="text-xs text-on-surface leading-relaxed">
                  I understand this action is permanent and my buyer account
                  data cannot be recovered once deleted.
                </span>
              </label>

              {deleteError && (
                <div
                  role="alert"
                  className="px-3.5 py-2.5 rounded-xl bg-error/[0.06] border border-error/40 text-xs font-medium text-error flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-[16px] shrink-0">
                    error
                  </span>
                  <span>{deleteError}</span>
                </div>
              )}

              {/* Modal Actions */}
              <div className="pt-4 border-t border-outline-variant/40 flex flex-col-reverse sm:flex-row sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={closeDeleteModal}
                  disabled={isDeleting}
                  className="min-h-[40px] px-4 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs font-medium text-on-surface transition-colors cursor-pointer disabled:opacity-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDeleting || !isDeleteReady}
                  className="min-h-[40px] px-4 rounded-xl bg-error hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed text-white text-xs font-semibold transition-opacity inline-flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  {isDeleting ? (
                    <>
                      <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      <span>Deleting Account...</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[16px]">
                        delete_forever
                      </span>
                      <span>Permanently Delete Account</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default BuyerSecurity;
