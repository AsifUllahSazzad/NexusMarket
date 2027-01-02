import { useState, useMemo, useEffect, useRef } from "react";

const BD_CITIES = [
  "Dhaka",
  "Chattogram",
  "Sylhet",
  "Rajshahi",
  "Khulna",
  "Gazipur",
  "Narayanganj",
  "Cumilla",
  "Barishal",
  "Rangpur",
  "Mymensingh",
  "Cox's Bazar",
  "Bogura",
  "Jessore",
  "Savar",
];

const ADDRESS_LABELS = ["Home", "Office", "Studio", "Other"];

const EMPTY_ADDRESS = {
  label: "Home",
  recipientName: "",
  phone: "+880 ",
  street: "",
  area: "",
  city: "Dhaka",
  postalCode: "",
  isDefault: false,
};

const validateAddressForm = (form) => {
  const nextErrors = {};

  const label = (form.label || "").trim();
  if (!label || !ADDRESS_LABELS.includes(label)) {
    nextErrors.label = "Select a valid address label.";
  }

  const recipientName = (form.recipientName || "").trim();
  if (!recipientName) {
    nextErrors.recipientName = "Recipient name is required.";
  } else if (recipientName.length < 4) {
    nextErrors.recipientName = "Recipient name must be at least 4 characters.";
  } else if (recipientName.length > 80) {
    nextErrors.recipientName = "Recipient name cannot exceed 80 characters.";
  } else if (!/^[A-Za-z]+(?:[ .'\u2019-][A-Za-z]+)*$/.test(recipientName)) {
    nextErrors.recipientName =
      "Name can only contain letters, spaces, apostrophes, and hyphens.";
  }

  const rawPhone = (form.phone || "").trim();
  const cleanPhone = rawPhone.replace(/[\s\-()]/g, "");
  if (!cleanPhone || cleanPhone === "+880" || cleanPhone === "880") {
    nextErrors.phone = "Contact phone number is required.";
  } else if (
    !/^(\+8801[3-9]\d{8}|8801[3-9]\d{8}|01[3-9]\d{8})$/.test(cleanPhone)
  ) {
    nextErrors.phone =
      "Enter a valid Bangladesh mobile number (e.g. +880 1712-448910).";
  }

  const street = (form.street || "").trim();
  if (!street) {
    nextErrors.street = "Street / house address is required.";
  } else if (street.length < 5) {
    nextErrors.street =
      "Enter a complete street address (at least 5 characters).";
  } else if (street.length > 250) {
    nextErrors.street = "Street address cannot exceed 250 characters.";
  }

  const area = (form.area || "").trim();
  if (!area) {
    nextErrors.area = "Area / Thana is required.";
  } else if (area.length < 2) {
    nextErrors.area = "Area / Thana must be at least 2 characters.";
  } else if (area.length > 100) {
    nextErrors.area = "Area / Thana cannot exceed 100 characters.";
  }

  const city = (form.city || "").trim();
  if (!city) {
    nextErrors.city = "Please select a city.";
  } else if (city.length < 2) {
    nextErrors.city = "City must be at least 2 characters.";
  } else if (city.length > 100) {
    nextErrors.city = "City cannot exceed 100 characters.";
  }

  const postalCode = (form.postalCode || "").trim();
  if (!postalCode) {
    nextErrors.postalCode = "Postal code is required.";
  } else if (!/^\d{4}$/.test(postalCode)) {
    nextErrors.postalCode = "Postal code must contain exactly 4 digits.";
  }

  return nextErrors;
};

const FIELD_IDS = {
  label: "buyer-address-label",
  recipientName: "buyer-address-recipient",
  phone: "buyer-address-phone",
  street: "buyer-address-street",
  area: "buyer-address-area",
  city: "buyer-address-city-trigger",
  postalCode: "buyer-address-postal",
};

export const BuyerAddresses = ({
  addresses = [],
  onSaveAddress,
  onDeleteAddress,
  onSetDefaultAddress,
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [citySearch, setCitySearch] = useState("");
  const cityDropdownRef = useRef(null);

  useEffect(() => {
    if (!isCityDropdownOpen) return;

    const handleOutsideClick = (event) => {
      if (
        cityDropdownRef.current &&
        !cityDropdownRef.current.contains(event.target)
      ) {
        setIsCityDropdownOpen(false);
        setCitySearch("");
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsCityDropdownOpen(false);
        setCitySearch("");
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isCityDropdownOpen]);

  const filteredCities = useMemo(() => {
    const q = citySearch.trim().toLowerCase();
    if (!q) return BD_CITIES;
    return BD_CITIES.filter((c) => c.toLowerCase().includes(q));
  }, [citySearch]);

  const closeForm = () => {
    setIsFormOpen(false);
    setEditingId(null);
    setErrors({});
    setTouched({});
    setSubmitError("");
    setIsCityDropdownOpen(false);
    setCitySearch("");
  };

  const openAddForm = () => {
    setEditingId(null);
    setForm({ ...EMPTY_ADDRESS, isDefault: addresses.length === 0 });
    setErrors({});
    setTouched({});
    setSubmitError("");
    setIsCityDropdownOpen(false);
    setCitySearch("");
    setIsFormOpen(true);
  };

  const openEditForm = (addr) => {
    setEditingId(addr.id);
    setForm({
      label: ADDRESS_LABELS.includes(addr.label) ? addr.label : "Home",
      recipientName: addr.recipientName || "",
      phone: addr.phone || "+880 ",
      street: addr.street || "",
      area: addr.area || "",
      city: addr.city || "",
      postalCode: addr.postalCode || "",
      isDefault: Boolean(addr.isDefault),
    });
    setErrors({});
    setTouched({});
    setSubmitError("");
    setIsCityDropdownOpen(false);
    setCitySearch("");
    setIsFormOpen(true);
  };

  const updateField = (field, value) => {
    const nextValue =
      field === "postalCode" ? value.replace(/\D/g, "").slice(0, 4) : value;
    const nextForm = { ...form, [field]: nextValue };

    setForm(nextForm);
    if (touched[field] || errors[field]) {
      const validation = validateAddressForm(nextForm);
      setErrors((prevErrors) => {
        const updated = { ...prevErrors };
        if (validation[field]) {
          updated[field] = validation[field];
        } else {
          delete updated[field];
        }
        return updated;
      });
    }

    if (submitError) {
      setSubmitError("");
    }
  };

  const handleFieldBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const validation = validateAddressForm(form);
    setErrors((prev) => {
      const updated = { ...prev };
      if (validation[field]) {
        updated[field] = validation[field];
      } else {
        delete updated[field];
      }
      return updated;
    });
  };

  const handleSelectCity = (cityName) => {
    setTouched((prev) => ({ ...prev, city: true }));
    updateField("city", cityName);
    setErrors((prev) => {
      const updated = { ...prev };
      delete updated.city;
      return updated;
    });
    setIsCityDropdownOpen(false);
    setCitySearch("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validateAddressForm(form);

    setTouched({
      label: true,
      recipientName: true,
      phone: true,
      street: true,
      area: true,
      city: true,
      postalCode: true,
    });

    setErrors(nextErrors);

    const errorKeys = Object.keys(nextErrors);

    if (errorKeys.length > 0) {
      setSubmitError(
        `Please fix the ${errorKeys.length} highlighted field${
          errorKeys.length === 1 ? "" : "s"
        } above before saving.`,
      );

      const firstId = FIELD_IDS[errorKeys[0]];

      if (firstId) {
        document.getElementById(firstId)?.focus();
      }

      return;
    }

    setSubmitError("");

    try {
      await onSaveAddress({
        id: editingId || null,
        label: form.label.trim() || "Home",
        recipientName: form.recipientName.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        area: form.area.trim(),
        city: form.city.trim(),
        postalCode: form.postalCode.trim(),
        isDefault: form.isDefault,
      });

      closeForm();
    } catch (error) {
      console.error("Save Address Error:", error);

      setSubmitError(
        error.message || "Failed to save address. Please try again.",
      );
    }
  };

  const getInputClass = (field, extra = "") =>
    `w-full h-11 sm:h-10 px-3 rounded-xl text-on-surface focus:outline-none focus:ring-2 transition-colors border ${extra} ${
      errors[field]
        ? "bg-error/[0.04] border-error focus:border-error focus:ring-error/25"
        : "bg-surface-container-low border-outline-variant/60 focus:border-primary focus:ring-primary/20"
    }`;

  const renderError = (field) => {
    if (!errors[field]) return null;
    return (
      <p
        id={`${FIELD_IDS[field]}-error`}
        role="alert"
        className="mt-1.5 flex items-start gap-1 text-[11px] font-medium text-error leading-snug"
      >
        <span className="material-symbols-outlined text-[14px] shrink-0 mt-px">
          error
        </span>
        <span>{errors[field]}</span>
      </p>
    );
  };

  return (
    <div className="flex flex-col gap-6 text-xs">
      {/* Header Bar */}
      <div className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-base font-bold text-on-surface">
            Saved Shipping Addresses
          </h2>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Manage delivery addresses and choose your default checkout
            destination
          </p>
        </div>

        <button
          type="button"
          onClick={openAddForm}
          className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="material-symbols-outlined text-sm">
            add_location_alt
          </span>
          <span>Add New Address</span>
        </button>
      </div>

      {/* Add / Edit Address Form */}
      {isFormOpen && (
        <form
          noValidate
          onSubmit={handleSubmit}
          className="bg-surface-container-lowest border border-primary/50 rounded-2xl p-4 sm:p-6 space-y-4"
        >
          <div className="pb-3 border-b border-outline-variant/40 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-on-surface">
                {editingId
                  ? "Edit Shipping Address"
                  : "Add New Shipping Address"}
              </h3>
              <p className="text-[11px] text-on-surface-variant mt-0.5">
                All fields marked with{" "}
                <span className="text-error font-semibold">*</span> are required
                for accurate delivery.
              </p>
            </div>
            <button
              type="button"
              onClick={closeForm}
              className="text-xs font-medium text-on-surface-variant hover:text-on-surface cursor-pointer shrink-0"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div>
              <label
                htmlFor={FIELD_IDS.label}
                className="block font-medium text-on-surface mb-1.5"
              >
                Address Label <span className="text-error">*</span>
              </label>
              <select
                id={FIELD_IDS.label}
                value={form.label}
                aria-invalid={Boolean(errors.label)}
                aria-describedby={
                  errors.label ? `${FIELD_IDS.label}-error` : undefined
                }
                onChange={(e) => updateField("label", e.target.value)}
                onBlur={() => handleFieldBlur("label")}
                className={getInputClass("label", "cursor-pointer")}
              >
                {ADDRESS_LABELS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              {renderError("label")}
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.recipientName}
                className="block font-medium text-on-surface mb-1.5"
              >
                Recipient Name <span className="text-error">*</span>
              </label>
              <input
                id={FIELD_IDS.recipientName}
                type="text"
                value={form.recipientName}
                maxLength={80}
                aria-invalid={Boolean(errors.recipientName)}
                aria-describedby={
                  errors.recipientName
                    ? `${FIELD_IDS.recipientName}-error`
                    : undefined
                }
                onChange={(e) => updateField("recipientName", e.target.value)}
                onBlur={() => handleFieldBlur("recipientName")}
                placeholder="e.g. Tanvir Ahmed"
                className={getInputClass("recipientName")}
              />
              {renderError("recipientName")}
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.phone}
                className="block font-medium text-on-surface mb-1.5"
              >
                Contact Phone <span className="text-error">*</span>
              </label>
              <input
                id={FIELD_IDS.phone}
                type="tel"
                value={form.phone}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? `${FIELD_IDS.phone}-error` : undefined
                }
                onChange={(e) => updateField("phone", e.target.value)}
                onBlur={() => handleFieldBlur("phone")}
                placeholder="+880 1712-448910"
                className={getInputClass("phone", "font-mono tabular-nums")}
              />
              {renderError("phone")}
            </div>
          </div>

          <div>
            <label
              htmlFor={FIELD_IDS.street}
              className="block font-medium text-on-surface mb-1.5"
            >
              Street Address / Apartment <span className="text-error">*</span>
            </label>
            <input
              id={FIELD_IDS.street}
              type="text"
              value={form.street}
              maxLength={250}
              aria-invalid={Boolean(errors.street)}
              aria-describedby={
                errors.street ? `${FIELD_IDS.street}-error` : undefined
              }
              onChange={(e) => updateField("street", e.target.value)}
              onBlur={() => handleFieldBlur("street")}
              placeholder="House, road, floor, or apartment number"
              className={getInputClass("street")}
            />
            {renderError("street")}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-start">
            <div>
              <label
                htmlFor={FIELD_IDS.area}
                className="block font-medium text-on-surface mb-1.5"
              >
                Area / Thana <span className="text-error">*</span>
              </label>
              <input
                id={FIELD_IDS.area}
                type="text"
                value={form.area}
                maxLength={100}
                aria-invalid={Boolean(errors.area)}
                aria-describedby={
                  errors.area ? `${FIELD_IDS.area}-error` : undefined
                }
                onChange={(e) => updateField("area", e.target.value)}
                onBlur={() => handleFieldBlur("area")}
                placeholder="e.g. Dhanmondi"
                className={getInputClass("area")}
              />
              {renderError("area")}
            </div>

            <div ref={cityDropdownRef} className="relative">
              <label
                htmlFor={FIELD_IDS.city}
                className="block font-medium text-on-surface mb-1.5"
              >
                City <span className="text-error">*</span>
              </label>
              <button
                id={FIELD_IDS.city}
                type="button"
                aria-haspopup="listbox"
                aria-expanded={isCityDropdownOpen}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={
                  errors.city ? `${FIELD_IDS.city}-error` : undefined
                }
                onClick={() => {
                  setIsCityDropdownOpen((prev) => !prev);
                  setCitySearch("");
                }}
                className={`w-full h-11 sm:h-10 px-3 rounded-xl text-xs flex items-center justify-between gap-2 border transition-colors cursor-pointer ${
                  errors.city
                    ? "bg-error/[0.04] border-error text-on-surface"
                    : isCityDropdownOpen
                      ? "bg-surface-container-low border-primary ring-2 ring-primary/20 text-on-surface"
                      : "bg-surface-container-low border-outline-variant/60 hover:border-outline text-on-surface"
                }`}
              >
                <span className="inline-flex items-center gap-2 min-w-0">
                  <span className="material-symbols-outlined text-[16px] text-on-surface-variant shrink-0">
                    location_city
                  </span>
                  <span
                    className={`truncate ${
                      form.city.trim()
                        ? "text-on-surface font-medium"
                        : "text-outline"
                    }`}
                  >
                    {form.city.trim() || "Select your city"}
                  </span>
                </span>
                <span className="material-symbols-outlined text-[18px] text-on-surface-variant shrink-0">
                  {isCityDropdownOpen ? "expand_less" : "expand_more"}
                </span>
              </button>

              {isCityDropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Select Bangladesh city"
                  className="absolute left-0 right-0 top-full mt-1.5 z-30 bg-surface-container-lowest border border-outline-variant/70 rounded-xl shadow-xl overflow-hidden"
                >
                  <div className="p-2 border-b border-outline-variant/40">
                    <div className="relative">
                      <span className="material-symbols-outlined text-sm text-on-surface-variant absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none">
                        search
                      </span>
                      <input
                        type="text"
                        autoFocus
                        value={citySearch}
                        onChange={(e) => setCitySearch(e.target.value)}
                        placeholder="Search city..."
                        className="w-full h-9 pl-8 pr-3 rounded-lg bg-surface-container-low border border-outline-variant/50 text-xs text-on-surface focus:outline-none focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="max-h-52 overflow-y-auto py-1">
                    {filteredCities.map((cityOption) => {
                      const isSelected = form.city.trim() === cityOption;
                      return (
                        <button
                          key={cityOption}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => handleSelectCity(cityOption)}
                          className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                            isSelected
                              ? "bg-primary/10 text-primary font-semibold"
                              : "text-on-surface hover:bg-surface-container-low"
                          }`}
                        >
                          <span>{cityOption}</span>
                          {isSelected && (
                            <span className="material-symbols-outlined text-sm text-primary shrink-0">
                              check
                            </span>
                          )}
                        </button>
                      );
                    })}

                    {citySearch.trim().length >= 2 &&
                      !BD_CITIES.some(
                        (c) =>
                          c.toLowerCase() === citySearch.trim().toLowerCase(),
                      ) && (
                        <button
                          type="button"
                          onClick={() => handleSelectCity(citySearch.trim())}
                          className="w-full px-3.5 py-2.5 text-left text-xs text-primary font-semibold hover:bg-primary/[0.06] border-t border-outline-variant/40 flex items-center gap-1.5 cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-sm">
                            add
                          </span>
                          <span>Use &ldquo;{citySearch.trim()}&rdquo;</span>
                        </button>
                      )}

                    {filteredCities.length === 0 &&
                      citySearch.trim().length < 2 && (
                        <p className="px-3.5 py-3 text-xs text-on-surface-variant text-center">
                          Type at least 2 characters to add a city.
                        </p>
                      )}
                  </div>
                </div>
              )}

              {renderError("city")}
            </div>

            <div>
              <label
                htmlFor={FIELD_IDS.postalCode}
                className="block font-medium text-on-surface mb-1.5"
              >
                Postal Code <span className="text-error">*</span>
              </label>
              <input
                id={FIELD_IDS.postalCode}
                type="text"
                inputMode="numeric"
                maxLength={4}
                value={form.postalCode}
                aria-invalid={Boolean(errors.postalCode)}
                aria-describedby={
                  errors.postalCode
                    ? `${FIELD_IDS.postalCode}-error`
                    : undefined
                }
                onChange={(e) => updateField("postalCode", e.target.value)}
                onBlur={() => handleFieldBlur("postalCode")}
                placeholder="1209"
                className={getInputClass(
                  "postalCode",
                  "font-mono tabular-nums",
                )}
              />
              {renderError("postalCode")}
            </div>
          </div>

          <label className="flex items-center gap-2 pt-1 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, isDefault: e.target.checked }))
              }
              className="w-4 h-4 rounded accent-primary cursor-pointer"
            />
            <span className="font-medium text-on-surface">
              Set as default shipping address
            </span>
          </label>

          {submitError && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-error/[0.06] border border-error/40 text-xs font-medium text-error flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[16px] shrink-0">
                error
              </span>
              <span>{submitError}</span>
            </div>
          )}

          <div className="pt-3 border-t border-outline-variant/40 flex flex-wrap justify-end gap-2.5">
            <button
              type="button"
              onClick={closeForm}
              className="px-4 py-2 rounded-xl border border-outline-variant/70 hover:bg-surface-container-low font-medium text-on-surface cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-primary hover:bg-primary-container text-on-primary font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span className="material-symbols-outlined text-sm">save</span>
              <span>{editingId ? "Update Address" : "Save Address"}</span>
            </button>
          </div>
        </form>
      )}

      {/* Addresses Grid */}
      {addresses.length === 0 ? (
        <section className="bg-surface-container-lowest border border-outline-variant/60 rounded-2xl p-10 text-center space-y-3">
          <p className="text-sm font-bold text-on-surface">
            No shipping addresses saved
          </p>
          <p className="text-xs text-on-surface-variant">
            Add your home or workplace delivery address for faster checkout.
          </p>
          <button
            type="button"
            onClick={openAddForm}
            className="px-4 py-2 rounded-xl bg-primary text-on-primary font-semibold cursor-pointer"
          >
            Add First Address
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {addresses.map((addr) => (
            <article
              key={addr.id}
              className={`bg-surface-container-lowest border rounded-2xl p-5 flex flex-col justify-between gap-4 ${
                addr.isDefault
                  ? "border-primary/60"
                  : "border-outline-variant/60"
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-outline-variant/40">
                  <span className="font-bold text-sm text-on-surface">
                    {addr.label}
                  </span>
                  {addr.isDefault ? (
                    <span className="text-[11px] font-semibold text-primary inline-flex items-center gap-1">
                      <span className="material-symbols-outlined text-sm">
                        check_circle
                      </span>
                      <span>Default Shipping</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSetDefaultAddress(addr.id)}
                      className="text-[11px] font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
                    >
                      Set as Default
                    </button>
                  )}
                </div>

                <p className="font-semibold text-on-surface">
                  {addr.recipientName}
                </p>
                <p className="text-on-surface-variant leading-relaxed">
                  {addr.street}
                  {addr.area ? `, ${addr.area}` : ""}, {addr.city}
                  {addr.postalCode ? ` ${addr.postalCode}` : ""}
                </p>
                <p className="font-mono tabular-nums text-on-surface-variant">
                  {addr.phone}
                </p>
              </div>

              <div className="pt-3 border-t border-outline-variant/40 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => openEditForm(addr)}
                  className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-primary text-[11px] font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    edit
                  </span>
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteAddress(addr.id)}
                  className="px-3 py-1.5 rounded-lg border border-outline-variant/60 hover:border-error text-[11px] font-semibold text-error hover:bg-error/5 transition-colors inline-flex items-center gap-1 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-sm">
                    delete
                  </span>
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
export default BuyerAddresses;
