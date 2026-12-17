# NairaFlow code walkthrough

Start with the **Send** button and follow one piece of data from the text field to the balance. You can understand the wallet before learning every part of React Native.

## 1. Find the screen

The app starts at `index.js`. Metro selects the entry file for the platform. On Android and iOS, `entry.native.js` starts Expo Router. The layout in `app/_layout.tsx` loads fonts and stored profiles before rendering the dashboard. `app/index.tsx` tracks the selected tab in a route parameter.

On the web, `entry.web.js` mounts the same screens using React state for tabs. This allows the single-file demo to work without a web server. `src/App.tsx` contains the shell and navigation. At wider screen sizes, the bottom bar becomes a sidebar and the dashboard uses two columns.

Look for `useState` in `src/flows.tsx`. A text field holds the temporary amount while you type. It should not affect the wallet until you confirm. This is the difference between form state and shared application state.

## 2. Trace a transfer

1. In `src/panels.tsx`, Actions calls `open('Send')`. Shell in App.tsx opens a FlowSheet.
2. In `src/flows.tsx`, choose a sample recipient. Enter 2000.50. The field stores a string so a partial input like 2000. can still be edited.
3. In `src/ledger.ts`, parseAmount splits the whole and decimal digits and returns **200050 kobo**. ₦1 equals 100 kobo. Integer arithmetic makes it easier to keep balances exact.
4. Review calls post with the draft payment. The function returns a new wallet or throws a validation error. This first result is discarded. No balance change is saved at review.
5. Confirm calls pay in `src/store.ts`. It reads the current wallet, checks the card state for purchases and calls post again. The operation ID is reused for that form so a repeated confirmation cannot apply it twice.
6. The balance changes from **28,165,000** to **27,964,950** kobo. A new history entry records its reference, time, amount and resulting balance. The dashboard reads the updated state and redraws automatically.
7. The store queues writes to AsyncStorage. On the next launch load restores the snapshot. This is local persistence, with no server-side reconciliation or cross-device sync.
8. The receipt screen looks up the transaction by ID. `src/receipt.ts` supplies the same wording to the browser exporter and native PDF exporter.

Try changing the sample balance in seed. Reset your demo wallet to see the change because saved data takes priority over seed data.

## 3. Understand the accounting

| Event | Wallet | Goal | Spending report |
|---|---|---|---|
| Add money | Increases | Unchanged | Income |
| Transfer, data, airtime or card purchase | Decreases | Unchanged | Expense |
| Save toward a goal | Decreases | Increases | Excluded |
| Withdraw from a goal | Increases | Decreases | Excluded |

The two internal movements preserve total funds. This is why the Activity filter for money out can include savings even though the spending chart excludes them. A frozen card blocks card purchases only. Transfers do not depend on the virtual card.

## 4. Read and modify the interface

- `src/ui.tsx` holds reusable components, colors, typography and the SVG wave pattern. Change purple here to try a new accent.
- `src/Welcome.tsx` is the entry screen. It offers a sample account or a local nickname.
- `src/panels.tsx` contains the wallet, chart, history, card and goal rows. The donut uses SVG circle segments sized by category totals.
- `src/flows.tsx` handles form validation, confirmation, completion and error states. Search for **Manage goal** to see how a single form handles deposits and withdrawals.
- `src/store.ts` uses Zustand to share data. A change triggers React to update the screens that read that state.
- `scripts/portable.mjs` embeds the web bundle and fonts. Change source files and rebuild instead of editing the generated HTML.

## 5. Learn by making changes

**Exercise A — New beneficiary.** Add a fictional name and matching bank to the arrays at the top of flows.tsx. Check that the correct bank appears at review. Refactor the two arrays into one array of objects so they cannot drift out of sync.

**Exercise B — Spending limit.** Add a local daily limit. Decide whether airtime should count. Write a test that rejects a payment one kobo above the limit. Implement the check in the ledger so the review and confirmation paths agree. Use a fixed clock in tests.

**Exercise C — Budget view.** Add an editable monthly budget to the profile. Use the spending function as a starting point, but calculate from the first day of the current month rather than subtracting 30 days. Test the month boundary.

Run `npm test` after each change. The tests in tests/ledger.test.mjs supply the inputs, call a function and check the result. Run `npm run demo` before the browser test to avoid testing an older export.

## 6. Explain the project honestly

A concise introduction after reviewing the implementation:

> NairaFlow is an AI-assisted React Native and TypeScript portfolio project. It simulates wallet transactions locally. I used integer kobo for balances, separated the transaction rules from the screens, and added checks for overspending, duplicate submissions and transfers into savings. My separate JobRadar AI project uses Supabase.

You should be ready to open the code and explain one change you made yourself. Real financial software would need a trusted server to authorize transactions, verify account ownership, handle concurrency, reconcile payments and keep audit records. A client-side store cannot guarantee those properties. This app deliberately avoids real bank, PIN, identity and card data.
