const PROMO_CATALOG = {
  NEXUSFIRST: { type: "flat", value: 500, label: "NEXUSFIRST (-৳500)" },
  SAVE10: { type: "percent", value: 10, label: "SAVE10 (-10%)" },
  WELCOME300: { type: "flat", value: 300, label: "WELCOME300 (-৳300)" }
};

export const GATEWAY_FALLBACK_CONFIG = {
  mode: "gateway_sandbox",
  gateways: [
    {
      id: "bkash",
      name: "bKash",
      provider: "bKash Checkout API v1.2",
      merchantId: "01712-NEXUS",
      cashbackRate: 0.015,
      badge: "1.5% Cashback"
    },
    {
      id: "nagad",
      name: "Nagad",
      provider: "Nagad e-Commerce Gateway",
      merchantId: "01819-NEXUS",
      cashbackRate: 0,
      badge: "Instant Gateway"
    },
    {
      id: "card",
      name: "Credit/Debit Card",
      provider: "SSLCommerz 3DS2 Gateway",
      merchantId: "NXM-SSL-2026",
      cashbackRate: 0,
      badge: "Visa / Mastercard / Amex"
    },
    {
      id: "cod",
      name: "Cash on Delivery",
      provider: "NovaLogistics Open-Box COD",
      merchantId: "COD-INSPECT",
      cashbackRate: 0,
      badge: "Inspect First"
    }
  ]
};

export function evaluatePromoCode(subtotalBDT, rawCode) {
  const normalized = String(rawCode || "")
    .trim()
    .toUpperCase()
    .slice(0, 24);
  if (!normalized) {
    return { valid: false, code: "", discountBDT: 0, label: "" };
  }
  const rule = PROMO_CATALOG[normalized];
  if (!rule) {
    return {
      valid: false,
      code: normalized,
      discountBDT: 0,
      label: "",
      error: "Code not recognized. Try NEXUSFIRST, SAVE10, or WELCOME300."
    };
  }
  const rawDiscount =
    rule.type === "percent" ? Math.round((subtotalBDT * rule.value) / 100) : rule.value;
  return {
    valid: true,
    code: normalized,
    discountBDT: Math.min(Math.max(0, subtotalBDT), Math.max(0, rawDiscount)),
    label: rule.label
  };
}

