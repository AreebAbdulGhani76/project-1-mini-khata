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
 * Checks whether a normalized phone number contains only digits and starts with "03".
 * @param {string} normalizedPhone
 * @returns {boolean}
 */
function isValidPakistaniPhone(normalizedPhone) {
  return /^03\d+$/.test(normalizedPhone);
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
 * Returns today's calendar date in Pakistan (UTC+5) as YYYY-MM-DD.
 * @returns {string}
 */
function getPakistanToday() {
  const pkNow = new Date(Date.now() + 5 * 60 * 60 * 1000);
  const year = pkNow.getUTCFullYear();
  const month = String(pkNow.getUTCMonth() + 1).padStart(2, "0");
  const day = String(pkNow.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Validates that a date string is YYYY-MM-DD, a real calendar date,
 * and not in the future relative to Pakistan local date (UTC+5).
 * @param {string} dateStr
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
function validateTransactionDate(dateStr) {
  if (typeof dateStr !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    return { ok: false, error: "Date is required in YYYY-MM-DD format." };
  }

  const [yearStr, monthStr, dayStr] = dateStr.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  const day = Number(dayStr);

  const checkDate = new Date(Date.UTC(year, month - 1, day));
  if (
    checkDate.getUTCFullYear() !== year ||
    checkDate.getUTCMonth() !== month - 1 ||
    checkDate.getUTCDate() !== day
  ) {
    return { ok: false, error: "Date is not a valid calendar date." };
  }

  if (dateStr > getPakistanToday()) {
    return { ok: false, error: "Date cannot be in the future." };
  }

  return { ok: true };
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
          frozen: Boolean(c.frozen),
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
        error: "Phone number must contain only digits and start with 03.",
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
      frozen: false,
      transactions: [],
    });

    return { ok: true };
  }

  function findCustomer(phone) {
    const normalizedPhone = normalizePhone(phone);
    if (!normalizedPhone) {
      return null;
    }
    return customers.find((c) => c.phone === normalizedPhone) || null;
  }

  function calculateBalance(customer) {
    let balance = 0;
    for (const t of customer.transactions) {
      if (t.type === "udhaar") {
        balance += t.amount;
      } else if (t.type === "payment") {
        balance -= t.amount;
      }
    }
    return balance;
  }

  function getBalance(phone) {
    const customer = findCustomer(phone);
    if (!customer) {
      return 0;
    }
    return calculateBalance(customer);
  }

  function validateTransactionInput(phone, amount, date, label) {
    const customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "Customer not found." };
    }

    const parsedAmount = parsePositiveWholeNumber(amount);
    if (parsedAmount === null) {
      return {
        ok: false,
        error: `${label} amount must be a positive whole number.`,
      };
    }

    const dateCheck = validateTransactionDate(date);
    if (!dateCheck.ok) {
      return dateCheck;
    }

    return { ok: true, customer, parsedAmount };
  }

  function addUdhaar(phone, amount, date) {
    const validated = validateTransactionInput(phone, amount, date, "Udhaar");
    if (!validated.ok) {
      return validated;
    }

    const { customer, parsedAmount } = validated;
    if (customer.frozen) {
      return {
        ok: false,
        error: "Customer udhaar is frozen.",
      };
    }

    const currentBalance = calculateBalance(customer);
    if (currentBalance + parsedAmount > customer.limit) {
      return {
        ok: false,
        error: "Udhaar exceeds customer's udhaar limit.",
      };
    }

    customer.transactions.push({
      type: "udhaar",
      amount: parsedAmount,
      date,
    });

    return { ok: true };
  }

  function addPayment(phone, amount, date) {
    const validated = validateTransactionInput(phone, amount, date, "Payment");
    if (!validated.ok) {
      return validated;
    }

    const { customer, parsedAmount } = validated;
    const currentBalance = calculateBalance(customer);
    if (parsedAmount > currentBalance) {
      return {
        ok: false,
        error: "Payment cannot be greater than current balance.",
      };
    }

    customer.transactions.push({
      type: "payment",
      amount: parsedAmount,
      date,
    });

    return { ok: true };
  }

  function setFrozen(phone, frozen) {
    const customer = findCustomer(phone);
    if (!customer) {
      return { ok: false, error: "Customer not found." };
    }
    if (typeof frozen !== "boolean") {
      return { ok: false, error: "Frozen status must be true or false." };
    }
    customer.frozen = frozen;
    return { ok: true };
  }

  function getData() {
    return {
      customers: customers.map((c) => ({
        name: c.name,
        phone: c.phone,
        limit: c.limit,
        frozen: Boolean(c.frozen),
        transactions: c.transactions.map((t) => ({ ...t })),
      })),
    };
  }

  return {
    addCustomer,
    addUdhaar,
    addPayment,
    getBalance,
    setFrozen,
    getData,
  };
}
