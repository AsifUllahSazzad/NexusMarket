import { useState, useEffect, useRef } from "react";
import {
  normalizeBdDigits,
  formatBdPhoneDisplay,
  PasswordStrengthMeter,
  DocumentUploadField,
  getFileNameFromUrl,
} from "../auth/RegistrationShared";

const SELLER_TYPES = {
  "Retailer / Reseller": "Retailer / Reseller",
  Wholesaler: "Wholesaler",
  Manufacturer: "Manufacturer",
  "Brand Owner": "Brand Owner",
  "Authorized Distributor / Dealer": "Authorized Distributor / Dealer",
  Importer: "Importer",
  Other: "Other",
};

const buildInitialFile = (name, defaultName) => {
  const resolved = name || defaultName;
  if (!resolved) return null;
  return {
    name: resolved,
    size: 0,
    type: resolved.toLowerCase().endsWith(".pdf")
      ? "application/pdf"
      : "image/jpeg",
    previewUrl: "",
  };
};

export const MerchantRejected = ({
  application,
  onResubmit = () => {},
  onNavigate = () => {},
}) => {
  const [activePanel, setActivePanel] = useState("overview"); // "overview" | "resubmit" | "support"
  const [supportNotice, setSupportNotice] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [supportMessage, setSupportMessage] = useState("");
  const [supportTopic, setSupportTopic] = useState(
    "Trade License Verification Inquiry",
  );
  const [supportError, setSupportError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const workspaceRef = useRef(null);
  const previewUrlsRef = useRef([]);

  const [ownerName, setOwnerName] = useState(application.ownerName);
  const [email, setEmail] = useState(application.email);
  const [bdLocalMobile, setBdLocalMobile] = useState(() =>
    normalizeBdDigits(application.phone),
  );
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [sellerType, setSellerType] = useState(application.sellerType);
  const [tradeLicense, setTradeLicense] = useState(application.tradeLicense);
  const [nidNumber, setNidNumber] = useState(application.nidNumber);
  const [nidFrontFile, setNidFrontFile] = useState(() =>
    buildInitialFile(getFileNameFromUrl(application.documents?.nidFrontUrl)),
  );

  const [nidBackFile, setNidBackFile] = useState(() =>
    buildInitialFile(getFileNameFromUrl(application.documents?.nidBackUrl)),
  );
  const [ownerPhotoFile, setOwnerPhotoFile] = useState(() =>
    buildInitialFile(
      getFileNameFromUrl(
        getFileNameFromUrl(application.documents?.ownerPhotoUrl),
      ),
    ),
  );
  const [tradeLicenseFile, setTradeLicenseFile] = useState(() =>
    buildInitialFile(
      getFileNameFromUrl(application.documents?.tradeLicenseDocumentUrl),
    ),
  );
  const [complianceNote, setComplianceNote] = useState("");

  useEffect(() => {
    const urlsRef = previewUrlsRef;
    return () => {
      urlsRef.current.forEach((url) => {
        try {
          URL.revokeObjectURL(url);
        } catch {
          // ignore cleanup errors
        }
      });
    };
  }, []);

  const applicationId = "NM-00" + application.id;
  const submittedDate = application.submittedAt;
  const reviewedDate = application.reviewedAt;

  const rejectionTitle =
    application.rejectionTitle || "Business Document Verification Failed";
  const rejectionReason =
    application.rejectionReason ||
    "The submitted trade license document could not be verified. The document appears to contain incomplete or unclear information.";
  const requiredAction =
    application.requiredAction ||
    "Please upload a clear, valid, and up-to-date copy of your trade license document.";

  const clearFieldError = (key) => {
    setSubmitError("");
    if (fieldErrors[key]) {
      setFieldErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const attachDocumentFile = (
    file,
    currentFile,
    setter,
    errorKey,
    allowPdf = false,
  ) => {
    if (!file) return;
    const maxBytes = 10 * 1024 * 1024;
    if (file.size > maxBytes) {
      setFieldErrors((prev) => ({
        ...prev,
        [errorKey]: "File must be smaller than 10 MB.",
      }));
      return;
    }

    const isImage = file.type.startsWith("image/");
    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");
    if (!isImage && !(allowPdf && isPdf)) {
      setFieldErrors((prev) => ({
        ...prev,
        [errorKey]: allowPdf
          ? "Accepted formats: PDF, JPG, or PNG."
          : "Accepted formats: JPG, PNG, or WEBP image.",
      }));
      return;
    }

    if (currentFile?.previewUrl) {
      URL.revokeObjectURL(currentFile.previewUrl);
    }
    const previewUrl = isImage ? URL.createObjectURL(file) : "";
    if (previewUrl) {
      previewUrlsRef.current.push(previewUrl);
    }

    setter({
      file,
      name: file.name,
      size: file.size,
      type: file.type,
      previewUrl,
    });
    clearFieldError(errorKey);
  };

  const removeDocumentFile = (currentFile, setter, errorKey) => {
    if (currentFile?.previewUrl) {
      URL.revokeObjectURL(currentFile.previewUrl);
    }
    setter(null);
    clearFieldError(errorKey);
  };

  const scrollToWorkspace = () => {
    setTimeout(() => {
      workspaceRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 60);
  };

  console.log(getFileNameFromUrl(application.documents?.nidBackUrl))

  const handleOpenReapply = () => {
    setOwnerName(application.ownerName);
    setEmail(application.email);
    setBdLocalMobile(normalizeBdDigits(application.phone));
    setPassword("");
    setConfirmPassword("");
    setSellerType(application.sellerType);
    setTradeLicense(application.tradeLicense);
    setNidNumber(application.nidNumber);
    setNidFrontFile((prev) =>
      prev?.previewUrl
        ? prev
        : buildInitialFile(
            getFileNameFromUrl(application.documents?.nidFrontUrl),
          ),
    );
    setNidBackFile((prev) =>
      prev?.previewUrl
        ? prev
        : buildInitialFile(
            getFileNameFromUrl(application.documents?.nidBackUrl),
          ),
    );
    setOwnerPhotoFile((prev) =>
      prev?.previewUrl
        ? prev
        : buildInitialFile(
            getFileNameFromUrl(application.documents?.ownerPhotoUrl),
          ),
    );
    setTradeLicenseFile((prev) =>
      prev?.previewUrl
        ? prev
        : buildInitialFile(
            getFileNameFromUrl(application.documents?.tradeLicenseDocumentUrl),
          ),
    );
    setComplianceNote("");
    setSupportNotice("");
    setSubmitError("");
    setFieldErrors({});
    setActivePanel("resubmit");
    scrollToWorkspace();
  };

  const handleOpenSupport = () => {
    setSupportError("");
    setSupportMessage("");
    setActivePanel("support");
    scrollToWorkspace();
  };

  const validateResubmitForm = () => {
    const nextErrors = {};

    // Name
    const trimmedName = ownerName.trim();
    if (trimmedName.length < 4) {
      nextErrors.ownerName = "Enter your full name (at least 4 characters).";
    } else if (!/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(trimmedName)) {
      nextErrors.ownerName =
        "Name can only contain letters, spaces, apostrophes, and hyphens.";
    }

    // Email
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      nextErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }

    // Phone (+880 10-digit BD mobile)
    if (!/^1[3-9]\d{8}$/.test(bdLocalMobile)) {
      nextErrors.bdLocalMobile =
        "Enter a valid 10-digit Bangladesh mobile number after +880 (e.g. 1712345678).";
    }

    // Optional Password update validation (strictly validated if user enters a password)
    if (password || confirmPassword) {
      if (password.length < 8) {
        nextErrors.password = "Password must be at least 8 characters long.";
      } else if (!/[A-Z]/.test(password)) {
        nextErrors.password =
          "Password must contain at least one uppercase letter.";
      } else if (!/[a-z]/.test(password)) {
        nextErrors.password =
          "Password must contain at least one lowercase letter.";
      } else if (!/[\d\W_]/.test(password)) {
        nextErrors.password =
          "Password must contain at least one number or symbol.";
      }
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Please confirm your password.";
      } else if (confirmPassword !== password) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    // NID Number
    const cleanNid = nidNumber.replace(/[\s-]/g, "");
    if (!/^(?:\d{10}|\d{13}|\d{17})$/.test(cleanNid)) {
      nextErrors.nidNumber =
        "Enter a 10, 13, or 17-digit NID number using English digits (0-9).";
    }

    // NID Front Pic
    if (!nidFrontFile?.file) {
      nextErrors.nidFrontFile = "Upload the updated front side of your NID.";
    }

    // NID Back Pic
    if (!nidBackFile?.file) {
      nextErrors.nidBackFile = "Upload the updated back side of your NID.";
    }
    // Owner Live / Profile Photo
    if (!ownerPhotoFile?.file) {
      nextErrors.ownerPhotoFile = "Upload an updated owner photograph.";
    }

    // Trade License Number
    if (!/^(?=.*\d)[A-Za-z0-9/-]{5,32}$/.test(tradeLicense.trim())) {
      nextErrors.tradeLicense =
        "Enter a valid Trade License number (e.g. TRAD/DNCC/01928).";
    }

    // Trade License File
    if (!tradeLicenseFile?.file) {
      nextErrors.tradeLicenseFile =
        "Upload the updated trade license document.";
    }

    // Seller Account Type
    if (!Object.hasOwn(SELLER_TYPES, sellerType)) {
      nextErrors.sellerType = "Select your seller account type.";
    }

    setFieldErrors(nextErrors);
    return {
      isValid: Object.keys(nextErrors).length === 0,
      trimmedName,
      trimmedEmail,
      cleanNid,
    };
  };

  const handleResubmitSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    const { isValid, trimmedName, trimmedEmail, cleanNid } =
      validateResubmitForm();
    if (!isValid) {
      setSubmitError(
        "Please fix the highlighted account, identity, and business errors below.",
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();

      formData.append("ownerName", trimmedName);
      formData.append("email", trimmedEmail);
      formData.append("phone", formatBdPhoneDisplay(bdLocalMobile));

      if (password) {
        formData.append("password", password);
      }

      formData.append("sellerType", sellerType);
      formData.append("nidNumber", cleanNid);
      formData.append("tradeLicenseCode", tradeLicense.trim());
      formData.append("complianceNote", complianceNote.trim());

      formData.append("nidFront", nidFrontFile.file);
      formData.append("nidBack", nidBackFile.file);
      formData.append("ownerPhoto", ownerPhotoFile.file);
      formData.append("tradeLicense", tradeLicenseFile.file);

      await onResubmit(formData);

      setActivePanel("overview");
      setSupportNotice("");
    } catch (err) {
      setSubmitError(
        err?.message ||
          "Could not resubmit your application. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSupportSubmit = (e) => {
    e.preventDefault();
    if (supportMessage.trim().length < 10) {
      setSupportError(
        "Please enter at least 10 characters describing your question or appeal.",
      );
      return;
    }
    const ticketId = `SUP-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setSupportError("");
    setActivePanel("overview");
    setSupportMessage("");
    setSupportNotice(
      `Support ticket ${ticketId} opened for ${applicationId} (${supportTopic}). Our merchant support team will respond to ${application.email}.`,
    );
  };

  const applicationInfoCards = [
    {
      index: "01",
      icon: "tag",
      label: "Application ID",
      value: applicationId,
      subvalue: application.ownerName,
      mono: true,
    },
    {
      index: "02",
      icon: "calendar_today",
      label: "Submitted Date",
      value: submittedDate,
      subvalue: application.sellerType,
    },
    {
      index: "03",
      icon: "event_available",
      label: "Reviewed Date",
      value: reviewedDate,
      subvalue: "Compliance Review Desk",
    },
    {
      index: "04",
      icon: "cancel",
      label: "Status",
      value: "Rejected",
      subvalue: "Action required to reapply",
      accent: "error",
    },
  ];

  const nextSteps = [
    {
      step: "1",
      title: "1. Review the rejection reason carefully.",
      detail:
        "Check the flagged trade license details, NID records, and verification notes listed above.",
    },
    {
      step: "2",
      title: "2. Prepare the corrected documents or information.",
      detail:
        "Verify your NID number, clear front and back NID scans, owner live profile photograph, and updated trade license.",
    },
    {
      step: "3",
      title: "3. Submit your application again for verification.",
      detail:
        "Once submitted, your updated file re-enters the 48-hour verification queue for fresh admin approval.",
    },
  ];

  const submittedDocsSummary = [
    {
      label: "NID Number",
      value: application.nidNumber,
      mono: true,
    },
    {
      label: "NID Front Side",
      value: getFileNameFromUrl(application.documents?.nidFrontUrl),
      mono: true,
    },
    {
      label: "NID Back Side",
      value: getFileNameFromUrl(application.documents?.nidBackUrl),
      mono: true,
    },
    {
      label: "Owner Live Profile Photo",
      value: getFileNameFromUrl(application.documents?.ownerPhotoUrl),
      mono: true,
    },
    {
      label: "Trade License Document",
      value: getFileNameFromUrl(application.documents?.tradeLicenseDocumentUrl),
      mono: true,
    },
    {
      label: "Registered Contact",
      value: `${application.phone} · ${application.email}`,
    },
  ];

  return (
    <div className="w-full max-w-[1280px] mx-auto px-gutter py-space-lg flex flex-col gap-5 sm:gap-6">
      {/* Top Bar: NexusMarket · Action Required + Status Preview Controls */}
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-outline-variant/50">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-on-surface-variant">
            <span className="font-bold text-primary">NexusMarket</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-error">Action Required</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{applicationId}</span>
          </div>
          <h1 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight">
            Application Not Approved
          </h1>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0 w-full lg:w-auto">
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

      {/* Split Editorial Hero: Welcome + Rejection Notice + Reason Summary */}
      <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch">
        {/* Left Main Welcome & Primary Actions */}
        <div className="lg:col-span-7 p-5 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-error">
                Application Rejected
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="text-on-surface-variant">
                Merchant Verification Desk
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span className="font-mono tabular-nums text-on-surface-variant">
                Reviewed {reviewedDate}
              </span>
            </div>

            <div className="space-y-2">
              <p className="text-sm sm:text-base font-semibold text-primary">
                We appreciate your interest in becoming a NexusMarket merchant.
              </p>
              <h2 className="font-headline-lg text-2xl sm:text-3xl font-extrabold text-on-surface tracking-tight leading-tight max-w-2xl text-balance">
                Application Not Approved — Update Required
              </h2>
            </div>

            <p className="text-sm text-on-surface-variant leading-relaxed max-w-xl">
              Unfortunately, we couldn&apos;t approve your merchant application
              at this time. Please review the reason below and take the
              necessary steps to correct it.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-on-surface-variant">
              <span>
                Owner:{" "}
                <strong className="font-semibold text-on-surface">
                  {application.ownerName}
                </strong>
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span>
                NID:{" "}
                <strong className="font-mono tabular-nums font-semibold text-on-surface">
                  {application.nidNumber}
                </strong>
              </span>
              <span aria-hidden="true" className="text-outline">
                ·
              </span>
              <span>
                Trade License:{" "}
                <strong className="font-mono tabular-nums font-semibold text-on-surface">
                  {application.tradeLicense}
                </strong>
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleOpenReapply}
              className="min-h-[46px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container text-on-primary text-xs sm:text-sm font-semibold transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
            >
              <span className="material-symbols-outlined text-lg">
                edit_document
              </span>
              <span>Correct &amp; Resubmit Application</span>
            </button>

            <button
              type="button"
              onClick={handleOpenSupport}
              className="min-h-[46px] px-5 py-3 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-xs sm:text-sm font-medium text-on-surface transition-colors inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="material-symbols-outlined text-lg">
                support_agent
              </span>
              <span>Contact Support</span>
            </button>
          </div>
        </div>

        {/* Right Column: Executive Compliance Decision Summary */}
        <div className="lg:col-span-5 bg-surface-container-low/65 border-t lg:border-t-0 lg:border-l border-outline-variant/50 p-5 sm:p-8 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-error/12 text-error flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-xl">
                    gpp_bad
                  </span>
                </div>
                <div>
                  <p className="text-xs font-bold text-on-surface">
                    Reason for Rejection
                  </p>
                  <p className="text-[11px] text-on-surface-variant">
                    Compliance Review Decision
                  </p>
                </div>
              </div>
              <span className="text-xs font-semibold text-error">Rejected</span>
            </div>

            <div className="bg-surface-container-lowest border border-error/30 rounded-2xl p-4 sm:p-5 space-y-3">
              <div className="space-y-1.5">
                <p className="text-sm font-bold text-error leading-snug">
                  {rejectionTitle}
                </p>
                <p className="text-xs text-on-surface leading-relaxed">
                  {rejectionReason}
                </p>
              </div>

              <div className="pt-3 border-t border-outline-variant/40 space-y-1">
                <p className="text-[11px] font-bold text-on-surface">
                  Required Action
                </p>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  {requiredAction}
                </p>
              </div>
            </div>
          </div>

          <p className="text-xs text-on-surface-variant leading-relaxed pt-2 border-t border-outline-variant/40">
            We&apos;re happy to review your application again once the necessary
            corrections are made.
          </p>
        </div>
      </section>

      {/* Application Information: 4-Column Full-Width Strip */}
      <section
        aria-labelledby="rejected-application-info-heading"
        className="space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="rejected-application-info-heading"
              className="text-base font-bold text-on-surface"
            >
              Application Information
            </h2>
            <p className="text-xs text-on-surface-variant">
              Submission record and compliance review dates for your merchant
              file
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
                    card.accent === "error" ? "text-error" : "text-on-surface"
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

      {/* Bottom Workspace: Adaptive Split (Overview: 7/5 | Resubmit Form: 8/4) */}
      <div
        ref={workspaceRef}
        className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start scroll-mt-6"
      >
        {activePanel === "resubmit" ? (
          <>
            {/* Expanded 8-Col Resubmit Form with Full NID + Live Profile Photo + Business Docs */}
            <section className="lg:col-span-8 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-7 text-xs">
              <form
                noValidate
                onSubmit={handleResubmitSubmit}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-outline-variant/40">
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-wider text-primary font-semibold">
                      Merchant Resubmission · {applicationId}
                    </p>
                    <h3 className="text-base sm:text-lg font-bold text-on-surface mt-0.5">
                      Correct &amp; Resubmit Application
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Update your NID details, front/back scans, owner live
                      profile photograph, and trade license
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitError("");
                      setFieldErrors({});
                      setActivePanel("overview");
                    }}
                    className="min-h-[38px] px-3.5 py-1.5 rounded-xl border border-outline-variant/60 hover:bg-surface-container-low text-on-surface-variant hover:text-on-surface font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {/* Part A: Account & Contact Information */}
                <div className="space-y-4">
                  <div className="pb-2 border-b border-outline-variant/40">
                    <h4 className="text-sm font-bold text-on-surface">
                      Account &amp; Contact Information
                    </h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Confirm your legal owner name, email address, and +880
                      mobile contact
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div className="sm:col-span-2">
                      <label className="block font-semibold text-on-surface mb-1.5">
                        Owner Full Legal Name{" "}
                        <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        value={ownerName}
                        aria-invalid={Boolean(fieldErrors.ownerName)}
                        onChange={(e) => {
                          setOwnerName(e.target.value);
                          clearFieldError("ownerName");
                        }}
                        placeholder="Full legal name as shown on NID (letters only)"
                        className={`w-full h-11 px-3.5 rounded-xl text-on-surface border focus:outline-none focus:ring-1 ${
                          fieldErrors.ownerName
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                      {fieldErrors.ownerName && (
                        <p
                          role="alert"
                          className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                        >
                          <span className="material-symbols-outlined text-[14px] shrink-0">
                            error
                          </span>
                          <span>{fieldErrors.ownerName}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-semibold text-on-surface mb-1.5">
                        Email Address <span className="text-error">*</span>
                      </label>
                      <input
                        type="email"
                        value={email}
                        aria-invalid={Boolean(fieldErrors.email)}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          clearFieldError("email");
                        }}
                        placeholder="merchant@company.com"
                        className={`w-full h-11 px-3.5 rounded-xl text-on-surface border focus:outline-none focus:ring-1 ${
                          fieldErrors.email
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                      {fieldErrors.email && (
                        <p
                          role="alert"
                          className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                        >
                          <span className="material-symbols-outlined text-[14px] shrink-0">
                            error
                          </span>
                          <span>{fieldErrors.email}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-semibold text-on-surface mb-1.5">
                        Mobile Number (Bangladesh +880){" "}
                        <span className="text-error">*</span>
                      </label>
                      <div
                        className={`flex items-stretch h-11 rounded-xl border overflow-hidden focus-within:ring-1 transition-colors ${
                          fieldErrors.bdLocalMobile
                            ? "bg-error/[0.04] border-error focus-within:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus-within:border-primary focus-within:ring-primary"
                        }`}
                      >
                        <span className="px-3 flex items-center gap-1.5 bg-surface-container border-r border-outline-variant/50 text-on-surface font-mono tabular-nums font-semibold shrink-0">
                          <span>BD</span>
                          <span>+880</span>
                        </span>
                        <input
                          type="tel"
                          inputMode="numeric"
                          value={bdLocalMobile}
                          aria-invalid={Boolean(fieldErrors.bdLocalMobile)}
                          onChange={(e) => {
                            setBdLocalMobile(normalizeBdDigits(e.target.value));
                            clearFieldError("bdLocalMobile");
                          }}
                          placeholder="1712345678"
                          className="w-full h-full px-3 bg-transparent text-on-surface font-mono tabular-nums focus:outline-none"
                        />
                      </div>
                      {fieldErrors.bdLocalMobile && (
                        <p
                          role="alert"
                          className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                        >
                          <span className="material-symbols-outlined text-[14px] shrink-0">
                            error
                          </span>
                          <span>{fieldErrors.bdLocalMobile}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Optional Password Update */}
                  <div className="pt-2 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                      <div>
                        <label className="block font-semibold text-on-surface mb-1.5">
                          New Password{" "}
                          <span className="text-on-surface-variant font-normal">
                            (Optional)
                          </span>
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            aria-invalid={Boolean(fieldErrors.password)}
                            onChange={(e) => {
                              setPassword(e.target.value);
                              clearFieldError("password");
                              clearFieldError("confirmPassword");
                            }}
                            placeholder="Leave blank to keep current"
                            className={`w-full h-11 pl-3.5 pr-11 rounded-xl text-on-surface font-mono text-xs border focus:outline-none focus:ring-1 ${
                              fieldErrors.password
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={
                              showPassword ? "Hide password" : "Show password"
                            }
                            className="absolute right-1 w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface rounded-lg cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-lg select-none">
                              {showPassword ? "visibility_off" : "visibility"}
                            </span>
                          </button>
                        </div>
                        {fieldErrors.password && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{fieldErrors.password}</span>
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block font-semibold text-on-surface mb-1.5">
                          Confirm New Password
                        </label>
                        <div className="relative flex items-center">
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            aria-invalid={Boolean(fieldErrors.confirmPassword)}
                            onChange={(e) => {
                              setConfirmPassword(e.target.value);
                              clearFieldError("confirmPassword");
                            }}
                            placeholder="Re-enter new password"
                            className={`w-full h-11 pl-3.5 pr-11 rounded-xl text-on-surface font-mono text-xs border focus:outline-none focus:ring-1 ${
                              fieldErrors.confirmPassword
                                ? "bg-error/[0.04] border-error focus:ring-error"
                                : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              setShowConfirmPassword((prev) => !prev)
                            }
                            aria-label={
                              showConfirmPassword
                                ? "Hide confirm password"
                                : "Show confirm password"
                            }
                            className="absolute right-1 w-9 h-9 flex items-center justify-center text-outline hover:text-on-surface rounded-lg cursor-pointer"
                          >
                            <span className="material-symbols-outlined text-lg select-none">
                              {showConfirmPassword
                                ? "visibility_off"
                                : "visibility"}
                            </span>
                          </button>
                        </div>
                        {fieldErrors.confirmPassword && (
                          <p
                            role="alert"
                            className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                          >
                            <span className="material-symbols-outlined text-[14px] shrink-0">
                              error
                            </span>
                            <span>{fieldErrors.confirmPassword}</span>
                          </p>
                        )}
                      </div>
                    </div>

                    {(password || confirmPassword) && (
                      <PasswordStrengthMeter password={password} />
                    )}
                  </div>
                </div>

                {/* Part B: Identity Verification (NID Number, Front, Back & Owner Live Photo) */}
                <div className="pt-4 border-t border-outline-variant/40 space-y-4">
                  <div className="pb-2 border-b border-outline-variant/40">
                    <h4 className="text-sm font-bold text-on-surface">
                      Identity Verification &amp; Live Photography
                    </h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Ensure your NID number uses English digits (0-9) and all
                      uploaded images are clear and uncropped
                    </p>
                  </div>

                  <div>
                    <label className="block font-semibold text-on-surface mb-1.5">
                      NID Number <span className="text-error">*</span>
                    </label>
                    <div className="relative flex items-center">
                      <span className="material-symbols-outlined absolute left-3 text-outline text-base pointer-events-none">
                        badge
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={nidNumber}
                        aria-invalid={Boolean(fieldErrors.nidNumber)}
                        onChange={(e) => {
                          setNidNumber(
                            e.target.value.replace(/[^\d]/g, "").slice(0, 17),
                          );
                          clearFieldError("nidNumber");
                        }}
                        placeholder="10, 13, or 17-digit National ID number (0-9)"
                        className={`w-full h-11 pl-9 pr-3 rounded-xl text-on-surface font-mono tabular-nums border focus:outline-none focus:ring-1 ${
                          fieldErrors.nidNumber
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                    </div>
                    {fieldErrors.nidNumber && (
                      <p
                        role="alert"
                        className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                      >
                        <span className="material-symbols-outlined text-[14px] shrink-0">
                          error
                        </span>
                        <span>{fieldErrors.nidNumber}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <DocumentUploadField
                      id="resubmitNidFrontUpload"
                      label="NID Front-side Image"
                      accept="image/jpeg,image/png,image/webp"
                      helperText="JPG or PNG · Clear front view"
                      fileData={nidFrontFile}
                      error={fieldErrors.nidFrontFile}
                      onSelectFile={(file) =>
                        attachDocumentFile(
                          file,
                          nidFrontFile,
                          setNidFrontFile,
                          "nidFrontFile",
                        )
                      }
                      onRemoveFile={() =>
                        removeDocumentFile(
                          nidFrontFile,
                          setNidFrontFile,
                          "nidFrontFile",
                        )
                      }
                    />

                    <DocumentUploadField
                      id="resubmitNidBackUpload"
                      label="NID Back-side Image"
                      accept="image/jpeg,image/png,image/webp"
                      helperText="JPG or PNG · Readable barcode"
                      fileData={nidBackFile}
                      error={fieldErrors.nidBackFile}
                      onSelectFile={(file) =>
                        attachDocumentFile(
                          file,
                          nidBackFile,
                          setNidBackFile,
                          "nidBackFile",
                        )
                      }
                      onRemoveFile={() =>
                        removeDocumentFile(
                          nidBackFile,
                          setNidBackFile,
                          "nidBackFile",
                        )
                      }
                    />
                  </div>

                  <DocumentUploadField
                    id="resubmitOwnerPhotoUpload"
                    label="Owner's Live / Profile Photograph"
                    accept="image/jpeg,image/png,image/webp"
                    capture="user"
                    isPortrait
                    helperText="JPG or PNG · Front-facing portrait without sunglasses or glare"
                    fileData={ownerPhotoFile}
                    error={fieldErrors.ownerPhotoFile}
                    onSelectFile={(file) =>
                      attachDocumentFile(
                        file,
                        ownerPhotoFile,
                        setOwnerPhotoFile,
                        "ownerPhotoFile",
                      )
                    }
                    onRemoveFile={() =>
                      removeDocumentFile(
                        ownerPhotoFile,
                        setOwnerPhotoFile,
                        "ownerPhotoFile",
                      )
                    }
                  />
                </div>

                {/* Part C: Business Credentials & Trade License Document */}
                <div className="pt-4 border-t border-outline-variant/40 space-y-4">
                  <div className="pb-2 border-b border-outline-variant/40">
                    <h4 className="text-sm font-bold text-on-surface">
                      Business Credentials &amp; Trade License
                    </h4>
                    <p className="text-[11px] text-on-surface-variant mt-0.5">
                      Upload a clear, valid, and up-to-date copy of your trade
                      license document
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <label className="block font-semibold text-on-surface mb-1.5">
                        Trade License No. <span className="text-error">*</span>
                      </label>
                      <input
                        type="text"
                        value={tradeLicense}
                        aria-invalid={Boolean(fieldErrors.tradeLicense)}
                        onChange={(e) => {
                          setTradeLicense(e.target.value);
                          clearFieldError("tradeLicense");
                        }}
                        placeholder="e.g. TRAD/DNCC/01928"
                        className={`w-full h-11 px-3.5 rounded-xl text-on-surface font-mono tabular-nums border focus:outline-none focus:ring-1 ${
                          fieldErrors.tradeLicense
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      />
                      {fieldErrors.tradeLicense && (
                        <p
                          role="alert"
                          className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                        >
                          <span className="material-symbols-outlined text-[14px] shrink-0">
                            error
                          </span>
                          <span>{fieldErrors.tradeLicense}</span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block font-semibold text-on-surface mb-1.5">
                        Seller Account Type{" "}
                        <span className="text-error">*</span>
                      </label>
                      <select
                        value={sellerType}
                        aria-invalid={Boolean(fieldErrors.sellerType)}
                        onChange={(e) => {
                          setSellerType(e.target.value);
                          clearFieldError("sellerType");
                        }}
                        className={`w-full h-11 px-3 rounded-xl text-on-surface border focus:outline-none focus:ring-1 cursor-pointer ${
                          fieldErrors.sellerType
                            ? "bg-error/[0.04] border-error focus:ring-error"
                            : "bg-surface-container-low/70 border-outline-variant/60 focus:border-primary focus:ring-primary"
                        }`}
                      >
                        {Object.entries(SELLER_TYPES).map(([value, label]) => (
                          <option key={value} value={value}>
                            {label}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.sellerType && (
                        <p
                          role="alert"
                          className="mt-1 flex items-center gap-1 text-[11px] font-medium text-error"
                        >
                          <span className="material-symbols-outlined text-[14px] shrink-0">
                            error
                          </span>
                          <span>{fieldErrors.sellerType}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  <DocumentUploadField
                    id="resubmitTradeLicenseUpload"
                    label="Trade License Document (PDF/JPG/PNG)"
                    accept=".pdf,application/pdf,image/jpeg,image/png,image/webp"
                    helperText="PDF, JPG, or PNG · Clear, valid & up-to-date scan"
                    fileData={tradeLicenseFile}
                    error={fieldErrors.tradeLicenseFile}
                    onSelectFile={(file) =>
                      attachDocumentFile(
                        file,
                        tradeLicenseFile,
                        setTradeLicenseFile,
                        "tradeLicenseFile",
                        true,
                      )
                    }
                    onRemoveFile={() =>
                      removeDocumentFile(
                        tradeLicenseFile,
                        setTradeLicenseFile,
                        "tradeLicenseFile",
                      )
                    }
                  />

                  <div>
                    <label className="block font-semibold text-on-surface mb-1.5">
                      Correction Note for Verification Team (Optional)
                    </label>
                    <textarea
                      rows={2}
                      value={complianceNote}
                      onChange={(e) => setComplianceNote(e.target.value)}
                      placeholder="Describe updated NID scans, live portrait photo, or trade license corrections..."
                      className="w-full p-3.5 bg-surface-container-low/70 border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    />
                  </div>
                </div>

                {submitError && (
                  <p
                    role="alert"
                    className="p-3 rounded-xl bg-error/[0.06] border border-error/30 text-error font-medium"
                  >
                    {submitError}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-[11px] text-on-surface-variant">
                    Submitting resets your 48-hour admin verification clock.
                  </p>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="min-h-[46px] px-6 py-3 rounded-xl bg-primary hover:bg-primary-container disabled:opacity-60 text-on-primary font-semibold transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 shadow-xs"
                  >
                    <span className="material-symbols-outlined text-base">
                      send
                    </span>
                    <span>
                      {isSubmitting
                        ? "Submitting..."
                        : "Submit Corrected Application"}
                    </span>
                  </button>
                </div>
              </form>
            </section>

            {/* Right 4-Col Resubmission Checklist */}
            <aside className="lg:col-span-4 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
              <div className="pb-3 border-b border-outline-variant/40">
                <h3 className="text-base font-bold text-on-surface">
                  What happens next?
                </h3>
                <p className="text-xs text-on-surface-variant mt-0.5">
                  Verification guidelines before you resubmit
                </p>
              </div>

              <div className="space-y-3">
                {nextSteps.map((item) => (
                  <div
                    key={item.step}
                    className="p-3.5 rounded-xl bg-surface-container-low/70 space-y-1"
                  >
                    <p className="font-bold text-on-surface">{item.title}</p>
                    <p className="text-on-surface-variant leading-relaxed">
                      {item.detail}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-outline-variant/40 space-y-2.5">
                <p className="font-bold text-on-surface">Need Help?</p>
                <p className="text-on-surface-variant leading-relaxed">
                  If you believe this decision was made in error or need
                  assistance, please contact our merchant support team.
                </p>
                <button
                  type="button"
                  onClick={handleOpenSupport}
                  className="w-full min-h-[42px] py-2 px-4 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-on-surface font-medium transition-colors cursor-pointer inline-flex items-center justify-center gap-2 whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base">
                    support_agent
                  </span>
                  <span>Contact Support</span>
                </button>
              </div>
            </aside>
          </>
        ) : (
          <>
            {/* Overview & Support Mode: Left 7 Cols — What Happens Next + Submitted Identity & Docs */}
            <section className="lg:col-span-7 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-outline-variant/40">
                <div>
                  <h3 className="text-base font-bold text-on-surface">
                    What happens next?
                  </h3>
                  <p className="text-xs text-on-surface-variant mt-0.5">
                    Follow these three steps to resolve the issue and re-enter
                    verification
                  </p>
                </div>
                <span className="text-xs font-semibold text-error">
                  Resubmission Open
                </span>
              </div>

              <div className="relative space-y-0">
                {nextSteps.map((item, idx) => {
                  const isLast = idx === nextSteps.length - 1;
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
                      <div className="relative z-10 w-9 h-9 rounded-xl bg-primary/12 text-primary border border-primary/25 flex items-center justify-center shrink-0 font-mono tabular-nums text-xs font-bold">
                        0{item.step}
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <p className="text-sm font-bold text-on-surface">
                          {item.title}
                        </p>
                        <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                          {item.detail}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Submitted Identity & Document File Overview */}
              <div className="pt-4 border-t border-outline-variant/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-bold text-on-surface">
                    Submitted Identity &amp; Business Documents
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenReapply}
                    className="text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    Update Documents
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  {submittedDocsSummary.map((doc) => (
                    <div
                      key={doc.label}
                      className="p-3.5 rounded-xl bg-surface-container-low/70 space-y-0.5 min-w-0"
                    >
                      <p className="text-[11px] text-on-surface-variant">
                        {doc.label}
                      </p>
                      <p
                        className={`font-semibold text-on-surface truncate ${
                          doc.mono ? "font-mono tabular-nums" : ""
                        }`}
                      >
                        {doc.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Right 5 Cols: Need Help? OR Contact Support Form */}
            <section className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-5 sm:p-6 space-y-5 text-xs">
              {activePanel === "support" ? (
                <form
                  noValidate
                  onSubmit={handleSupportSubmit}
                  className="space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-outline-variant/40">
                    <div>
                      <h3 className="text-base font-bold text-on-surface">
                        Contact Merchant Support
                      </h3>
                      <p className="text-[11px] text-on-surface-variant mt-0.5">
                        Appeal a decision or request document review assistance
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setSupportError("");
                        setActivePanel("overview");
                      }}
                      className="text-on-surface-variant hover:text-on-surface font-medium cursor-pointer"
                    >
                      Back
                    </button>
                  </div>

                  <div>
                    <label className="block font-medium text-on-surface mb-1">
                      Inquiry Topic
                    </label>
                    <select
                      value={supportTopic}
                      onChange={(e) => setSupportTopic(e.target.value)}
                      className="w-full h-10 px-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
                    >
                      <option value="Trade License Verification Inquiry">
                        Trade License Verification Inquiry
                      </option>
                      <option value="NID & Live Photo Verification Inquiry">
                        NID &amp; Live Photo Verification Inquiry
                      </option>
                      <option value="Decision Appeal Request">
                        Decision Appeal Request
                      </option>
                    </select>
                  </div>

                  <div>
                    <label className="block font-medium text-on-surface mb-1">
                      Message to Support Team
                    </label>
                    <textarea
                      rows={4}
                      value={supportMessage}
                      onChange={(e) => {
                        setSupportError("");
                        setSupportMessage(e.target.value);
                      }}
                      placeholder={`Reference ${applicationId} and describe what you need help with...`}
                      className="w-full p-3 bg-surface-container-low border border-outline-variant/60 rounded-xl text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                    />
                  </div>

                  {supportError && (
                    <p role="alert" className="text-error font-medium">
                      {supportError}
                    </p>
                  )}

                  <button
                    type="submit"
                    className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-base">
                      mail
                    </span>
                    <span>Send Support Request</span>
                  </button>
                </form>
              ) : (
                <>
                  <div className="pb-3 border-b border-outline-variant/40">
                    <h3 className="text-base font-bold text-on-surface">
                      Need Help?
                    </h3>
                    <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                      If you believe this decision was made in error or need
                      assistance, please contact our merchant support team.
                    </p>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low/70">
                      <span className="material-symbols-outlined text-lg text-error shrink-0 mt-0.5">
                        badge
                      </span>
                      <div>
                        <p className="font-semibold text-on-surface">
                          NID, Live Photo &amp; License
                        </p>
                        <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                          Verify your NID number, clear front/back NID photos,
                          owner live profile portrait, and valid trade license
                          scan.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3.5 rounded-xl bg-surface-container-low/70">
                      <span className="material-symbols-outlined text-lg text-primary shrink-0 mt-0.5">
                        schedule
                      </span>
                      <div>
                        <p className="font-semibold text-on-surface">
                          Fresh 48-Hour Review
                        </p>
                        <p className="text-on-surface-variant mt-0.5 leading-relaxed">
                          We&apos;re happy to review your application again once
                          the necessary corrections are made.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-outline-variant/40 flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={handleOpenReapply}
                      className="w-full min-h-[44px] py-2.5 px-4 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-base">
                        edit_document
                      </span>
                      <span>Correct &amp; Resubmit Application</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleOpenSupport}
                      className="w-full min-h-[44px] py-2.5 px-4 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low text-on-surface font-medium transition-colors cursor-pointer flex items-center justify-center gap-2 whitespace-nowrap"
                    >
                      <span className="material-symbols-outlined text-base">
                        support_agent
                      </span>
                      <span>Contact Support</span>
                    </button>
                  </div>

                  <div className="pt-2 border-t border-outline-variant/40 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-on-surface-variant">
                      Merchant Support Desk
                    </span>
                    <span className="font-semibold text-on-surface font-mono">
                      seller-compliance@nexus.market
                    </span>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};
