# plan.md: HOW we will build it

## Files
- `logic.js`: Pure business rules only (no DOM or `localStorage`).
  Exports `createKhata(savedData)` via global scope.
  Enforces R1–R6, including phone normalization
  (removing spaces/dashes, converting `+92` to `0`,
  and accepting normalized digit-only numbers starting with `03`)
  and Pakistan local date (UTC+5) validation.

- `ui.js`: Handles DOM events, customer dropdown selection for recording udhaar/payments, defaulting date inputs to Pakistan local today's date (UTC+5), displaying clear error/success messages, rendering the customer list via `khata.getData().customers` using `textContent` (never `innerHTML` for user-entered data), case-insensitive search by name and phone, selected customer's individual transaction history (newest first), and `try/catch`-protected `localStorage` (`miniKhataData`) load/save.
- `index.html`: The single-page UI (forms for Add Customer, Add Udhaar & Receive Payment using a customer dropdown, customer search input, customer balances list, selected customer's transaction history panel, and message area) and plain CSS styling, loading `logic.js` and `ui.js` with normal `<script>` tags.
- `tests.js`, `tests.html`, `test-tool.js`: Existing test runner and T1–T8 (untouched). Additional tests (T9+) can be appended to `tests.js` after approval.

## Data
Saved in `localStorage` under key `miniKhataData` as JSON returned by `getData()`:
```json
{
  "customers": [
    {
      "name": "Ahmed",
      "phone": "03180252281",
      "limit": 5000,
      "frozen": false,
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
- `addCustomer({ name, phone, limit })` — enforces R1, R6:
  trims the name, normalizes the phone, validates that the
  normalized number contains only digits and starts with `03`,
  checks uniqueness using the normalized number,
  and validates that limit is a positive whole number.
- `addUdhaar(phone, amount, date)` — enforces **R2, R3, R4, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid calendar date, not future in Pakistan UTC+5), checks `balance + amount <= limit`.
- `addPayment(phone, amount, date)` — enforces **R2, R3, R5, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid calendar date, not future in Pakistan UTC+5), checks `amount <= balance`.
- `getBalance(phone)` — enforces **R3**: normalizes `phone` and returns `totalUdhaar - totalPayments` as a number.
- `getData()` — enforces **R7**: returns `{ customers: [...] }` for `ui.js` to render (`khata.getData().customers`) and save to `localStorage`.
- `setFrozen(phone, frozen)` — enforces **R8, R6**: normalizes `phone`, checks customer exists, validates `frozen` is a boolean, sets `customer.frozen`, and returns `{ ok: true }` or `{ ok: false, error }`. `addUdhaar` refuses new udhaar when `customer.frozen` is `true`.

## How we will test
- Open `tests.html` in a browser to run `tests.js`: keep T1–T8 untouched and report honestly if they fail due to their legacy `"0300-1"` / `"0300-2"` phone inputs conflicting with **R1**. Add custom tests (**T9+**) at the bottom of `tests.js` using normalized phone numbers starting with `03`,
including both short legacy test numbers and full Pakistani mobile numbers.covering **R1–R7**: `+92`/space/dash phone normalization and duplicate rejection (R1), positive whole-number & Pakistan local date validation (R2), separate customer balances (R3), exact-limit vs over-limit udhaar (R4), exact-balance vs over-balance payment (R5), unchanged state on refusal (R6), and `createKhata(getData())` round-trip persistence (R7).
- Manually test `index.html` in a browser (checking **R1–R7**): add customers, select customer from dropdown to add udhaar/receive payments, verify clear error messages and unchanged balances on invalid/refused actions (R6), search by name and phone (case-insensitive), select a customer to view individual transaction history (newest first), verify `textContent` safety, and refresh the page to confirm `miniKhataData` persistence (R7).
