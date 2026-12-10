# plan.md: HOW we will build it

## Files
- `logic.js`: Pure business rules only (no DOM or `localStorage`). Exports `createKhata(savedData)` via global scope (loaded with normal `<script>` tag). Enforces `03XXXXXXXXX` phone format, Pakistan local date (UTC+5) validation, and all R1–R6 rules.
- `ui.js`: Handles DOM events, customer dropdown selection for recording udhaar/payments, defaulting date inputs to Pakistan local today's date (UTC+5), displaying clear error/success messages, rendering the customer list via `khata.getData().customers` using `textContent` (never `innerHTML` for user-entered data), case-insensitive search by name & phone, selected customer's individual transaction history (newest first), and `try/catch`-protected `localStorage` (`miniKhataData`) load/save.
- `index.html`: The single-page UI (forms for Add Customer with `03XXXXXXXXX` validation, Add Udhaar & Receive Payment using a customer dropdown, customer search input, customer balances list, selected customer's transaction history panel, and message area) and styling, loading `logic.js` and `ui.js` with normal `<script>` tags.
- `tests.js`, `tests.html`, `test-tool.js`: Existing test runner and T1–T8 (untouched). Inspect T1–T8 before implementing `logic.js` and stop to ask if `03XXXXXXXXX` validation conflicts with T1–T8.

## Data
Saved in `localStorage` under key `miniKhataData` as JSON returned by `getData()`:
```json
{
  "customers": [
    {
      "name": "Ahmed",
      "phone": "03001234567",
      "limit": 5000,
      "transactions": [
        { "type": "udhaar", "amount": 1500, "date": "2026-12-01" },
        { "type": "payment", "amount": 500, "date": "2026-12-02" }
      ]
    }
  ]
}
```
- `createKhata(savedData)` initializes state from `savedData` if valid, or starts with `{ customers: [] }`.
- `getData()` returns a deep copy / plain object of the current state so callers cannot mutate internal state directly.
- `ui.js` wraps `JSON.parse` and `localStorage.getItem`/`setItem` in `try/catch`.

## Functions
In `logic.js` (`createKhata(savedData)` returns an object with):
- `addCustomer({ name, phone, limit })` — enforces **R1, R6**: trims `name`, normalizes `phone` (strips spaces/dashes), validates `03XXXXXXXXX` format & uniqueness, validates `limit` is a positive whole number.
- `addUdhaar(phone, amount, date)` — enforces **R2, R3, R4, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid calendar date, not future in Pakistan UTC+5), checks `balance + amount <= limit`.
- `addPayment(phone, amount, date)` — enforces **R2, R3, R5, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid calendar date, not future in Pakistan UTC+5), checks `amount <= balance`.
- `getBalance(phone)` — enforces **R3**: normalizes `phone` and returns `totalUdhaar - totalPayments` as a number.
- `getData()` — enforces **R7**: returns `{ customers: [...] }` for `ui.js` to render (`khata.getData().customers`) and save to `localStorage`.

## How we will test
- Inspect T1–T8 in `tests.js` before coding; if `03XXXXXXXXX` conflicts with T1–T8 (`"0300-1"`, `"0300-2"`), stop and ask the user before proceeding.
- Open `tests.html` in a browser to verify tests pass without modifying T1–T8, plus add custom tests (T9+) at the bottom of `tests.js` for `03XXXXXXXXX` normalization, Pakistan local date validation, decimal/non-numeric rejection, and `createKhata(getData())` round-trip persistence.
- Manually test `index.html` in a browser: add customers, select customer from dropdown to add udhaar/receive payments, verify error messages on invalid/refused actions, search by name and phone (case-insensitive), select a customer to view individual transaction history (newest first), verify `textContent` safety, and refresh the page to confirm `miniKhataData` persistence.
