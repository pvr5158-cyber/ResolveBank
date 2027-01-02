const form = document.querySelector('#complaint-form');
const transactionInput = document.querySelector('#transaction-id');
const descriptionInput = document.querySelector('#complaint-description');
const transactionError = document.querySelector('#transaction-error');
const descriptionError = document.querySelector('#description-error');
const formMessage = document.querySelector('#form-message');
const characterCount = document.querySelector('#character-count');
const clearButton = document.querySelector('#clear-form');
const bankResult = document.querySelector('#bank-result');
const paymentResult = document.querySelector('#payment-result');
const resolutionReport = document.querySelector('#resolution-report');
const resultsIntro = document.querySelector('#results-intro');
const statusLabel = document.querySelector('.status-pill');

const initialResults = {
  bank: 'Waiting for bank services',
  payment: 'Waiting for payment services',
  report: 'A summary will be available after investigation.',
  intro: 'Enter a transaction ID and describe the issue to begin your investigation.'
};

function setFieldError(input, errorElement, message) {
  errorElement.textContent = message;
  input.classList.toggle('field-invalid', Boolean(message));
  input.setAttribute('aria-invalid', String(Boolean(message)));
}

function validateFields() {
  const transactionId = transactionInput.value.trim();
  const description = descriptionInput.value.trim();
  let valid = true;

  if (!transactionId) {
    setFieldError(transactionInput, transactionError, 'Enter a transaction ID to continue.');
    valid = false;
  } else if (transactionId.length > 60) {
    setFieldError(transactionInput, transactionError, 'Transaction ID must be 60 characters or fewer.');
    valid = false;
  } else {
    setFieldError(transactionInput, transactionError, '');
  }

  if (!description) {
    setFieldError(descriptionInput, descriptionError, 'Add a short description of the issue.');
    valid = false;
  } else if (description.length < 10) {
    setFieldError(descriptionInput, descriptionError, 'Please add a little more detail (at least 10 characters).');
    valid = false;
  } else {
    setFieldError(descriptionInput, descriptionError, '');
  }

  return valid;
}

function clearResults() {
  bankResult.textContent = initialResults.bank;
  paymentResult.textContent = initialResults.payment;
  resolutionReport.textContent = initialResults.report;
  resultsIntro.textContent = initialResults.intro;
  statusLabel.lastChild.textContent = ' Not started';
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  formMessage.textContent = '';
  clearResults();

  if (!validateFields()) {
    const firstInvalidField = form.querySelector('[aria-invalid="true"]');
    firstInvalidField?.focus();
    return;
  }

  bankResult.textContent = 'Awaiting bank data';
  paymentResult.textContent = 'Awaiting payment data';
  resolutionReport.textContent = 'A report will appear when transaction data is available.';
  resultsIntro.textContent = 'Investigation is pending.';
  statusLabel.lastChild.textContent = ' Pending';
  formMessage.textContent = 'Form validated. Investigation pending.';
});

transactionInput.addEventListener('input', () => {
  if (transactionInput.getAttribute('aria-invalid') === 'true') {
    setFieldError(transactionInput, transactionError, transactionInput.value.trim() ? '' : 'Enter a transaction ID to continue.');
  }
  formMessage.textContent = '';
});

descriptionInput.addEventListener('input', () => {
  characterCount.textContent = `${descriptionInput.value.length} / 1200`;
  if (descriptionInput.getAttribute('aria-invalid') === 'true') {
    const trimmedLength = descriptionInput.value.trim().length;
    const message = trimmedLength === 0
      ? 'Add a short description of the issue.'
      : trimmedLength < 10
        ? 'Please add a little more detail (at least 10 characters).'
        : '';
    setFieldError(descriptionInput, descriptionError, message);
  }
  formMessage.textContent = '';
});

clearButton.addEventListener('click', () => {
  form.reset();
  transactionInput.value = '';
  descriptionInput.value = '';
  setFieldError(transactionInput, transactionError, '');
  setFieldError(descriptionInput, descriptionError, '');
  characterCount.textContent = '0 / 1200';
  formMessage.textContent = '';
  clearResults();
  transactionInput.focus();
});
