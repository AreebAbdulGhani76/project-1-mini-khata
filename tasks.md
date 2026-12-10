# tasks.md: small steps in order

- [x] Task 1 (R1, R6): Implement `createKhata(savedData)`,
  `getData()`, and `addCustomer({ name, phone, limit })`
  in `logic.js` with name trimming, phone normalization
  (strip spaces/dashes and convert `+92` to `0`),
  validation of normalized digit-only phone numbers starting
  with `03` (no fixed length), duplicate checks on normalized
  numbers, and whole-number limit validation.

  Check: Short legacy numbers (`0300-1`, `0300-2`) and
  full phone formats (`+92 3180252281`, `03180252281`,
  `0318-0252281`, `0318 0252281`) are accepted and stored
  in normalized form. Duplicate numbers are refused.
- [x] Task 2 (R2, R3, R4, R6): Implement `getBalance(phone)` and `addUdhaar(phone, amount, date)` in `logic.js` with phone normalization, positive whole-number amount checks, required non-future Pakistan local date (UTC+5) validation, and limit enforcement (`balance + amount <= limit`). Check: Udhaar rules, separate per-customer balances, exact-limit acceptance, and unchanged balance on refusal (R6) pass.
- [x] Task 3 (R2, R3, R5, R6): Implement `addPayment(phone, amount, date)` in `logic.js` with phone normalization, amount/date validation (UTC+5), and balance check (`amount <= balance`). Check: Payment rules, exact-balance payment, and unchanged balance on refusal (R6) pass.
- [x] Task 4 (R1–R6): Build the page layout and styles in `index.html` with Add Customer form, Add Udhaar & Receive Payment forms using a customer dropdown, case-insensitive customer search box, customer list (with balance & limit), selected customer's transaction history panel, and error/status message area. Check: `index.html` renders cleanly and loads `logic.js` and `ui.js` with normal `<script>` tags.
- [x] Task 5 (R1–R7): Implement `ui.js` to connect forms/buttons to `createKhata`, enforce the same phone normalization and validation as `logic.js` (normalized digit-only numbers starting with `03`, with no fixed length), populate customer dropdown and lists, and handle the existing UI and storage requirements.
- [x] Task 6 (R1–R7): Verify T1–T8 and T9+ together after updating phone validation.

T9 must reject a phone number that does not start with `03`(e.g. `12345`) instead of rejecting `0300-1`, because short `03` numbers are now valid under R1.

Check: All T1–T15 tests pass without modifying T1–T8.
