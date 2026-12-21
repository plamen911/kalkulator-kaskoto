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
