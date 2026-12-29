# Dashboard layouts

[Implementation steps](05-dashboard.md) · [HTTP examples](../api-contracts.md) · [Decision rules](07-intelligence.md)

These are static layout specifications. Use one React page with a session check and component state. Each picture shows invented data. The paired examples are alternatives, not two forms to show at once.

## Sign in and create account

![Login and registration alternatives](screens/access.svg)

AuthPage owns mode, email, password, submitting and fieldErrors. Inputs use visible labels, email and password types, appropriate autocomplete and Enter to submit. Show missing fields beside their controls. Disable submission while pending. A 409 offers sign-in. After 201 preserve email only and ask the user to sign in. A failed login has one generic message. On 401 from /users/me clear all previous account data.

## Bills

![Connected dashboard](screens/bills.svg)

Dashboard owns status, page and selectedBill. SyncStatus owns last update and busy state. Each row is a BillList item. Use the bill id as the key. Change filters → reset page to 1. Display previous and next only if required. Import sample is the offline alternative to Gmail controls. After a successful mutation refetch the current page and counts. Show the source and amount before confirming Mark paid. A manual completion is never an external transfer.

## Review

![Eligible versus mismatched receipt](screens/review.svg)

Start with no radio selected. The left panel shows a choice already made. Enable Confirm only if canConfirm is true and the selected id belongs to candidates. Ask for confirmation before the POST. For no match show Recheck and Dismiss. For uncertain evidence or a wrong amount show Dismiss only. A 409 resets the selected id and reloads candidates. Display original evidence as escaped text. A modal needs a labelled heading, keyboard focus inside while open, Escape to cancel and focus returned to the initiating button.

## History

![Previous bill comparison and activity](screens/history.svg)

Open a drawer from View history. Fetch /history and /activities independently. An explicit Explain button requests /explanation. Link each source label to its owned bill. Show exact-only or insufficient-history when appropriate. Keep the private account id out of the interface. For equal amounts say “Same amount as B16”. A missing prior bill is not a zero amount.

## Failure, loading and empty views

![Alternative failure and empty states](screens/states.svg)

For a general network failure show “Could not load bills” and Retry. Keep any stale rows visibly labelled as last loaded. Never display an empty list in place of a failed request. A 429 shows the remaining wait from Retry-After. Retry only an eligible failed item. Disconnect the inbox separately from signing out.

## Narrow screens and checks

Below 760px use one column. Place status, review count and actions above the list. Stack amount and due date beneath issuer, wrap action buttons, and use a full-width history view. Use a 16px page inset and at least 44px tap targets. Label CTA buttons with text. Announce status changes via a polite live region. Verify at 360px, 768px and 1280px, keyboard only and 200% zoom. Confirm that signing out never reveals the last account during the next login.
