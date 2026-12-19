import { useState } from "react";
import storeLaunchHeroImg from "../../assets/images/merchant_store_launch_hero.jpg";
import { useLoaderData, useNavigate } from "react-router";

export const MerchantNoStoreView = ({ onNavigate = () => {} }) => {
  const { application } = useLoaderData();

  const [heroImageError, setHeroImageError] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  const applicationId = "NM-00" + application.id;
  const ownerName = application.ownerName;
  const sellerType = application.sellerType;
  const tradeLicense = application.tradeLicense;
  const approvedDate = application.reviewedAt;

  const handleCopyApplicationId = () => {
    try {
      navigator.clipboard?.writeText(applicationId);
    } catch {
      // ignore clipboard errors in restricted environments
    }
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const navigate = useNavigate();
  const handleCreateStore = () => {
    navigate("/merchant/create-store");
  };

  const applicationDetailCards = [
    {
      index: "01",
      icon: "check_circle",
      label: "Application status",
      value: "Approved",
      subvalue: `Reviewed ${approvedDate}`,
      accent: "emerald",
    },
    {
      index: "02",
      icon: "verified_user",
      label: "Seller account",
      value: "Verified",
      subvalue: sellerType,
      accent: "emerald",
    },
    {
      index: "03",
      icon: "add_business",
      label: "Next step",
      value: "Create your store",
      subvalue: "Takes ~2 minutes to launch",
      accent: "primary",
      action: handleCreateStore,
    },
    {
      index: "04",
      icon: "tag",
      label: "Application ID",
      value: applicationId,
      subvalue: ownerName,
      mono: true,
    },
  ];

  const whatsNextSteps = [
    {
      step: "1",
      icon: "storefront",
      title: "Create your store profile",
      detail: "Set your store name, logo, banner and description.",
      meta: "Unlocks Seller Control Panel & Storefront URL",
      status: "Action Required",
      state: "current",
    },
    {
      step: "2",
      icon: "inventory_2",
      title: "Add your products",
      detail: "Upload products, set prices and manage stock.",
      meta: "Catalog & SKU Studio with stock alerts",
      status: "Up Next",
      state: "upcoming",
    },
    {
      step: "3",
      icon: "trending_up",
      title: "Start selling",
      detail: "Manage orders, customers and sales.",
      meta: "Nationwide courier pickup & direct payouts",
      status: "Final Stage",
      state: "upcoming",
    },
  ];

  const launchCapabilities = [
    {
      index: "01",
      icon: "inventory_2",
      title: "Catalog & SKU Studio",
      detail:
        "Publish product listings with SKU tracking, tiered stock alerts, and category organization.",
    },
    {
      index: "02",
      icon: "local_shipping",
      title: "Live Order Fulfillment",
      detail:
        "Manage incoming customer orders, courier handoffs, and delivery status updates from one queue.",
    },
    {
      index: "03",
      icon: "monitoring",
      title: "Sales & Revenue Analytics",
      detail:
        "Track 7-day, 30-day, and 12-month performance alongside net settlement breakdowns.",
    },
    {
      index: "04",
      icon: "account_balance_wallet",
      title: "Direct Merchant Payouts",
      detail:
        "Withdraw cleared store revenue to bKash Merchant, Nagad, or your verified commercial bank.",
    },
  ];

  const sellerBenefits = [
    {
      icon: "percent",
      title: "0% Platform Commission",
      detail: "Waived on all store sales during your first 30 days",
    },
    {
      icon: "account_balance_wallet",
      title: "Fast Merchant Settlements",
      detail: "Withdraw earnings via bKash Merchant, Nagad, or bank BEFTN",
    },
    {
      icon: "support_agent",
      title: "Priority Onboarding Help",
      detail: "Dedicated merchant support for catalog & courier pickup setup",
    },
  ];

  const verifiedCredentials = [
    { label: "Merchant Owner", value: ownerName },
    { label: "Account Type", value: sellerType },
    {
      label: "NID Number",
      value: application.nidNumber,
      mono: true,
    },
    { label: "Trade License No.", value: tradeLicense, mono: true },
    {
      label: "Verified Contact",
      value: `${application.phone} · ${application.email}`,
    },
    { label: "Approved Date", value: approvedDate, mono: true },
  ];

  return (
    <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-5 sm:gap-7">
      {/* Top Bar: NexusMarket · Application Approved + Responsive Preview Controls */}
      <header className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            <span className="font-bold text-primary">NexusMarket</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              Application Approved
            </span>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={handleCopyApplicationId}
              title="Copy Application ID"
              className="font-mono tabular-nums hover:text-primary transition-colors inline-flex items-center gap-1 cursor-pointer"
            >
              <span>{applicationId}</span>
              <span className="material-symbols-outlined text-[13px]">
                {copiedId ? "check" : "content_copy"}
              </span>
              {copiedId && (
                <span className="text-[11px] font-sans font-semibold text-emerald-600 dark:text-emerald-400">
                  Copied
                </span>
              )}
            </button>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
            Congratulations!
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:flex-wrap xl:flex-nowrap items-stretch sm:items-center gap-2.5 shrink-0 w-full xl:w-auto">
          <button
            type="button"
            onClick={() => onNavigate("signin", { role: "merchant" })}
            className="min-h-[42px] sm:min-h-0 px-3.5 py-2 rounded-xl border border-outline-variant/60 hover:border-outline text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Split Editorial Hero: Official Seller Welcome + Launch Snapshot + Studio Visual */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Content Column */}
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600 dark:text-emerald-400">
                <span className="material-symbols-outlined text-sm">
                  verified
                </span>
                <span>APPLICATION APPROVED</span>
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span>Verified Seller Account</span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="font-mono tabular-nums">
                0% Month-1 Commission
              </span>
            </div>

            <div className="space-y-2.5">
              <p className="text-sm sm:text-base font-semibold text-primary">
                Congratulations, {ownerName}!
              </p>
              <h2 className="font-headline-lg text-2xl sm:text-4xl font-extrabold text-on-surface tracking-tight leading-[1.15] max-w-2xl text-balance">
                You&apos;re officially a NexusMarket Seller.
              </h2>
            </div>

            <p className="text-sm sm:text-[15px] text-on-surface-variant leading-relaxed max-w-xl">
              Your merchant application has been successfully reviewed and
              approved. You&apos;re one step closer to growing your business
              with NexusMarket.
            </p>
          </div>

          {/* Primary Actions */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3">
            <button
              type="button"
              onClick={handleCreateStore}
              className="min-h-[48px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-lg">
                add_business
              </span>
              <span>Create Your Store Profile</span>
              <span className="material-symbols-outlined text-base">
                arrow_forward
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="min-h-[48px] px-5 py-3 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs sm:text-sm font-medium text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">
                storefront
              </span>
              <span>Explore Marketplace</span>
            </button>
          </div>

          {/* Concise Launch Privileges Strip (Zero Duplicate Copy) */}
          <div className="pt-5 border-t border-outline-variant/40 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="space-y-0.5">
              <p className="text-[11px] text-on-surface-variant">
                Approval Date
              </p>
              <p className="font-bold text-on-surface font-mono tabular-nums">
                {approvedDate}
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] text-on-surface-variant">
                New Seller Benefit
              </p>
              <p className="font-bold text-emerald-600 dark:text-emerald-400">
                0% Fee for 30 Days
              </p>
            </div>
            <div className="space-y-0.5">
              <p className="text-[11px] text-on-surface-variant">
                Store Setup Time
              </p>
              <p className="font-bold text-on-surface font-mono tabular-nums">
                ~2 Minutes
              </p>
            </div>
          </div>
        </div>

        {/* Right Editorial Media Column */}
        <div className="lg:col-span-5 relative min-h-[250px] sm:min-h-[300px] lg:min-h-full bg-surface-container-low overflow-hidden">
          {!heroImageError ? (
            <img
              src={storeLaunchHeroImg}
              alt="Merchant workspace prepared for NexusMarket storefront launch"
              referrerPolicy="no-referrer"
              onError={() => setHeroImageError(true)}
              className="w-full h-full lg:h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 flex flex-col items-center justify-center p-8 text-center text-white/90 gap-2">
              <span className="material-symbols-outlined text-4xl">
                verified
              </span>
              <p className="text-sm font-bold">NexusMarket Verified Seller</p>
              <p className="text-xs text-white/70 max-w-xs">
                Create your store profile to unlock catalog management and
                fulfillment tools.
              </p>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10 pointer-events-none" />

          <div className="absolute inset-x-0 bottom-0 p-5 sm:p-7 text-white space-y-2.5">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-white/85">
              <span className="inline-flex items-center gap-1 text-emerald-300 font-semibold">
                <span className="material-symbols-outlined text-sm">
                  check_circle
                </span>
                <span>Seller Verified</span>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">{applicationId}</span>
              <span aria-hidden="true">·</span>
              <span>Ready to Launch</span>
            </div>
            <p className="text-base sm:text-lg font-bold leading-snug">
              Your merchant storefront awaits its brand identity
            </p>
            <p className="text-xs text-white/85 leading-relaxed">
              Add your store name, logo, banner, and pickup details to
              immediately unlock product publishing and customer orders.
            </p>
          </div>
        </div>
      </section>

      {/* Your application details: 4-Column Full-Width Strip */}
      <section
        aria-labelledby="application-details-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="application-details-heading"
              className="text-base font-bold text-on-surface"
            >
              Your application details
            </h2>
            <p className="text-xs text-on-surface-variant">
              Summary of your verified seller status and next onboarding action
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-on-surface-variant">
            Ref · {applicationId}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {applicationDetailCards.map((card) => {
            const cardBody = (
              <>
                <div className="flex items-center justify-between">
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      card.accent === "emerald"
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : "bg-primary/10 text-primary"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {card.icon}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono tabular-nums font-semibold text-outline">
                    {card.index}
                  </span>
                </div>

                <div className="min-w-0 space-y-0.5 text-left">
                  <p className="text-[11px] text-on-surface-variant">
                    {card.label}
                  </p>
                  <p
                    className={`text-sm font-bold truncate ${
                      card.accent === "emerald"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : card.accent === "primary"
                          ? "text-primary"
                          : "text-on-surface"
                    } ${card.mono ? "font-mono tabular-nums" : ""}`}
                  >
                    {card.value}
                  </p>
                  <p className="text-xs text-outline truncate">
                    {card.subvalue}
                  </p>
                </div>
              </>
            );

            return card.action ? (
              <button
                key={card.index}
                type="button"
                onClick={card.action}
                className="bg-surface-container-lowest border border-primary/40 hover:border-primary rounded-2xl p-5 flex flex-col gap-3 transition-colors cursor-pointer group"
              >
                {cardBody}
              </button>
            ) : (
              <div
                key={card.index}
                className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 flex flex-col gap-3"
              >
                {cardBody}
              </div>
            );
          })}
        </div>
      </section>

      {/* Bottom Two-Column Split: What's next? + Unlocked Capabilities (Left 7 Cols) | Readiness Checklist & Verified Profile (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/40">
            <div>
              <h3 className="text-base font-bold text-on-surface">
                What&apos;s next?
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Follow these three steps to launch your storefront and start
                earning
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-primary">
              Step 1 of 3
            </span>
          </div>

          <div className="relative space-y-0">
            {whatsNextSteps.map((item, idx) => {
              const isCurrent = item.state === "current";
              const isLast = idx === whatsNextSteps.length - 1;

              return (
                <div
                  key={item.step}
                  className="relative flex items-start gap-4 pb-6 last:pb-0"
                >
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className="absolute left-[17px] top-9 bottom-0 w-px bg-outline-variant/50"
                    />
                  )}

                  <div
                    className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                      isCurrent
                        ? "bg-primary text-on-primary shadow-xs"
                        : "bg-surface-container-low text-outline border border-outline-variant/50"
                    }`}
                  >
                    <span className="material-symbols-outlined text-lg">
                      {item.icon}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-on-surface">
                        {item.step}. {item.title}
                      </p>
                      <span
                        className={`text-xs font-semibold ${
                          isCurrent ? "text-primary" : "text-outline"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                    <p className="mt-2 text-[11px] font-mono tabular-nums text-outline truncate">
                      {item.meta}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Tools Unlocked After Store Creation */}
          <div className="pt-4 border-t border-outline-variant/40 space-y-3">
            <p className="text-xs font-bold text-on-surface">
              Seller Tools Included With Your Storefront
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {launchCapabilities.map((cap) => (
                <div
                  key={cap.index}
                  className="p-3.5 rounded-xl bg-surface-container-low/70 flex items-start gap-3"
                >
                  <span className="material-symbols-outlined text-lg text-primary shrink-0 mt-0.5">
                    {cap.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-on-surface">
                      {cap.title}
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                      {cap.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Right 5 Cols: Verified Seller Credentials & Onboarding Privileges */}
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-outline-variant/40">
            <div>
              <h3 className="text-base font-bold text-on-surface">
                Verified Seller Account
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Confirmed merchant credentials &amp; launch privileges
              </p>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 shrink-0">
              <span className="material-symbols-outlined text-base">
                verified_user
              </span>
              <span>Verified</span>
            </span>
          </div>

          <div className="space-y-1.5">
            {verifiedCredentials.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-2 border-b border-outline-variant/30 last:border-b-0"
              >
                <span className="text-on-surface-variant shrink-0">
                  {row.label}
                </span>
                <span
                  className={`font-semibold text-on-surface text-right truncate ${
                    row.mono ? "font-mono tabular-nums" : ""
                  }`}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-outline-variant/40 space-y-2.5">
            <p className="font-bold text-on-surface">
              Included Seller Benefits
            </p>
            <div className="space-y-2">
              {sellerBenefits.map((benefit) => (
                <div
                  key={benefit.title}
                  className="flex items-start gap-3 p-3 rounded-xl bg-surface-container-low/70"
                >
                  <span className="material-symbols-outlined text-lg text-primary shrink-0 mt-0.5">
                    {benefit.icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-semibold text-on-surface">
                      {benefit.title}
                    </p>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 leading-relaxed">
                      {benefit.detail}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-outline-variant/40 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={handleCreateStore}
              className="w-full min-h-[46px] py-3 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap shadow-xs"
            >
              <span className="material-symbols-outlined text-base">
                add_business
              </span>
              <span>Create Your Store Profile</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  );
};
