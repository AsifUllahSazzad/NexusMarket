import { useState, useEffect } from "react";

const REVIEW_WINDOW_HOURS = 48;
const REVIEW_WINDOW_SECONDS = REVIEW_WINDOW_HOURS * 3600;
const REVIEW_WINDOW_MS = REVIEW_WINDOW_SECONDS * 1000;

const getReviewStartMs = (appId, explicitTimestamp) => {
  const storageKey = `nexus_merchant_review_start_${appId}`;
  if (typeof explicitTimestamp === "number" && explicitTimestamp > 0) {
    try {
      localStorage.setItem(storageKey, String(explicitTimestamp));
    } catch {
      // ignore storage quota errors
    }
    return explicitTimestamp;
  }

  try {
    const saved = Number(localStorage.getItem(storageKey));
    if (
      Number.isFinite(saved) &&
      saved > 0 &&
      Date.now() - saved <= REVIEW_WINDOW_MS + 60000
    ) {
      return saved;
    }
  } catch {
    // ignore storage access errors
  }

  const now = Date.now();
  try {
    localStorage.setItem(storageKey, String(now));
  } catch {
    // ignore storage quota errors
  }
  return now;
};

export const MerchantPending = ({
  application = {},
  onUpdateApplication = () => {},
  onStatusChange = () => {},
  onNavigate = () => {},
}) => {
  const applicationId = application.applicationId || "NM-2026-00125";
  const [supportNotice, setSupportNotice] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expeditedRequested, setExpeditedRequested] = useState(false);
  const [reviewStartMs, setReviewStartMs] = useState(() =>
    getReviewStartMs(applicationId, application.submittedTimestamp),
  );
  const [remainingSeconds, setRemainingSeconds] = useState(() => {
    const elapsed = Math.max(
      0,
      Date.now() -
        getReviewStartMs(applicationId, application.submittedTimestamp),
    );
    return Math.min(
      REVIEW_WINDOW_SECONDS,
      Math.max(0, Math.ceil((REVIEW_WINDOW_MS - elapsed) / 1000)),
    );
  });

  useEffect(() => {
    const startMs = getReviewStartMs(
      applicationId,
      application.submittedTimestamp,
    );
    setReviewStartMs(startMs);
    const elapsed = Math.max(0, Date.now() - startMs);
    setRemainingSeconds(
      Math.min(
        REVIEW_WINDOW_SECONDS,
        Math.max(0, Math.ceil((REVIEW_WINDOW_MS - elapsed) / 1000)),
      ),
    );
  }, [applicationId, application.submittedTimestamp]);

  const formatClockTime = (date) =>
    date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });

  const [lastCheckedAt, setLastCheckedAt] = useState(() =>
    formatClockTime(new Date()),
  );

  // Real-time 48-hour countdown clock synced to submission timestamp
  useEffect(() => {
    const syncClock = () => {
      const elapsed = Math.max(0, Date.now() - reviewStartMs);
      const remaining = Math.min(
        REVIEW_WINDOW_SECONDS,
        Math.max(0, Math.ceil((REVIEW_WINDOW_MS - elapsed) / 1000)),
      );
      setRemainingSeconds(remaining);
    };

    syncClock();
    const timer = setInterval(syncClock, 1000);
    return () => clearInterval(timer);
  }, [reviewStartMs]);

  const elapsedSeconds = REVIEW_WINDOW_SECONDS - remainingSeconds;
  const isExpired = remainingSeconds <= 0;
  const progressPercent = isExpired
    ? 100
    : Math.min(99, Math.floor((elapsedSeconds / REVIEW_WINDOW_SECONDS) * 100));

  // Automatically reject if an admin does not approve within 48 hours
  useEffect(() => {
    if (!isExpired) return undefined;
    const rejectTimer = setTimeout(() => {
      onUpdateApplication({
        rejectionReason:
          "This merchant application was automatically rejected because it was not approved by an administrator within the 48-hour review window. Please verify your credentials and resubmit.",
      });
      onStatusChange("rejected");
    }, 1800);
    return () => clearTimeout(rejectTimer);
  }, [isExpired, onUpdateApplication, onStatusChange]);

  const activeStageNumber = isExpired ? 3 : progressPercent >= 75 ? 3 : 2;

  const formatCountdown = (totalSecs) => {
    const hrs = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    const pad = (n) => String(n).padStart(2, "0");
    return `${pad(hrs)}h : ${pad(mins)}m : ${pad(secs)}s`;
  };

  const submittedDate = application.submittedAt || "14 December 2026";
  const currentStatusText = isExpired ? "Auto-Rejected" : "Pending";
  const estimatedReviewText = expeditedRequested
    ? "Priority · 24–48 Hours"
    : "24–48 Hours";

  const verificationSteps = [
    {
      step: "1",
      shortLabel: "Submitted",
      title: "1. Application Submitted",
      status: "Completed",
      detail: "Your application and documents have been received.",
      meta: `Applicant: ${application.ownerName || "Tanvir Ahmed"} · NID ${application.nidNumber || "1992269102847"}`,
      state: "completed",
    },
    {
      step: "2",
      shortLabel: "Verification",
      title: "2. Document Verification",
      status: progressPercent >= 75 ? "Completed" : "In Progress",
      detail: "Our team is reviewing your business credentials.",
      meta: `Trade License ${application.tradeLicense || "TRAD/DNCC/01928"}${
        application.documents?.tradeLicenseFileName
          ? ` · ${application.documents.tradeLicenseFileName}`
          : ""
      }`,
      state: progressPercent >= 75 ? "completed" : "current",
    },
    {
      step: "3",
      shortLabel: "Approval",
      title: "3. Final Approval",
      status: isExpired
        ? "Auto-Rejected"
        : progressPercent >= 75
          ? "In Progress"
          : "Waiting",
      detail: isExpired
        ? "Not accepted by an admin within 48 hours. Application automatically rejected."
        : "Waiting for admin approval. Applications not accepted within 48 hours are automatically rejected.",
      meta: `Dispatching decision notice to ${application.email || "merchant@nexus.market"}`,
      state: isExpired
        ? "rejected"
        : progressPercent >= 75
          ? "current"
          : "upcoming",
    },
  ];

  const activeStageObj =
    verificationSteps[activeStageNumber - 1] || verificationSteps[1];

  const applicationInfoCards = [
    {
      index: "01",
      icon: "tag",
      label: "Application ID",
      value: applicationId,
      subvalue: application.ownerName || "Tanvir Ahmed",
      mono: true,
    },
    {
      index: "02",
      icon: "calendar_today",
      label: "Submitted Date",
      value: submittedDate,
      subvalue: application.sellerType || "Registered Business",
    },
    {
      index: "03",
      icon: "pending_actions",
      label: "Current Status",
      value: currentStatusText,
      subvalue: isExpired
        ? "48-hour window expired"
        : "Under compliance review",
      accent: isExpired ? "error" : "amber",
    },
    {
      index: "04",
      icon: "schedule",
      label: "Estimated Review",
      value: estimatedReviewText,
      subvalue: isExpired
        ? "Auto-rejected at 48h limit"
        : `48h clock · ${formatCountdown(remainingSeconds)}`,
      mono: true,
    },
  ];

  const submittedCredentials = [
    {
      label: "Merchant Owner",
      value: application.ownerName || "Tanvir Ahmed",
    },
    {
      label: "Account Classification",
      value: application.sellerType || "Registered Business",
    },
    {
      label: "NID Number",
      value: application.nidNumber || "1992269102847",
      mono: true,
    },
    {
      label: "Trade License No.",
      value: application.tradeLicense || "TRAD/DNCC/01928",
      mono: true,
    },
    {
      label: "Verification Contact",
      value: `${application.phone || "+880 1712 000000"} · ${application.email || "merchant@nexus.market"}`,
    },
  ];

  const handleRefreshStatus = () => {
    if (isRefreshing) return;
    setIsRefreshing(true);
    setTimeout(() => {
      const elapsed = Math.max(0, Date.now() - reviewStartMs);
      const remaining = Math.min(
        REVIEW_WINDOW_SECONDS,
        Math.max(0, Math.ceil((REVIEW_WINDOW_MS - elapsed) / 1000)),
      );
      const livePercent =
        remaining <= 0
          ? 100
          : Math.min(
              99,
              Math.floor(
                ((REVIEW_WINDOW_SECONDS - remaining) / REVIEW_WINDOW_SECONDS) *
                  100,
              ),
            );
      setRemainingSeconds(remaining);
      const checkedTime = formatClockTime(new Date());
      setLastCheckedAt(checkedTime);
      setIsRefreshing(false);
      setSupportNotice(
        `Status synced at ${checkedTime} — ${applicationId} is at ${livePercent}% (${formatCountdown(remaining)} remaining in 48-hour review).`,
      );
    }, 450);
  };

  const handleExpedite = () => {
    setExpeditedRequested(true);
    setLastCheckedAt(formatClockTime(new Date()));
    setSupportNotice(
      `Priority review flag logged for ${applicationId}. Your 48-hour verification clock continues running.`,
    );
  };

  return (
    <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-5 sm:gap-6">
      {/* Top Bar: NexusMarket Under Review + Controls */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            <span className="font-bold text-primary">NexusMarket</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-semibold ${
                isExpired ? "text-error" : "text-amber-700 dark:text-amber-400"
              }`}
            >
              {isExpired ? "Auto-Rejected" : "Under Review"}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{applicationId}</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
            Application Under Review
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
          <div
            className="grid grid-cols-3 sm:flex items-center gap-1 p-1 bg-surface-container-low border border-outline-variant/50 rounded-xl text-xs w-full sm:w-auto"
            role="group"
            aria-label="Preview merchant application status"
          >
            {[
              { id: "pending", label: "Pending" },
              { id: "rejected", label: "Rejected" },
              { id: "approved", label: "Approved" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSupportNotice("");
                  onStatusChange(item.id);
                }}
                className={`min-h-[38px] sm:min-h-0 px-3 py-1.5 rounded-lg font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  item.id === "pending"
                    ? "bg-surface-container-lowest text-on-surface shadow-xs font-semibold"
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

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

      {supportNotice && (
        <div
          role="status"
          className="px-4 py-3 rounded-2xl bg-surface-container-lowest border border-primary/35 text-xs text-on-surface flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="material-symbols-outlined text-base text-primary shrink-0">
              support_agent
            </span>
            <span className="leading-relaxed">{supportNotice}</span>
          </div>
          <button
            type="button"
            onClick={() => setSupportNotice("")}
            className="text-on-surface-variant hover:text-on-surface font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Split Editorial Hero: Welcome + Pending Approval + Live Progress */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Main Welcome & Progress Column */}
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span
                className={`font-semibold ${
                  isExpired
                    ? "text-error"
                    : "text-amber-700 dark:text-amber-400"
                }`}
              >
                {isExpired
                  ? "48h Window Expired · Auto-Rejected"
                  : "Pending Approval"}
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="text-on-surface-variant">
                Merchant Onboarding Desk
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="font-mono tabular-nums text-on-surface-variant">
                {estimatedReviewText}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm sm:text-base font-semibold text-primary">
                Thank you for choosing NexusMarket!
              </p>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight leading-tight max-w-2xl text-balance">
                {isExpired
                  ? "This application was not accepted within 48 hours and was automatically rejected"
                  : "We’re verifying your merchant application and business documents"}
              </h2>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed max-w-xl">
              {isExpired
                ? "Because an administrator did not approve this submission within the 48-hour review window, it has been automatically declined. You can review and resubmit your credentials."
                : "Your merchant application has been successfully submitted. Applications not approved by an admin within 48 hours are automatically rejected."}
            </p>

            {/* Live Progress Bar & 3-Step Mini Indicator */}
            <div className="pt-2 space-y-3 max-w-xl">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-on-surface truncate">
                  {activeStageObj.title}
                </span>
                <span
                  className={`font-mono tabular-nums font-bold shrink-0 ${
                    isExpired ? "text-error" : "text-primary"
                  }`}
                >
                  {activeStageObj.status} · {progressPercent}% ·{" "}
                  {formatCountdown(remainingSeconds)}
                </span>
              </div>

              <div
                role="progressbar"
                aria-label="Merchant verification progress"
                aria-valuenow={progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="h-2.5 w-full rounded-full bg-surface-container-high overflow-hidden"
              >
                <div
                  className={`h-full rounded-full transition-all duration-700 ease-out ${
                    isExpired ? "bg-error" : "bg-primary"
                  }`}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {verificationSteps.map((stepItem) => {
                  const isDone = stepItem.state === "completed";
                  const isCurrent = stepItem.state === "current";
                  const isRejected = stepItem.state === "rejected";
                  return (
                    <div
                      key={stepItem.step}
                      className="flex items-center justify-between sm:justify-start gap-2 text-xs min-w-0"
                    >
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span
                          className={`material-symbols-outlined text-base shrink-0 ${
                            isDone
                              ? "text-emerald-600 dark:text-emerald-400"
                              : isRejected
                                ? "text-error"
                                : isCurrent
                                  ? "text-primary animate-spin"
                                  : "text-outline"
                          }`}
                        >
                          {isDone
                            ? "check_circle"
                            : isRejected
                              ? "cancel"
                              : isCurrent
                                ? "sync"
                                : "radio_button_unchecked"}
                        </span>
                        <span
                          className={`truncate font-medium ${
                            isDone || isCurrent || isRejected
                              ? "text-on-surface"
                              : "text-on-surface-variant"
                          }`}
                        >
                          {stepItem.step}. {stepItem.shortLabel}
                        </span>
                      </div>
                      <span
                        className={`sm:hidden text-[11px] font-semibold shrink-0 ${
                          isDone
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isRejected
                              ? "text-error"
                              : isCurrent
                                ? "text-primary"
                                : "text-outline"
                        }`}
                      >
                        {stepItem.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Primary Business Actions */}
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
            {isExpired ? (
              <button
                type="button"
                onClick={() => onStatusChange("rejected")}
                className="min-h-[46px] px-6 py-3 rounded-xl bg-error hover:opacity-90 text-white text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <span className="material-symbols-outlined text-lg">error</span>
                <span>View Rejection &amp; Resubmit</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleRefreshStatus}
                disabled={isRefreshing}
                className="min-h-[46px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-75 text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                <span
                  className={`material-symbols-outlined text-lg ${
                    isRefreshing ? "animate-spin" : ""
                  }`}
                >
                  refresh
                </span>
                <span>
                  {isRefreshing
                    ? "Checking Status..."
                    : "Refresh Verification Status"}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => onNavigate("home")}
              className="min-h-[46px] px-5 py-3 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs sm:text-sm font-medium text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">
                storefront
              </span>
              <span>Browse NexusMarket</span>
            </button>
          </div>
        </div>

        {/* Right Column: Live Review Desk Monitor & Priority SLA */}
        <div className="lg:col-span-5 bg-surface-container-low/65 border-t lg:border-t-0 lg:border-l border-outline-variant/50 p-5 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    isExpired
                      ? "bg-error/12 text-error"
                      : "bg-primary/12 text-primary"
                  }`}
                >
                  <span className="material-symbols-outlined text-xl">
                    {isExpired ? "gpp_bad" : "hourglass_top"}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-on-surface">
                    Compliance Review Summary
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    {expeditedRequested
                      ? "Priority Business Queue"
                      : "Standard Verification Queue"}
                  </p>
                </div>
              </div>
              <span
                className={`text-xs font-mono tabular-nums font-bold ${
                  isExpired ? "text-error" : "text-primary"
                }`}
              >
                {progressPercent}%
              </span>
            </div>

            <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 space-y-4">
              <div>
                <p className="text-[11px] font-medium text-on-surface-variant">
                  48-Hour Verification Clock
                </p>
                <p
                  className={`text-2xl font-extrabold font-mono tabular-nums tracking-tight mt-1 ${
                    isExpired ? "text-error" : "text-on-surface"
                  }`}
                >
                  {isExpired
                    ? "00h : 00m : 00s"
                    : formatCountdown(remainingSeconds)}
                </p>
                <p className="text-[11px] text-on-surface-variant mt-1">
                  Auto-rejected if not accepted by an admin within 48 hours.
                </p>
              </div>

              <div className="space-y-2.5 pt-3 border-t border-outline-variant/40 text-xs">
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">
                    Application ID
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-on-surface">
                    {applicationId}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">
                    Submitted Date
                  </span>
                  <span className="font-medium text-on-surface text-right">
                    {submittedDate}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">
                    Current Status
                  </span>
                  <span
                    className={`font-semibold ${
                      isExpired
                        ? "text-error"
                        : "text-amber-700 dark:text-amber-400"
                    }`}
                  >
                    {currentStatusText}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-on-surface-variant">Last Synced</span>
                  <span className="font-mono tabular-nums font-medium text-on-surface">
                    {lastCheckedAt}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2 border-t border-outline-variant/40">
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Preparing an upcoming product launch? Request priority
              verification for accelerated commercial document review.
            </p>
            <button
              type="button"
              onClick={handleExpedite}
              disabled={expeditedRequested || isExpired}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-outline-variant/70 bg-surface-container-lowest hover:border-primary hover:bg-surface-container-low disabled:opacity-60 text-xs font-semibold text-on-surface transition-colors flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-base text-primary">
                bolt
              </span>
              <span>
                {expeditedRequested
                  ? "Priority Review Active"
                  : "Request Priority Review"}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* Application Information: 4-Column Full-Width Strip */}
      <section aria-labelledby="application-info-heading" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="application-info-heading"
              className="text-base font-bold text-on-surface"
            >
              Application Information
            </h2>
            <p className="text-xs text-on-surface-variant">
              Official submission details logged with the NexusMarket onboarding
              desk
            </p>
          </div>
          <span className="text-xs font-mono tabular-nums text-on-surface-variant">
            Ref · {applicationId}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {applicationInfoCards.map((card) => (
            <div
              key={card.index}
              className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    card.accent === "error"
                      ? "bg-error/12 text-error"
                      : card.accent === "emerald"
                        ? "bg-emerald-500/12 text-emerald-600 dark:text-emerald-400"
                        : card.accent === "amber"
                          ? "bg-amber-500/12 text-amber-700 dark:text-amber-400"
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

              <div className="min-w-0 space-y-0.5">
                <p className="text-[11px] text-on-surface-variant">
                  {card.label}
                </p>
                <p
                  className={`text-sm font-bold truncate ${
                    card.accent === "error"
                      ? "text-error"
                      : card.accent === "emerald"
                        ? "text-emerald-600 dark:text-emerald-400"
                        : card.accent === "amber"
                          ? "text-amber-700 dark:text-amber-400"
                          : "text-on-surface"
                  } ${card.mono ? "font-mono tabular-nums" : ""}`}
                >
                  {card.value}
                </p>
                <p
                  className={`text-xs text-outline truncate ${
                    card.mono ? "font-mono tabular-nums" : ""
                  }`}
                >
                  {card.subvalue}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Split: Verification Progress (Left 7 Cols) + Business Readiness & Payouts (Right 5 Cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Verification Progress Timeline */}
        <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/40">
            <div>
              <h3 className="text-base font-bold text-on-surface">
                Verification Progress
              </h3>
              <p className="text-xs text-on-surface-variant mt-0.5">
                Live milestone tracker from document intake to storefront
                activation
              </p>
            </div>
            <span className="text-xs font-mono tabular-nums font-semibold text-primary">
              Step {activeStageNumber} of 3 · {progressPercent}%
            </span>
          </div>

          <div className="relative space-y-0">
            {verificationSteps.map((item, idx) => {
              const isDone = item.state === "completed";
              const isCurrent = item.state === "current";
              const isRejected = item.state === "rejected";
              const isLast = idx === verificationSteps.length - 1;

              return (
                <div
                  key={item.step}
                  className="relative flex items-start gap-4 pb-6 last:pb-0"
                >
                  {!isLast && (
                    <div
                      aria-hidden="true"
                      className={`absolute left-[17px] top-9 bottom-0 w-px transition-colors duration-500 ${
                        isDone ? "bg-emerald-500/45" : "bg-outline-variant/50"
                      }`}
                    />
                  )}

                  <div
                    className={`relative z-10 w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors duration-300 ${
                      isDone
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30"
                        : isRejected
                          ? "bg-error/12 text-error border border-error/30"
                          : isCurrent
                            ? "bg-primary/15 text-primary border border-primary/35"
                            : "bg-surface-container-low text-outline border border-outline-variant/50"
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-lg ${
                        isCurrent ? "animate-spin" : ""
                      }`}
                    >
                      {isDone
                        ? "check_circle"
                        : isRejected
                          ? "cancel"
                          : isCurrent
                            ? "sync"
                            : "radio_button_unchecked"}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 pt-0.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-bold text-on-surface">
                        {item.title}
                      </p>
                      <span
                        className={`text-xs font-semibold ${
                          isDone
                            ? "text-emerald-600 dark:text-emerald-400"
                            : isRejected
                              ? "text-error"
                              : isCurrent
                                ? "text-primary"
                                : "text-outline"
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                    <p className="text-[11px] font-mono tabular-nums text-outline mt-1.5 truncate">
                      {item.meta}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right Column: Submitted Credentials & Business Launch Benefits */}
        <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
          <div className="pb-3 border-b border-outline-variant/40">
            <h3 className="text-base font-bold text-on-surface">
              Submitted Business &amp; KYC File
            </h3>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Credentials under verification for storefront activation
            </p>
          </div>

          <div className="space-y-2.5">
            {submittedCredentials.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-3 py-2 border-b border-outline-variant/35 last:border-b-0"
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

          <div className="pt-2 border-t border-outline-variant/40 space-y-3">
            <p className="text-xs font-bold text-on-surface">
              Unlocked Immediately Upon Approval
            </p>

            <div className="space-y-2.5">
              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low/70">
                <span className="material-symbols-outlined text-lg text-primary shrink-0 mt-0.5">
                  percent
                </span>
                <div>
                  <p className="font-semibold text-on-surface">
                    0% Month-1 Commission
                  </p>
                  <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                    Your 30-day fee waiver starts only after final approval and
                    store activation.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low/70">
                <span className="material-symbols-outlined text-lg text-secondary shrink-0 mt-0.5">
                  local_shipping
                </span>
                <div>
                  <p className="font-semibold text-on-surface">
                    Nationwide Fulfillment &amp; Alerts
                  </p>
                  <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                    Courier pickup integration and instant approval email sent
                    to{" "}
                    <span className="font-medium text-on-surface">
                      {application.email || "merchant@nexus.market"}
                    </span>
                    .
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-on-surface-variant">
              Merchant Compliance Desk
            </span>
            <span className="font-semibold text-on-surface font-mono">
              seller-compliance@nexus.market
            </span>
          </div>
        </section>
      </div>
    </div>
  );
};

export default MerchantPending;
