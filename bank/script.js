const form = document.querySelector("#lookup");
const input = document.querySelector("#transaction-id");
const statusFilter = document.querySelector("#status-filter");
const message = document.querySelector("#message");
const table = document.querySelector("#table-wrap");
const rows = document.querySelector("#transactions");
const dialog = document.querySelector("#details");
const detailsFields = document.querySelector("#details-fields");
const controls = [...form.elements];
const money = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });
const date = new Intl.DateTimeFormat("en-IN", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});

let transactions = [];
let searchedId = "";

function appendText(parent, tag, text, className = "") {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  parent.append(element);
  return element;
}

function showDetails(record) {
  detailsFields.replaceChildren();
  const fields = [
    ["Transaction ID", record.transactionId],
    ["Date", date.format(new Date(record.date))],
    ["Merchant or source", record.merchant],
    ["Type", record.type],
    ["Amount", money.format(record.amount)],
    ["Bank status", record.status],
    ["Money deducted", record.moneyDeducted ? "Yes" : "No"],
    ["Refund status", record.refundStatus],
  ];
  for (const [label, value] of fields) {
    const field = document.createElement("div");
    appendText(field, "dt", label);
    appendText(field, "dd", value);
    detailsFields.append(field);
  }
  dialog.showModal();
}

function renderTransactions() {
  rows.replaceChildren();
  table.hidden = true;
  message.classList.remove("error");
  input.removeAttribute("aria-invalid");

  if (searchedId && !/^TX[0-9]+$/.test(searchedId)) {
    input.setAttribute("aria-invalid", "true");
    message.classList.add("error");
    message.textContent = "Enter TX followed by digits, such as TX001.";
    input.focus();
    return;
  }

  const matchingIds = transactions.filter((record) => !searchedId || record.transactionId === searchedId);
  const matches = matchingIds.filter((record) => !statusFilter.value || record.status === statusFilter.value);
  if (!matches.length) {
    message.textContent = matchingIds.length || !searchedId
      ? "No transactions match the selected bank status."
      : `No transaction found for ${searchedId}.`;
    return;
  }

  for (const record of matches) {
    const row = document.createElement("tr");
    appendText(row, "th", record.transactionId).scope = "row";
    appendText(row, "td", date.format(new Date(record.date)));
    appendText(row, "td", record.merchant);
    const typeClass = record.type.toLowerCase();
    appendText(row, "td", record.type, typeClass);
    // Only settled transactions change the balance.
    let sign = "";
    if (record.status === "SUCCESS") sign = record.type === "Credit" ? "+" : "\u2212";
    appendText(row, "td", sign + money.format(record.amount), `number ${typeClass}`);
    const status = appendText(row, "td", "");
    appendText(status, "span", record.status, `badge ${record.status.toLowerCase()}`);
    const actions = appendText(row, "td", "");
    const button = appendText(actions, "button", "Details", "detail-button");
    button.type = "button";
    button.setAttribute("aria-label", `View details for ${record.transactionId}`);
    button.addEventListener("click", () => showDetails(record));
    rows.append(row);
  }

  table.hidden = false;
  message.textContent = matches.length === 1 ? "1 transaction" : `${matches.length} transactions`;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  searchedId = input.value.trim().toUpperCase();
  renderTransactions();
});
input.addEventListener("input", () => {
  if (!input.value && searchedId) {
    searchedId = "";
    renderTransactions();
  }
});
statusFilter.addEventListener("change", renderTransactions);
form.addEventListener("reset", (event) => {
  event.preventDefault();
  input.value = "";
  statusFilter.value = "";
  searchedId = "";
  renderTransactions();
});

async function loadTransactions() {
  controls.forEach((control) => { control.disabled = true; });
  try {
    const response = await fetch("transactions.json");
    if (!response.ok) throw new Error("Transaction data could not be loaded.");
    transactions = await response.json();
    transactions.sort((first, second) => second.date.localeCompare(first.date));
    renderTransactions();
    controls.forEach((control) => { control.disabled = false; });
  } catch {
    message.classList.add("error");
    message.textContent = "Transactions could not be loaded. Refresh to try again.";
  }
}

loadTransactions();
