# spec.md: WHAT we are building

## Goal
Replace a Karachi shopkeeper's error-prone paper khata with a simple web page that tracks each customer's udhaar (credit), payments, and remaining balance accurately.

## Features
- Add a customer with name, phone number, and udhaar limit
- Add udhaar (credit) for a selected customer with a date
- Receive a payment from a selected customer with a date
- Display every customer with their current balance and udhaar limit
- Search/filter customers by name or phone number (case-insensitive)
- Display the selected customer's individual transaction history (newest transactions first)
- Persist all data automatically across page refreshes

## Rules

- R1: A customer needs a trimmed, non-empty name, a phone number, and an udhaar limit (positive whole rupees > 0). Phone numbers may be entered in local format (`03180252281`) or international format (`+92 3180252281`). The `+92` prefix must be converted to `0`, and spaces and dashes must be removed before validation and uniqueness checks. All accepted formats must normalize to the same canonical 11-digit local format (`03XXXXXXXXX`). Phone number validation must be implemented in both `logic.js` and the UI. Two customers cannot have the same normalized phone number.
- R2: Udhaar and payment amounts must be positive whole rupees (> 0); decimals, zero, negative values, empty inputs, and non-numeric values are refused. Transaction dates are required and must be valid calendar dates that are not in the future relative to Pakistan's local calendar date (UTC+5).
- R3: `Balance = all udhaar minus all payments`. Each customer has a separate balance.
- R4: New udhaar cannot take a customer's balance above their udhaar limit. Reaching the exact limit is allowed.
- R5: A payment cannot be greater than the customer's current balance.
- R6: If any action is refused, nothing changes and a clear error message is returned/shown.
- R7: Data is saved automatically to `localStorage` under key `miniKhataData` after every successful action, so data remains after refreshing the page.

> [!WARNING]
> **Pre-implementation check (T1–T8 conflict):** Existing tests T1–T8 in `tests.js` (which must not be modified) use `"0300-1"` and `"0300-2"`. Enforcing `03XXXXXXXXX` (11 digits) in `logic.js` will conflict with T1–T8 and cause them to fail, so implementation must stop and ask for direction before proceeding if this conflict remains.

## Edge cases
- Leading/trailing whitespace in customer names is trimmed; empty/whitespace-only names are refused.
- Phone numbers with spaces or dashes (e.g., `0300-1234567` vs `0300 1234567`) normalize to `03001234567` and are treated as duplicates.
- Decimals (e.g., `100.5`), `0`, negative numbers, `NaN`, empty strings, or non-numeric strings for `limit` or `amount` are refused without changing data.
- Missing, malformed, invalid calendar dates (e.g., `2026-02-30`), or future dates (checked against Pakistan local date UTC+5, never UTC `toISOString()`) are refused without changing data.
- `addUdhaar`, `addPayment`, or `getBalance` with an unknown phone number: `addUdhaar`/`addPayment` return `{ ok: false, error: "..." }`; `getBalance` returns `0`.
- Udhaar bringing balance to exactly `limit` is accepted; `1` rupee over `limit` is refused.
- Payment equal to `balance` is accepted; `1` rupee over `balance` is refused.
- Customer search matches against both name and normalized/raw phone number, case-insensitively.
- Corrupted or invalid JSON in `localStorage` (`miniKhataData`) or `localStorage` errors are caught safely via `try/catch` and fall back to an empty khata without crashing.

## Not included
- Login / authentication
- Online payments
- SMS notifications
- Editing or deleting customers or transactions (excluded from initial version)

## Change log
- Version 1: Initial specification from `client-brief.md` and finalized requirements.
