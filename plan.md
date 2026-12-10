# plan.md: HOW we will build it

## Files
- `logic.js`: Pure business rules only (no DOM or `localStorage`). Exports `createKhata(savedData)` via global scope (loaded with normal `<script>` tag).
- `ui.js`: Handles DOM events, form inputs, defaulting date inputs to today's date, displaying clear error/success messages, rendering the customer list, search filter, and transaction history, and loading/saving `localStorage` (`miniKhataData`).
- `index.html`: The single-page UI (forms for Add Customer, Add Udhaar, Receive Payment; customer search input; customer balances table/list; transaction history section; message area) and styling, loading `logic.js` and `ui.js` with normal `<script>` tags.
- `tests.js`, `tests.html`, `test-tool.js`: Existing test runner and T1–T8 (untouched). Additional tests (T9+) can be appended to `tests.js` after approval.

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

## Functions
In `logic.js` (`createKhata(savedData)` returns an object with):
- `addCustomer({ name, phone, limit })` — enforces **R1, R6**: trims `name`, normalizes `phone` (strips spaces/dashes), validates phone format & uniqueness, validates `limit` is a positive whole number.
- `addUdhaar(phone, amount, date)` — enforces **R2, R3, R4, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid, not future), checks `balance + amount <= limit`.
- `addPayment(phone, amount, date)` — enforces **R2, R3, R5, R6**: normalizes `phone`, checks customer exists, validates `amount` (positive whole number) and `date` (required, valid, not future), checks `amount <= balance`.
- `getBalance(phone)` — enforces **R3**: normalizes `phone` and returns `totalUdhaar - totalPayments` as a number.
- `getData()` — enforces **R7**: returns the serializable data object for `ui.js` to save to `localStorage`.

## How we will test
- Open `tests.html` in a browser to verify T1–T8 pass without modifying them, plus any new tests (T9+) for phone normalization, date validation, decimal/non-numeric rejection, and `createKhata(getData())` round-trip persistence.
- Manually test `index.html` in a browser: add customers, add udhaar, receive payments, verify error messages on invalid/refused actions, search customers, inspect transaction history with dates, and refresh the page to confirm `miniKhataData` persistence.
