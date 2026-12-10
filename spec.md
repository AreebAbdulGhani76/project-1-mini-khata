# spec.md: WHAT we are building

## Goal
Replace a Karachi shopkeeper's error-prone paper khata with a simple web page that tracks each customer's udhaar (credit), payments, and remaining balance accurately.

## Features
- Add a customer with name, phone number, and udhaar limit
- Add udhaar (credit) for a customer with a date
- Receive a payment from a customer with a date
- Display every customer with their current balance and udhaar limit
- Display transaction history (udhaar and payment records with dates)
- Search/filter customers
- Persist all data automatically across page refreshes

## Rules
- R1: A customer needs a trimmed, non-empty name, a phone number, and an udhaar limit (positive whole rupees > 0). Spaces and dashes are removed from phone numbers before validation and uniqueness checks. Phone numbers must follow the Pakistani 11-digit mobile format `03XXXXXXXXX` (*see conflict note below*). Two customers cannot have the same normalized phone number.
- R2: Udhaar and payment amounts must be positive whole rupees (> 0); decimals, zero, negative values, empty inputs, and non-numeric values are refused. Transaction dates are required and must be valid calendar dates that are not in the future.
- R3: `Balance = all udhaar minus all payments`. Each customer has a separate balance.
- R4: New udhaar cannot take a customer's balance above their udhaar limit. Reaching the exact limit is allowed.
- R5: A payment cannot be greater than the customer's current balance.
- R6: If any action is refused, nothing changes and a clear error message is returned/shown.
- R7: Data is saved automatically to `localStorage` under key `miniKhataData` after every successful action, so data remains after refreshing the page.

> [!WARNING]
> **Conflict to resolve before coding:** `AGENTS.md` states not to modify tests T1–T8 in `tests.js`, which use `"0300-1"` and `"0300-2"`. Strict `03XXXXXXXXX` (11-digit) validation in `logic.js` will cause T1–T8 to fail unless either `03XXXXXXXXX` is enforced in `ui.js` only, or `tests.js` / `logic.js` rules are adjusted.

## Edge cases
- Leading/trailing whitespace in customer names is trimmed; empty/whitespace-only names are refused.
- Phone numbers with spaces or dashes (e.g., `0300-1234567` vs `0300 1234567`) normalize to the same number and are treated as duplicates.
- Decimals (e.g., `100.5`), `0`, negative numbers, `NaN`, empty strings, or non-numeric strings for `limit` or `amount` are refused without changing data.
- Missing, malformed, invalid calendar dates (e.g., `2026-02-30`), or future dates are refused without changing data.
- `addUdhaar`, `addPayment`, or `getBalance` with an unknown phone number: `addUdhaar`/`addPayment` return `{ ok: false, error: "..." }`; `getBalance` returns `0` (or handles safely).
- Udhaar bringing balance to exactly `limit` is accepted; `1` rupee over `limit` is refused.
- Payment equal to `balance` is accepted; `1` rupee over `balance` is refused.
- Corrupted or invalid JSON in `localStorage` (`miniKhataData`) falls back safely to an empty khata without crashing.

## Not included
- Login / authentication
- Online payments
- SMS notifications

## Change log
- Version 1: Initial specification from `client-brief.md` and clarified requirements.