export function formatCardNumber(raw) {
  const digits = String(raw || "")
    .replace(/\D/g, "")
    .slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

export function formatCardExpiry(raw) {
  const digits = String(raw || "")
    .replace(/\D/g, "")
    .slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function detectCardBrand(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (/^4/.test(digits)) return "Visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "Mastercard";
  if (/^3[47]/.test(digits)) return "Amex";
  return "Card";
}

export function passesLuhn(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = Number(digits[i]);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

export function isValidExpiry(expiry) {
  const match = /^(\d{2})\/(\d{2})$/.exec(String(expiry || "").trim());
  if (!match) return false;
  const month = Number(match[1]);
  const year = 2000 + Number(match[2]);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year > currentYear || (year === currentYear && month >= currentMonth);
}

export function isValidBdWalletPhone(phone) {
  const cleaned = String(phone || "").replace(/[\s-]/g, "");
  return /^(\+?88)?01[3-9]\d{8}$/.test(cleaned);
}

export function maskBdPhone(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  const local = digits.startsWith("880") ? `0${digits.slice(3)}` : digits;
  if (local.length < 7) return "017XX-••••XX";
  return `${local.slice(0, 5)}-••••${local.slice(-2)}`;
}

export async function fetchPaymentConfig() {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("/api/payments/config", { signal: controller.signal });
    clearTimeout(timer);
    if (!res.ok) return GATEWAY_FALLBACK_CONFIG;
    return await res.json();
  } catch {
    return GATEWAY_FALLBACK_CONFIG;
  }
}

export async function createPaymentSession({
  cart,
  shippingMethod,
  paymentMethod,
  promoCode,
  customer
}) {
  const items = (cart || []).map((item) => ({
    productId: item.productId || item.product?.id,
    quantity: item.quantity,
    unitPriceBDT: item.priceBDT ?? item.product?.priceBDT ?? 0
  }));

  try {
    const res = await fetch("/api/payments/create-session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items,
        shippingMethod,
        paymentMethod,
        promoCode,
        customer
      })
    });

    if (res.status >= 400 && res.status < 500 && res.status !== 404) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.error || "Invalid checkout session request.");
    }

    if (res.ok) {
      return await res.json();
    }
  } catch (err) {
    if (err instanceof Error && err.message !== "Failed to fetch" && !err.message.includes("NetworkError")) {
      throw err;
    }
  }

  // Fallback for static-only hosts without Express running
  const subtotalBDT = (cart || []).reduce(
    (sum, item) => sum + (item.priceBDT ?? item.product?.priceBDT ?? 0) * item.quantity,
    0
  );
  const shippingCostBDT = shippingMethod === "express" ? 120 : 0;
  const promo = evaluatePromoCode(subtotalBDT, promoCode);
  const totalBDT = Math.max(0, subtotalBDT + shippingCostBDT - promo.discountBDT);
  const cashbackBDT = paymentMethod === "bkash" ? Math.round(totalBDT * 0.015) : 0;

  return {
    sessionId: `PAY-LOCAL-${Math.random().toString(16).slice(2, 10).toUpperCase()}`,
    signature: "local-sandbox",
    merchantReference: `NXM-${Date.now().toString().slice(-6)}`,
    paymentMethod,
    shippingMethod,
    subtotalBDT,
    shippingCostBDT,
    discountBDT: promo.discountBDT,
    totalBDT,
    cashbackBDT,
    appliedPromoCode: promo.label,
    gatewayProvider:
      paymentMethod === "bkash"
        ? "bKash Checkout API"
        : paymentMethod === "nagad"
        ? "Nagad Digital Gateway"
        : paymentMethod === "card"
        ? "SSLCommerz 3DS2 Gateway"
        : "NovaLogistics Open-Box COD",
    mode: "gateway_sandbox",
    isLocalFallback: true
  };
}

