// Normalize Bangladesh Phone
const normalizePhone = (value) => {
  let phone = String(value ?? "").replace(/\D/g, "");

  if (phone.startsWith("880")) {
    phone = phone.slice(3);
  }

  if (phone.length === 10) {
    phone = `0${phone}`;
  }

  return phone;
};

// Validate Bangladesh Phone
const isValidBDPhone = (phone) => /^01[3-9]\d{8}$/.test(phone);

export { normalizePhone, isValidBDPhone };
