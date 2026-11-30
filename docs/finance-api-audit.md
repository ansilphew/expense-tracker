# Finance and page data checks

Checked locally on 2026-11-30 against isolated MongoDB data; production records were not modified.

## Behavior

- Dashboard income and expense reminders are separate. Salary never appears in rent/EMI payments.
- Salary setup asks for amount and first salary date. The schedule repeats monthly, clamping to the last day in shorter months.
- On or after its due date, an unpaid salary displays a confirmation in Income. Saving records gross salary, deduction and actual received amount. Deductions reduce income; they are not counted again as spending. A full deduction is supported.
- Confirmation is idempotent per schedule/month. Reversing a salary allows confirmation again. Editing a schedule preserves existing payments.
- Available balance uses all recorded income minus all recorded expenses. The selected month controls income, spending, category totals and reminders. Paid in month includes both scheduled and everyday expenses.
- Date inputs use a custom calendar. Month selectors open a month/year picker. Notes are optional and initially collapsed.
- Salary, bill, EMI, other income and saved-entry editors show only their applicable fields. Scheduled expense history provides reversal rather than an unsupported edit form.

## API coverage

All 18 unit and database integration tests passed without skips. The real-API browser flow passed with no runtime errors.

Integration tests cover registration/login/logout, health, categories, finance summaries, credit create/update/delete, schedule create/update/cancel/confirm, expense create/list/update/delete and monthly summaries. Assertions cover concurrent confirmations, invalid deductions, full deductions, monthly resets, invalid month queries, account isolation, ledger reconciliation and reversals.

Run unit/API validation tests with `npm test` in `backend`. Run database tests with `TEST_MONGO_URI=mongodb://127.0.0.1:27017 npm run test:integration`. Each test uses its own `luma_*_test_*` database and drops only that database afterward.

Browser checks use the real API with a temporary database: salary setup/confirmation with deduction, rent payment, expense creation, calendar selection, analytics, month switching, history, reminder settings, cache clearing and sign-out. Native notification delivery and device keyboard behavior still require a physical-device check.

## History, Calendar and Profile update

- History and Calendar share `/api/finance/transactions`, with income/expense filters, date filtering and 50-row pagination. Daily totals and date markers aggregate all monthly records, independently of the displayed page. Only recorded payments and receipts appear; unpaid schedules are not transactions.
- Calendar opens on today. Selecting a date changes its small spent/received totals and transaction list. Its add button preselects that day in the expense form.
- Profile uses `/api/auth/profile` for its saved name and email. Only the name is editable. `/api/auth/password` verifies the current password, updates the password hash/salt and revokes other sessions while preserving the current session.
- All 19 unit/integration tests passed in isolated MongoDB, including multi-page totals, empty dates, invalid filters, account isolation, profile updates and password/session lifecycle.
- Real-API browser checks passed at 390px and 320px: History filters, income details, Calendar date/month navigation, daily totals, adding an expense on the selected day, profile edit, incorrect/current password handling, logout and login with the new password. No runtime errors were reported.
- The backend must be deployed together with the mobile changes to make the new endpoints available to the hosted app.
