import { useState } from "react";
import {
  isValidBdWalletPhone,
  maskBdPhone,
} from "../../merchant/Tample Data/paymentGateway";

const BuyerPayments = ({
  paymentMethods = [],
  codEnabled = true,
  onToggleCod,
  onAddPaymentMethod,
  onSetDefaultPayment,
  onRemovePaymentMethod,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [type, setType] = useState("bKash");
  const [label, setLabel] = useState("");
  const [accountHint, setAccountHint] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const digits = accountHint.replace(/\D/g, "");
    if (type === "Card") {
      if (digits.length < 4) {
        setError(
          "Enter the last 4 digits of your Visa or Mastercard to save a gateway token.",
        );
        return;
      }
    } else if (!isValidBdWalletPhone(accountHint)) {
      setError(
        `Enter a valid 11-digit Bangladesh ${type} number (e.g. 01712000010).`,
      );
      return;
    }

    const last4 = digits.slice(-4);
    const masked =
      type === "Card" ? `•••• •••• •••• ${last4}` : maskBdPhone(accountHint);

    onAddPaymentMethod({
      id: `pm-${Date.now()}`,
      type,
      label: label.trim() || `${type} Gateway Token`,
      maskedIdentifier: masked,
      providerToken: `tok_${type.toLowerCase()}_${Math.random().toString(36).slice(2, 8)}`,
      expiryOrMeta:
        type === "Card" ? "Tokenized via SSLCommerz" : "Verified Wallet Token",
      isDefault: paymentMethods.length === 0,
    });

    setLabel("");
    setAccountHint("");
    setError("");
    setIsAdding(false);
  };

  return (
    <div className="flex flex-col gap-6 text-xs">
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface">
            Payment Methods &amp; Preferences
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Protected via payment gateway tokenization — raw card numbers and
            CVVs are never stored on NexusMarket
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAdding((prev) => !prev)}
          className="w-full sm:w-auto min-h-[44px] sm:min-h-0 px-4 py-2.5 sm:py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">add_card</span>
          <span>Link Payment Method</span>
        </button>
      </div>

      {isAdding && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-primary/50 rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div className="pb-3 border-b border-outline-variant/40 flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-on-surface">
              Link Tokenized Payment Preference
            </h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="text-xs text-on-surface-variant hover:text-on-surface cursor-pointer"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div>
              <label className="block font-medium text-on-surface mb-1.5">
                Provider Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
              >
                <option value="bKash">bKash Mobile Wallet</option>
                <option value="Nagad">Nagad Mobile Wallet</option>
                <option value="Card">Visa / Mastercard (Tokenized)</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-on-surface mb-1.5">
                Nickname
              </label>
              <input
                type="text"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder={
                  type === "Card" ? "Personal Visa" : `Primary ${type}`
                }
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div>
              <label className="block font-medium text-on-surface mb-1.5">
                {type === "Card" ? "Last 4 Digits" : "Wallet Number"}{" "}
                <span className="text-error">*</span>
              </label>
              <input
                type="text"
                value={accountHint}
                onChange={(e) => {
                  setAccountHint(e.target.value);
                  if (error) setError("");
                }}
                placeholder={type === "Card" ? "e.g. 4242" : "01712000010"}
                className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface font-mono focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="text-[11px] font-medium text-error flex items-center gap-1"
            >
              <span className="material-symbols-outlined text-sm">error</span>
              <span>{error}</span>
            </p>
          )}

          <div className="pt-2 flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-4 py-2 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low font-medium text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold cursor-pointer"
            >
              Authorize &amp; Save Token
            </button>
          </div>
        </form>
      )}

      {/* Saved Tokenized Methods */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {paymentMethods.map((pm) => (
          <article
            key={pm.id}
            className={`bg-surface-container-lowest border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
              pm.isDefault ? "border-primary/60" : "border-outline-variant/60"
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-outline-variant/40">
                <div className="flex items-center gap-2">
                  <span
                    className={`w-6 h-6 rounded-md text-[10px] font-extrabold flex items-center justify-center shrink-0 ${
                      pm.type === "bKash"
                        ? "bg-pink-500/15 text-pink-600 dark:text-pink-400"
                        : pm.type === "Nagad"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "bg-primary/15 text-primary"
                    }`}
                  >
                    {pm.type === "bKash"
                      ? "bK"
                      : pm.type === "Nagad"
                        ? "NG"
                        : "CD"}
                  </span>
                  <span className="font-bold text-sm text-on-surface">
                    {pm.type}
                  </span>
                </div>
                {pm.isDefault ? (
                  <span className="text-[11px] font-semibold text-primary inline-flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">
                      check_circle
                    </span>
                    <span>Primary</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onSetDefaultPayment(pm.id)}
                    className="text-[11px] font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                  >
                    Make Primary
                  </button>
                )}
              </div>

              <p className="font-semibold text-on-surface">{pm.label}</p>
              <p className="font-mono tabular-nums text-on-surface-variant text-sm">
                {pm.maskedIdentifier}
              </p>
              <p className="text-[11px] text-secondary font-medium">
                {pm.expiryOrMeta}
              </p>
            </div>

            <div className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
              <span className="text-[11px] font-mono text-on-surface-variant truncate">
                {pm.providerToken}
              </span>
              <button
                type="button"
                onClick={() => onRemovePaymentMethod(pm.id)}
                className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-semibold text-error hover:bg-error/5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Remove
              </button>
            </div>
          </article>
        ))}
      </div>

      {/* Cash on Delivery Preference */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-surface-container-low text-primary flex items-center justify-center shrink-0">
            <span className="material-symbols-outlined text-lg">payments</span>
          </div>
          <div className="min-w-0">
            <h3 className="text-sm font-bold text-on-surface">
              Cash on Delivery (COD) Preference
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Allow Cash on Delivery with 7-day doorstep inspection as a backup
              checkout option
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-label="Enable Cash on Delivery preference"
          aria-checked={codEnabled}
          onClick={onToggleCod}
          className={`w-11 h-6 rounded-full p-0.5 transition-colors shrink-0 cursor-pointer ${
            codEnabled ? "bg-primary" : "bg-outline-variant"
          }`}
        >
          <span
            className={`block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
              codEnabled ? "translate-x-5" : "translate-x-0"
            }`}
          />
        </button>
      </section>
    </div>
  );
};
export default BuyerPayments;
