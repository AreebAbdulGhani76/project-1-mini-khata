/**
 * Normalizes a Pakistani mobile phone number by removing spaces/dashes
 * and converting a leading "+92" prefix to "0".
 * @param {string} phone
 * @returns {string}
 */
function normalizePhone(phone) {
  if (typeof phone !== "string") {
    return "";
  }
  let normalized = phone.replace(/[\s-]+/g, "");
  if (normalized.startsWith("+92")) {
    normalized = "0" + normalized.slice(3);
  }
  return normalized;
}

/**
 * Checks whether a normalized phone number is a valid 11-digit Pakistani mobile (03XXXXXXXXX).
 * @param {string} normalizedPhone
 * @returns {boolean}
 */
function isValidPakistaniPhone(normalizedPhone) {
  return /^03\d{9}$/.test(normalizedPhone);
}

/**
 * Parses and validates a positive whole-rupee integer.
 * Rejects decimals, zero, negative values, empty inputs, and non-numeric values.
 * @param {number|string} value
 * @returns {number|null}
 */
function parsePositiveWholeNumber(value) {
  if (typeof value === "number") {
    return Number.isInteger(value) && value > 0 ? value : null;
  }
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!/^\d+$/.test(trimmed)) {
      return null;
    }
    const parsed = Number(trimmed);
    return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
  }
  return null;
}

/**
 * Creates a Mini Khata ledger instance with pure business rules.
 * @param {{ customers?: Array }} [savedData]
 */
function createKhata(savedData) {
  const customers = [];

  if (savedData && Array.isArray(savedData.customers)) {
    for (const c of savedData.customers) {
      if (c && typeof c === "object") {
        customers.push({
          name: typeof c.name === "string" ? c.name : "",
          phone: typeof c.phone === "string" ? normalizePhone(c.phone) : "",
          limit: typeof c.limit === "number" ? c.limit : 0,
          transactions: Array.isArray(c.transactions)
            ? c.transactions.map((t) => ({ ...t }))
            : [],
        });
      }
    }
  }

  function addCustomer(input) {
    if (!input || typeof input !== "object") {
      return { ok: false, error: "Customer details are required." };
    }

    const trimmedName = typeof input.name === "string" ? input.name.trim() : "";
    if (!trimmedName) {
      return { ok: false, error: "Customer name is required." };
    }

    const normalizedPhone = normalizePhone(input.phone);
    if (!isValidPakistaniPhone(normalizedPhone)) {
      return {
        ok: false,
        error: "Phone number must be a valid Pakistani mobile number (03XXXXXXXXX).",
      };
    }

    if (customers.some((c) => c.phone === normalizedPhone)) {
      return {
        ok: false,
        error: "A customer with this phone number already exists.",
      };
    }

    const parsedLimit = parsePositiveWholeNumber(input.limit);
    if (parsedLimit === null) {
      return {
        ok: false,
        error: "Udhaar limit must be a positive whole number.",
      };
    }

    customers.push({
      name: trimmedName,
      phone: normalizedPhone,
      limit: parsedLimit,
      transactions: [],
    });

    return { ok: true };
  }

  function getData() {
    return {
      customers: customers.map((c) => ({
        name: c.name,
        phone: c.phone,
        limit: c.limit,
        transactions: c.transactions.map((t) => ({ ...t })),
      })),
    };
  }

  return {
    addCustomer,
    getData,
  };
}
