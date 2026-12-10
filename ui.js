(function () {
  const STORAGE_KEY = "miniKhataData";

  function getPakistanTodayDate() {
    const pkNow = new Date(Date.now() + 5 * 60 * 60 * 1000);
    const year = pkNow.getUTCFullYear();
    const month = String(pkNow.getUTCMonth() + 1).padStart(2, "0");
    const day = String(pkNow.getUTCDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function normalizeUiPhone(phone) {
    if (typeof phone !== "string") {
      return "";
    }
    let normalized = phone.replace(/[\s-]+/g, "");
    if (normalized.startsWith("+92")) {
      normalized = "0" + normalized.slice(3);
    }
    return normalized;
  }

  function isValidPakistaniMobile(phone) {
    return /^03\d{9}$/.test(phone);
  }

  function loadSavedData() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return undefined;
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object" && Array.isArray(parsed.customers)) {
        return parsed;
      }
      return undefined;
    } catch (_err) {
      return undefined;
    }
  }

  function saveData(khataInstance) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(khataInstance.getData()));
      return true;
    } catch (_err) {
      return false;
    }
  }

  const khata = createKhata(loadSavedData());
  let selectedPhone = "";

  const statusEl = document.getElementById("status-message");
  const addCustomerForm = document.getElementById("add-customer-form");
  const customerNameInput = document.getElementById("customer-name");
  const customerPhoneInput = document.getElementById("customer-phone");
  const customerLimitInput = document.getElementById("customer-limit");

  const addUdhaarForm = document.getElementById("add-udhaar-form");
  const udhaarCustomerSelect = document.getElementById("udhaar-customer");
  const udhaarAmountInput = document.getElementById("udhaar-amount");
  const udhaarDateInput = document.getElementById("udhaar-date");

  const addPaymentForm = document.getElementById("add-payment-form");
  const paymentCustomerSelect = document.getElementById("payment-customer");
  const paymentAmountInput = document.getElementById("payment-amount");
  const paymentDateInput = document.getElementById("payment-date");

  const customerSearchInput = document.getElementById("customer-search");
  const customerListEl = document.getElementById("customer-list");
  const customerEmptyEl = document.getElementById("customer-empty");

  const historyCustomerNameEl = document.getElementById("history-customer-name");
  const transactionListEl = document.getElementById("transaction-list");

  function showMessage(message, isError) {
    statusEl.textContent = message;
    statusEl.classList.remove("is-error", "is-success");
    statusEl.classList.add(isError ? "is-error" : "is-success");
  }

  function setDefaultDates() {
    const today = getPakistanTodayDate();
    if (!udhaarDateInput.value) {
      udhaarDateInput.value = today;
    }
    if (!paymentDateInput.value) {
      paymentDateInput.value = today;
    }
  }

  function populateDropdown(selectEl, customers) {
    const previousValue = selectEl.value;
    selectEl.textContent = "";

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Select a customer";
    selectEl.appendChild(placeholder);

    for (const customer of customers) {
      const option = document.createElement("option");
      option.value = customer.phone;
      option.textContent = `${customer.name} (${customer.phone})`;
      selectEl.appendChild(option);
    }

    if (customers.some((c) => c.phone === previousValue)) {
      selectEl.value = previousValue;
    }
  }

  function renderCustomerList(customers) {
    const rawQuery = customerSearchInput.value.trim().toLowerCase();
    const normalizedQuery = normalizeUiPhone(customerSearchInput.value.trim()).toLowerCase();

    const filtered = customers.filter((c) => {
      if (!rawQuery) {
        return true;
      }
      const nameMatch = c.name.toLowerCase().includes(rawQuery);
      const phoneMatch =
        c.phone.toLowerCase().includes(rawQuery) ||
        (normalizedQuery && c.phone.toLowerCase().includes(normalizedQuery));
      return nameMatch || phoneMatch;
    });

    customerListEl.textContent = "";

    if (customers.length === 0) {
      customerEmptyEl.textContent = "No customers yet.";
      customerEmptyEl.style.display = "block";
      return;
    }

    if (filtered.length === 0) {
      customerEmptyEl.textContent = "No matching customers.";
      customerEmptyEl.style.display = "block";
      return;
    }

    customerEmptyEl.style.display = "none";

    for (const customer of filtered) {
      const li = document.createElement("li");
      li.className = "customer-item";
      if (customer.phone === selectedPhone) {
        li.classList.add("is-selected");
      }

      const meta = document.createElement("div");
      meta.className = "customer-meta";

      const nameSpan = document.createElement("span");
      nameSpan.className = "customer-name";
      nameSpan.textContent = customer.name;

      const phoneSpan = document.createElement("span");
      phoneSpan.className = "customer-phone";
      phoneSpan.textContent = customer.phone;

      meta.appendChild(nameSpan);
      meta.appendChild(phoneSpan);

      const amounts = document.createElement("div");
      amounts.className = "customer-amounts";

      const balanceDiv = document.createElement("div");
      balanceDiv.className = "customer-balance";
      balanceDiv.textContent = `Balance: Rs ${khata.getBalance(customer.phone)}`;

      const limitDiv = document.createElement("div");
      limitDiv.className = "customer-limit";
      limitDiv.textContent = `Limit: Rs ${customer.limit}`;

      amounts.appendChild(balanceDiv);
      amounts.appendChild(limitDiv);

      li.appendChild(meta);
      li.appendChild(amounts);

      li.addEventListener("click", () => {
        selectedPhone = customer.phone;
        renderAll();
      });

      customerListEl.appendChild(li);
    }
  }

  function renderTransactionHistory(customers) {
    transactionListEl.textContent = "";

    const selected = customers.find((c) => c.phone === selectedPhone);
    if (!selected) {
      historyCustomerNameEl.textContent = "Select a customer to view transactions.";
      return;
    }

    historyCustomerNameEl.textContent = `${selected.name} (${selected.phone}) — Balance: Rs ${khata.getBalance(selected.phone)}`;

    if (selected.transactions.length === 0) {
      const emptyLi = document.createElement("li");
      emptyLi.className = "empty-state";
      emptyLi.textContent = "No transactions yet for this customer.";
      transactionListEl.appendChild(emptyLi);
      return;
    }

    const newestFirst = [...selected.transactions].reverse();
    for (const tx of newestFirst) {
      const li = document.createElement("li");
      li.className = "transaction-item";

      const left = document.createElement("div");
      const typeSpan = document.createElement("span");
      typeSpan.className = `transaction-type ${tx.type === "udhaar" ? "is-udhaar" : "is-payment"}`;
      typeSpan.textContent = tx.type === "udhaar" ? "Udhaar" : "Payment";

      const dateSpan = document.createElement("span");
      dateSpan.className = "transaction-date";
      dateSpan.textContent = tx.date;

      left.appendChild(typeSpan);
      left.appendChild(dateSpan);

      const amountSpan = document.createElement("span");
      amountSpan.className = "transaction-amount";
      amountSpan.textContent = `Rs ${tx.amount}`;

      li.appendChild(left);
      li.appendChild(amountSpan);

      transactionListEl.appendChild(li);
    }
  }

  function renderAll() {
    const customers = khata.getData().customers;
    if (selectedPhone && !customers.some((c) => c.phone === selectedPhone)) {
      selectedPhone = "";
    }
    populateDropdown(udhaarCustomerSelect, customers);
    populateDropdown(paymentCustomerSelect, customers);
    renderCustomerList(customers);
    renderTransactionHistory(customers);
  }

  addCustomerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const name = customerNameInput.value.trim();
    const normalizedPhone = normalizeUiPhone(customerPhoneInput.value);
    const limit = customerLimitInput.value.trim();

    if (!name) {
      showMessage("Customer name is required.", true);
      return;
    }
    if (!isValidPakistaniMobile(normalizedPhone)) {
      showMessage("Phone number must be a valid Pakistani mobile number (03XXXXXXXXX).", true);
      return;
    }

    const result = khata.addCustomer({
      name,
      phone: normalizedPhone,
      limit,
    });

    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveData(khata);
    selectedPhone = normalizedPhone;
    addCustomerForm.reset();
    renderAll();
    udhaarCustomerSelect.value = normalizedPhone;
    paymentCustomerSelect.value = normalizedPhone;
    showMessage(`Customer "${name}" (${normalizedPhone}) added.`, false);
  });

  addUdhaarForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const phone = normalizeUiPhone(udhaarCustomerSelect.value);
    const amount = udhaarAmountInput.value.trim();
    const date = udhaarDateInput.value;

    if (!phone) {
      showMessage("Please select a customer for udhaar.", true);
      return;
    }

    const result = khata.addUdhaar(phone, amount, date);
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveData(khata);
    selectedPhone = phone;
    udhaarAmountInput.value = "";
    udhaarDateInput.value = getPakistanTodayDate();
    renderAll();
    showMessage(`Udhaar of Rs ${amount} recorded.`, false);
  });

  addPaymentForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const phone = normalizeUiPhone(paymentCustomerSelect.value);
    const amount = paymentAmountInput.value.trim();
    const date = paymentDateInput.value;

    if (!phone) {
      showMessage("Please select a customer for payment.", true);
      return;
    }

    const result = khata.addPayment(phone, amount, date);
    if (!result.ok) {
      showMessage(result.error, true);
      return;
    }

    saveData(khata);
    selectedPhone = phone;
    paymentAmountInput.value = "";
    paymentDateInput.value = getPakistanTodayDate();
    renderAll();
    showMessage(`Payment of Rs ${amount} recorded.`, false);
  });

  customerSearchInput.addEventListener("input", () => {
    renderCustomerList(khata.getData().customers);
  });

  setDefaultDates();
  renderAll();
})();
