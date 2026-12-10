// The 8 given tests. Do not change them. Add your own at the bottom.
function shop() { const k = createKhata(); accepted(k.addCustomer({ name: "Ahmed", phone: "0300-1", limit: 5000 }), "Add customer"); return k; }

test("T1 (R3) Udhaar of 1,500 makes the balance 1,500", () => {
  const k = shop(); accepted(k.addUdhaar("0300-1", 1500, "2026-12-01")); equal(k.getBalance("0300-1"), 1500, "Balance");
});
test("T2 (R3) Payment of 500 makes the balance 1,000", () => {
  const k = shop(); k.addUdhaar("0300-1", 1500, "2026-12-01"); accepted(k.addPayment("0300-1", 500, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T3 (R1) The same phone number twice is refused", () => {
  const k = shop(); refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Second customer");
});
test("T4 (R2) Amounts of 0 and -100 are refused", () => {
  const k = shop(); refused(k.addUdhaar("0300-1", 0, "2026-12-01"), "Amount 0"); refused(k.addUdhaar("0300-1", -100, "2026-12-01"), "Amount -100"); equal(k.getBalance("0300-1"), 0, "Balance");
});
test("T5 (R4) Udhaar exactly up to the limit is accepted", () => {
  const k = shop(); k.addUdhaar("0300-1", 4000, "2026-12-01"); accepted(k.addUdhaar("0300-1", 1000, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T6 (R4, R6) Rs 1 above the limit is refused and the balance stays the same", () => {
  const k = shop(); k.addUdhaar("0300-1", 5000, "2026-12-01"); refused(k.addUdhaar("0300-1", 1, "2026-12-02")); equal(k.getBalance("0300-1"), 5000, "Balance");
});
test("T7 (R5) A payment bigger than the balance is refused", () => {
  const k = shop(); k.addUdhaar("0300-1", 1000, "2026-12-01"); refused(k.addPayment("0300-1", 1001, "2026-12-02")); equal(k.getBalance("0300-1"), 1000, "Balance");
});
test("T8 (R3) Two customers have separate balances", () => {
  const k = shop(); accepted(k.addCustomer({ name: "Sara", phone: "0300-2", limit: 3000 })); k.addUdhaar("0300-1", 700, "2026-12-01"); k.addUdhaar("0300-2", 200, "2026-12-01");
  equal(k.getBalance("0300-1"), 700, "Ahmed"); equal(k.getBalance("0300-2"), 200, "Sara");
});

// MY TESTS (write these after the client change)
test("T9 (R1) Phone normalization (+92, dashes, spaces) and duplicate/invalid rejection", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "  Ahmed  ", phone: "+92 3180252281", limit: 5000 }), "Add +92 phone");
  equal(k.getData().customers[0].name, "Ahmed", "Trimmed name");
  equal(k.getData().customers[0].phone, "03180252281", "Normalized phone");
  refused(k.addCustomer({ name: "Ali", phone: "0318-0252281", limit: 3000 }), "Duplicate with dash");
  refused(k.addCustomer({ name: "Ali", phone: "0318 0252281", limit: 3000 }), "Duplicate with space");
  refused(k.addCustomer({ name: "Ali", phone: "03180252281", limit: 3000 }), "Duplicate normalized");
  refused(k.addCustomer({ name: "   ", phone: "03001234567", limit: 3000 }), "Blank name");
  refused(k.addCustomer({ name: "Sara", phone: "0300-1", limit: 3000 }), "Short phone");
});

test("T10 (R2, R6) Decimal, zero, negative, empty, and non-numeric limits/amounts are refused", () => {
  const k = createKhata();
  refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 100.5 }), "Decimal limit");
  refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 0 }), "Zero limit");
  refused(k.addCustomer({ name: "Sara", phone: "03001234567", limit: "abc" }), "Non-numeric limit");
  accepted(k.addCustomer({ name: "Sara", phone: "03001234567", limit: 3000 }), "Valid customer");
  refused(k.addUdhaar("03001234567", 100.5, "2026-12-01"), "Decimal udhaar");
  refused(k.addUdhaar("03001234567", 0, "2026-12-01"), "Zero udhaar");
  refused(k.addUdhaar("03001234567", -50, "2026-12-01"), "Negative udhaar");
  refused(k.addUdhaar("03001234567", "", "2026-12-01"), "Empty udhaar");
  refused(k.addUdhaar("03001234567", "abc", "2026-12-01"), "Non-numeric udhaar");
  equal(k.getBalance("03001234567"), 0, "Balance unchanged");
});

