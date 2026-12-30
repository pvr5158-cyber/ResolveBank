const form = document.querySelector("#lookup");
const input = document.querySelector("#transaction-id");
const message = document.querySelector("#message");
const result = document.querySelector("#result");
const searchButton = form.querySelector("button");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (searchButton.disabled) return;

  const transactionId = input.value.trim().toUpperCase();
  result.hidden = true;
  message.classList.remove("error");
  input.removeAttribute("aria-invalid");

  if (!/^TX[0-9]+$/.test(transactionId)) {
    input.setAttribute("aria-invalid", "true");
    message.classList.add("error");
    message.textContent = "Enter a transaction ID in the format TX followed by digits, such as TX001.";
    input.focus();
    return;
  }

  searchButton.disabled = true;
  message.textContent = "Searching…";

  try {
    const response = await fetch("payments.json");
    if (!response.ok) throw new Error("Could not load records.");

    const records = await response.json();
    const record = records.find((entry) => entry.transactionId === transactionId);
    if (!record) {
      message.textContent = `No record found for ${transactionId}.`;
      return;
    }

    document.querySelector("#result-transactionId").textContent = record.transactionId;
    document.querySelector("#result-status").textContent = record.status;
    result.hidden = false;
    message.textContent = `Record found for ${transactionId}.`;
  } catch {
    message.classList.add("error");
    message.textContent = "Records could not be loaded. Please try again.";
  } finally {
    searchButton.disabled = false;
  }
});
