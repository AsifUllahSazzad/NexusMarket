import { useMemo } from "react";

export const formatFileSize = (bytes) => {
  if (!bytes) return "0 KB";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const normalizeBdDigits = (rawValue) => {
  let digits = rawValue.replace(/\D/g, "");
  if (digits.startsWith("880")) {
    digits = digits.slice(3);
  }
  if (digits.startsWith("0")) {
    digits = digits.slice(1);
  }
  return digits.slice(0, 10);
};

export const getFileNameFromUrl = (value) => {
  if (!value) return "";

  // Already an object
  if (typeof value === "object") {
    return value.originalname || "";
  }

  // JSON string
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);

      if (parsed && typeof parsed === "object") {
        return parsed.originalname || "";
      }
    } catch {
      // Not JSON, treat as a normal URL/path
    }

    try {
      const pathname = new URL(value).pathname;
      return decodeURIComponent(pathname.split("/").pop() || "");
    } catch {
      return decodeURIComponent(value.split("?")[0].split("/").pop() || "");
    }
  }

  return "";
};

export const formatBdPhoneDisplay = (digits) =>
  digits
    ? `+880 ${digits.slice(0, 4)}${digits.length > 4 ? `-${digits.slice(4)}` : ""}`
    : "+880 ";

const usePasswordStrength = (password) => {
  const checks = useMemo(
    () => [
      { label: "At least 8 characters", met: password.length >= 8 },
      {
        label: "Upper & lowercase",
        met: /[a-z]/.test(password) && /[A-Z]/.test(password),
      },
      { label: "Number or symbol", met: /[\d\W_]/.test(password) },
    ],
    [password],
  );

  const strength = useMemo(() => {
    if (!password) {
      return {
        score: 0,
        label: "Not set",
        tone: "text-on-surface-variant",
        bar: "bg-outline-variant/40",
      };
    }
    const passed =
      checks.filter((c) => c.met).length + (password.length >= 12 ? 1 : 0);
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
  }, [password, checks]);

  return { checks, strength };
};

export const PasswordStrengthMeter = ({ password }) => {
  const { checks, strength } = usePasswordStrength(password);

  return (
    <div className="space-y-2 rounded-xl bg-surface-container-low/65 border border-outline-variant/40 p-3">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-on-surface-variant font-medium">
          Password strength
        </span>
        <span className={`font-semibold ${strength.tone}`}>
          {strength.label}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {[1, 2, 3, 4].map((step) => (
          <div
            key={step}
            className={`h-1.5 rounded-full transition-colors ${
              strength.score >= step
                ? strength.bar
                : "bg-surface-container-lowest border border-outline-variant/40"
            }`}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-0.5">
        {checks.map((check) => (
          <div
            key={check.label}
            className={`flex items-center gap-1 text-[11px] ${
              check.met
                ? "text-emerald-600 dark:text-emerald-400 font-medium"
                : "text-on-surface-variant"
            }`}
          >
            <span className="material-symbols-outlined text-[14px] shrink-0">
              {check.met ? "check_circle" : "radio_button_unchecked"}
            </span>
            <span>{check.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const DocumentUploadField = ({
  id,
  label,
  required = true,
  accept,
  capture,
  helperText,
  fileData,
  error,
  onSelectFile,
  onRemoveFile,
  isPortrait = false,
}) => {
  const isPdf =
    fileData?.type === "application/pdf" ||
    fileData?.name?.toLowerCase().endsWith(".pdf");

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="block font-semibold text-on-surface text-xs"
      >
        {label} {required && <span className="text-error">*</span>}
      </label>

      {!fileData ? (
        <label
          htmlFor={id}
          className={`group flex flex-col sm:flex-row items-center justify-between gap-3 p-3.5 rounded-2xl border border-dashed transition-all cursor-pointer ${
            error
              ? "border-error bg-error/[0.04]"
              : "border-outline-variant/80 bg-surface-container-low/55 hover:border-primary hover:bg-primary/[0.03]"
          }`}
        >
          <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
            <div className="w-10 h-10 rounded-xl bg-surface-container-lowest border border-outline-variant/60 text-primary flex items-center justify-center shrink-0 group-hover:border-primary/40 transition-colors">
              <span className="material-symbols-outlined text-lg">
                {capture ? "photo_camera" : "upload_file"}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">
                {capture
                  ? "Upload or capture live photo"
                  : "Select document file"}
              </p>
              <p className="text-[11px] text-on-surface-variant truncate">
                {helperText}
              </p>
            </div>
          </div>

          <span className="w-full sm:w-auto min-h-[38px] px-3.5 py-1.5 rounded-xl bg-surface-container-lowest border border-outline-variant/70 group-hover:border-primary/60 text-[11px] font-semibold text-on-surface inline-flex items-center justify-center whitespace-nowrap shrink-0 transition-colors">
            Browse File
          </span>
        </label>
      ) : (
        <div className="flex items-center justify-between gap-3 p-3 rounded-2xl border border-emerald-500/35 bg-emerald-500/[0.04]">
          <div className="flex items-center gap-3 min-w-0">
            {isPdf ? (
              <div className="w-12 h-12 rounded-xl bg-red-500/12 border border-red-500/25 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-xl">
                  picture_as_pdf
                </span>
              </div>
            ) : fileData.previewUrl ? (
              <img
                src={fileData.previewUrl}
                alt={label}
                referrerPolicy="no-referrer"
                className={`w-12 h-12 object-cover border border-outline-variant/50 shrink-0 ${
                  isPortrait ? "rounded-full" : "rounded-xl"
                }`}
              />
            ) : (
              <div
                className={`w-12 h-12 bg-surface-container-lowest border border-outline-variant/60 text-primary flex items-center justify-center shrink-0 ${
                  isPortrait ? "rounded-full" : "rounded-xl"
                }`}
              >
                <span className="material-symbols-outlined text-xl">
                  {isPortrait ? "face" : "image"}
                </span>
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs font-semibold text-on-surface truncate">
                {fileData.name}
              </p>
              <p className="text-[11px] text-emerald-600 dark:text-emerald-400 font-medium font-mono tabular-nums inline-flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">
                  check_circle
                </span>
                <span>
                  {fileData.size
                    ? `Attached · ${formatFileSize(fileData.size)}`
                    : "On file"}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <label
              htmlFor={id}
              className="min-h-[36px] px-2.5 py-1 rounded-xl border border-outline-variant/60 bg-surface-container-lowest hover:border-primary text-[11px] font-semibold text-on-surface inline-flex items-center justify-center cursor-pointer whitespace-nowrap"
            >
              Replace
            </label>
            <button
              type="button"
              onClick={onRemoveFile}
              aria-label={`Remove ${label}`}
              className="min-h-[36px] w-9 rounded-xl border border-outline-variant/60 bg-surface-container-lowest hover:border-error hover:text-error text-on-surface-variant inline-flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </div>
      )}

      <input
        id={id}
        type="file"
        accept={accept}
        capture={capture}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onSelectFile(file);
          e.target.value = "";
        }}
        className="sr-only"
      />

      {error && (
        <p
          role="alert"
          className="flex items-center gap-1 text-[11px] font-medium text-error"
        >
          <span className="material-symbols-outlined text-[14px] shrink-0">
            error
          </span>
          <span>{error}</span>
        </p>
      )}
    </div>
  );
};
