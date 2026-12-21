# Order confirmation update: decisions

The client sent a ZIP with UI changes to Page04, Page05, `MessageModal` and `index.css`,
based on commit 3794563. Nothing from it is applied until the open questions are answered.

## 1. Which contract text is used (2026-12-21)

**Decision:** the client's PDF (`GBC_elektronen_dogovor_final.pdf`) is the only contract for
Каското. The Laravel backend generates it, the same way as in propcalc-api.

- propcalc-api already uses the identical file as its template and writes the customer's
  details onto it (`ServiceContractPdfService`).
- Before ordering, the "Договор" item opens a preview from the backend, filled with the
  details entered so far. Nothing is saved.
- The order email gives the customer the same contract.
- The contract page images and the PDF from the ZIP are not added to this project.
- The backend change goes live before the new frontend.

Still to check: that the PDF library fits the Laravel project, and how its order emails
handle the contract today.

## 2. Recording what the customer agreed to (2026-12-21)

**Decision:** each order stores three separate times: personal data consent, contract
confirmation, and the art. 325 КЗ declaration, as propcalc-api can.

- The Laravel orders table gets three new date columns; the order request gets three new fields.
- The page keeps one checkbox, for personal data. The other two are confirmed by the sentence
  above the button, which is extended to cover art. 325.
- Proposed sentence: „Със заявката потвърждавате договора за възлагане и че сте запознати с
  информацията по чл. 325 КЗ.“

Still to do: the client approves the sentence, since it is a legal text.

## 3. Office email (2026-12-21)

**Decision:** `general@zastrahovaite.com` is set in the Laravel config (`config/daike.php`,
`our_office_email`), replacing `office@general-bg.com`. The React app keeps reading it from
the API, and the hardcoded copies in the ZIP's `MessageModal.jsx` and `Page05.jsx` are not used.

Still to do: check every use of the config value before changing it.

Note: the Go2 calculator's API reads the same setting, so its address changes too.

The ZIP's `order.test` branch in `Page05.jsx` is left out: the backend never sends that flag.

## 4. Delivery address (2026-12-21)

**Decision:** the delivery address field is removed from Page04, the order payload and the cart state.

- Today the backend requires `delivery_address` (`KaskotoOrderRequest`), so it becomes optional
  first. The current frontend keeps working until the new one is live.
- The order email hides the delivery address line when it is empty. Older orders keep theirs.
- The database column already allows empty values, so it stays as it is.

## 5. Step indicator (2026-12-21)

**Decision:** the ZIP's step indicator is shown on all five pages, as one shared component.
On phones only the current step's name is shown, so the labels are not cut off.

The client's version has it only on the last screen, so they see this before it goes live.

## Plan (approved 2026-12-21)

1. Laravel backend, 2. React, 3. local test of a full order, 4. go live, backend first.
Each deploy is confirmed separately.

- Orders placed before the change keep the old contract text; only new orders get the new one.
- The other casco calculator shares the old contract template, so that template is not touched.
- Waiting for the client: the art. 325 sentence, the ticked boxes in the contract, that policies
  are no longer delivered to an address, the Go2 email, and the step indicator on all pages.