export async function authorizePaymentSession({ session, payload }) {
  if (!session?.isLocalFallback) {
    try {
      const res = await fetch("/api/payments/authorize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: session.sessionId,
          signature: session.signature,
          ...payload
        })
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Payment authorization declined. Please check details.");
      }
      return data;
    } catch (err) {
      if (
        err instanceof Error &&
        err.message !== "Failed to fetch" &&
        !err.message.includes("NetworkError")
      ) {
        throw err;
      }
    }
  }

  // Fallback local gateway verification mirroring server rules
  const method = session.paymentMethod;
  const usingSavedToken =
    typeof payload?.savedMethodToken === "string" &&
    payload.savedMethodToken.startsWith("tok_") &&
    typeof payload?.savedMethodMask === "string";

  let maskedInstrument = "Doorstep Collection";
  let methodLabel = "Cash on Delivery";
  let tokenizedMethod = null;

  if (method === "bkash" || method === "nagad") {
    const providerName = method === "bkash" ? "bKash" : "Nagad";
    methodLabel = method === "bkash" ? "bKash Online Gateway" : "Nagad Online Gateway";
    if (!usingSavedToken) {
      if (!isValidBdWalletPhone(payload?.walletPhone)) {
        throw new Error(`Enter a valid Bangladesh ${providerName} number.`);
      }
      if (!/^\d{4,5}$/.test(String(payload?.walletPin || "").trim())) {
        throw new Error(`Enter your 4 or 5-digit ${providerName} wallet PIN.`);
      }
      maskedInstrument = maskBdPhone(payload.walletPhone);
    } else {
      maskedInstrument = payload.savedMethodMask;
    }
    if (!/^\d{6}$/.test(String(payload?.otp || "").trim())) {
      throw new Error("Enter the 6-digit gateway OTP verification code.");
    }
    if (payload?.saveMethod && !usingSavedToken) {
      tokenizedMethod = {
        id: `pm-${Date.now()}`,
        type: providerName,
        label: `${providerName} Express Wallet`,
        maskedIdentifier: maskedInstrument,
        providerToken: `tok_${method}_${Math.random().toString(36).slice(2, 8)}`,
        expiryOrMeta: "Verified Gateway Token",
        isDefault: false
      };
    }
  } else if (method === "card") {
    if (usingSavedToken) {
      maskedInstrument = payload.savedMethodMask;
      methodLabel = "Card Payment (Tokenized 3DS2)";
      if (!/^\d{6}$/.test(String(payload?.otp || "").trim())) {
        throw new Error("Enter the 6-digit 3D Secure verification code.");
      }
    } else {
      const digits = String(payload?.cardNumber || "").replace(/\D/g, "");
      if (!passesLuhn(digits)) {
        throw new Error("Enter a valid card number.");
      }
      if (!isValidExpiry(payload?.cardExpiry)) {
        throw new Error("Enter a valid unexpired MM/YY card expiry date.");
      }
      if (!/^\d{3,4}$/.test(String(payload?.cardCvv || "").trim())) {
        throw new Error("Enter a valid 3 or 4-digit CVV/CVC code.");
      }
      if (!/^\d{6}$/.test(String(payload?.otp || "").trim())) {
        throw new Error("Enter the 6-digit 3D Secure verification code.");
      }
      const brand = detectCardBrand(digits);
      const last4 = digits.slice(-4);
      maskedInstrument = `${brand} •••• ${last4}`;
      methodLabel = `${brand} Card (${session.gatewayProvider})`;
      if (payload?.saveMethod) {
        tokenizedMethod = {
          id: `pm-${Date.now()}`,
          type: "Card",
          label: `${brand} Card Token`,
          maskedIdentifier: `•••• •••• •••• ${last4}`,
          providerToken: `tok_ssl_${Math.random().toString(36).slice(2, 8)}`,
          expiryOrMeta: `Expires ${String(payload.cardExpiry).trim()}`,
          isDefault: false
        };
      }
    }
  }

  return {
    authorized: true,
    transactionId: `TXN-${method.toUpperCase()}-${Math.random()
      .toString(16)
      .slice(2, 8)
      .toUpperCase()}`,
    gatewayReference: session.merchantReference,
    gatewayProvider: session.gatewayProvider,
    paymentMethod: method,
    methodLabel,
    paymentStatus:
      method === "cod" ? "Cash on Delivery (Pending Collection)" : "Paid & Confirmed",
    maskedInstrument,
    subtotalBDT: session.subtotalBDT,
    shippingCostBDT: session.shippingCostBDT,
    discountBDT: session.discountBDT,
    totalBDT: session.totalBDT,
    cashbackBDT: session.cashbackBDT,
    appliedPromoCode: session.appliedPromoCode,
    receiptHash: `RCPT-${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    authorizedAt: new Date().toISOString(),
    tokenizedMethod
  };
}

export async function submitMerchantPayout({ amountBDT, method, note }) {
  try {
    const res = await fetch("/api/payments/payouts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ amountBDT, method, note })
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok && res.status !== 404) {
      throw new Error(data.error || "Unable to submit withdrawal request.");
    }
    if (res.ok) return data;
  } catch (err) {
    if (
      err instanceof Error &&
      err.message !== "Failed to fetch" &&
      !err.message.includes("NetworkError")
    ) {
      throw err;
    }
  }

  return {
    id: `WDR-${Math.floor(4110 + Math.random() * 800)}`,
    transactionId: `TXN-${Math.floor(98500 + Math.random() * 400)}`,
    settlementReference: `STL-${Math.random().toString(16).slice(2, 8).toUpperCase()}`,
    amountBDT,
    method,
    note,
    status: "Processing",
    estimatedArrival: "Within 1–2 Business Days"
  };
}
