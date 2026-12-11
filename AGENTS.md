# AGENTS.md: rules for AI in this project

## How we work
- Read spec.md, plan.md and tasks.md before any work.
- Do not write app code until these three files are filled in.
- Do one task at a time. Stop after each task so I can check it.
- If a rule is missing or unclear, ask me. Do not guess.
- When a rule changes, update spec.md, plan.md and tasks.md before the code.

## Tech rules
- Use only HTML, CSS and JavaScript. Do not install anything. No build step.
- index.html: the page. Create ui.js for the buttons and for saving data with localStorage.
- logic.js: the rules only. It must not touch the page or localStorage.
- Load the files with normal script tags, not type="module".
- Do not change test-tool.js, tests.html or the given tests T1 to T8 in tests.js.

## Function names in logic.js (the tests use these names)
- `createKhata(savedData)` returns an object with the functions below. `savedData` is optional.
- `addCustomer({ name, phone, limit })`
- `addUdhaar(phone, amount, date)` (date looks like "2026-12-09")
- `addPayment(phone, amount, date)`
- `getBalance(phone)` returns a number
- `setFrozen(phone, frozen)`
- `getData()` returns the data to save
- The three "add" functions return `{ ok: true }` or `{ ok: false, error: "clear message" }`

## My rules (add 3 to 5 of your own)
# AGENTS.md — AI Agent Working Rules

## 1. Follow Specifications
- Always read `spec.md`, `plan.md`, and `tasks.md` before starting work.
- Follow the approved specifications strictly.
- Never make assumptions or introduce requirements without asking.

## 2. Small and Controlled Changes
- Implement only one task at a time.
- Do not modify unrelated files or existing functionality.
- Avoid unnecessary code changes.

## 3. Ask Before Making Decisions
- Never add a new library, dependency, or framework without permission.
- Ask for clarification whenever requirements are unclear.
- Do not make important architectural decisions without approval.

## 4. Code Quality
- Write clean, readable, and maintainable code.
- Follow the existing project structure and coding conventions.
- Avoid unnecessary complexity and duplicate code.

## 5. Testing
- Run relevant tests after completing each task.
- Never modify `test-tool.js`, `tests.html`, or existing tests T1–T8.
- Report test results honestly. Never claim tests passed without running them.

## 6. File Protection
- Do not delete, rename, or overwrite existing files without permission.
- Do not modify files outside the scope of the current task.

## 7. Review and Approval
- Explain the changes made after completing each task.
- List the files created or modified.
- Wait for my review and approval before proceeding to the next task.
- Do not start implementation until the documentation has been reviewed and approved.