test("T11 (R2, R6) Invalid calendar dates and future dates are refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "03180252281", limit: 5000 }), "Add customer");
  refused(k.addUdhaar("03180252281", 500, ""), "Empty date");
  refused(k.addUdhaar("03180252281", 500, "2026-02-30"), "Invalid calendar date");
  refused(k.addUdhaar("03180252281", 500, "2099-01-01"), "Future date");
  equal(k.getBalance("03180252281"), 0, "Balance unchanged after invalid dates");
  accepted(k.addUdhaar("03180252281", 500, "2026-12-01"), "Valid non-future date");
  equal(k.getBalance("03180252281"), 500, "Balance updated");
});

test("T12 (R3) Separate customer balances and unknown phone behavior", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "03180252281", limit: 5000 }), "Add Ahmed");
  accepted(k.addCustomer({ name: "Sara", phone: "0300-1234567", limit: 3000 }), "Add Sara");
  accepted(k.addUdhaar("+92 3180252281", 700, "2026-12-01"), "Ahmed udhaar");
  accepted(k.addUdhaar("0300 1234567", 200, "2026-12-01"), "Sara udhaar");
  equal(k.getBalance("03180252281"), 700, "Ahmed balance");
  equal(k.getBalance("03001234567"), 200, "Sara balance");
  equal(k.getBalance("03119999999"), 0, "Unknown customer balance");
  refused(k.addUdhaar("03119999999", 100, "2026-12-01"), "Unknown udhaar");
  refused(k.addPayment("03119999999", 100, "2026-12-01"), "Unknown payment");
});

test("T13 (R4, R6) Exact udhaar limit accepted; 1 rupee over limit refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "03180252281", limit: 5000 }), "Add Ahmed");
  accepted(k.addUdhaar("03180252281", 4000, "2026-12-01"), "First udhaar");
  accepted(k.addUdhaar("03180252281", 1000, "2026-12-02"), "Exact limit udhaar");
  equal(k.getBalance("03180252281"), 5000, "Balance at limit");
  refused(k.addUdhaar("03180252281", 1, "2026-12-02"), "1 rupee over limit");
  equal(k.getBalance("03180252281"), 5000, "Balance unchanged after refusal");
});

test("T14 (R5, R6) Exact balance payment accepted; 1 rupee over balance refused", () => {
  const k = createKhata();
  accepted(k.addCustomer({ name: "Ahmed", phone: "03180252281", limit: 5000 }), "Add Ahmed");
  accepted(k.addUdhaar("03180252281", 1500, "2026-12-01"), "Udhaar 1500");
  accepted(k.addPayment("0318-0252281", 500, "2026-12-02"), "Payment 500");
  equal(k.getBalance("03180252281"), 1000, "Balance 1000");
  refused(k.addPayment("03180252281", 1001, "2026-12-03"), "Over-balance payment");
  equal(k.getBalance("03180252281"), 1000, "Balance unchanged after refusal");
  accepted(k.addPayment("+92 3180252281", 1000, "2026-12-04"), "Exact balance payment");
  equal(k.getBalance("03180252281"), 0, "Balance cleared to 0");
});

test("T15 (R7) createKhata(getData()) restores customers, transactions, and balances", () => {
  const k1 = createKhata();
  accepted(k1.addCustomer({ name: "Ahmed", phone: "03180252281", limit: 5000 }), "Add Ahmed");
  accepted(k1.addUdhaar("03180252281", 1500, "2026-12-01"), "Udhaar 1500");
  accepted(k1.addPayment("03180252281", 500, "2026-12-02"), "Payment 500");
  const snapshot = JSON.parse(JSON.stringify(k1.getData()));
  const k2 = createKhata(snapshot);
  equal(k2.getBalance("03180252281"), 1000, "Restored balance");
  equal(k2.getData().customers.length, 1, "Restored customer count");
  equal(k2.getData().customers[0].transactions.length, 2, "Restored transaction count");
});
