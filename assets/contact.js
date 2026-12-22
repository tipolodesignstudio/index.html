// Contact form: preselects a service from ?for=, waits for hCaptcha, then
// posts to Web3Forms and reports the result in place.
const form = document.getElementById('inquiry-form');
const button = document.getElementById('submit-btn');
const hint = document.getElementById('captcha-hint');
const status = document.getElementById('status');
let sending = false;

const wanted = new URLSearchParams(location.search).get('for');
const choice = [...form.elements.service].find((radio) => radio.dataset.for === wanted);
if (choice) choice.checked = true;

function captchaSolved() {
  const field = form.querySelector('[name="h-captcha-response"]');
  return Boolean(field && field.value);
}

function refresh() {
  if (sending) return;
  const solved = captchaSolved();
  button.disabled = !solved;
  hint.hidden = solved || !status.hidden;
}
setInterval(refresh, 400);

function report(message, failed) {
  status.textContent = message;
  status.classList.toggle('failed', failed);
  status.hidden = false;
  status.focus();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (sending || !captchaSolved()) return;
  sending = true;
  status.hidden = true;
  button.disabled = true;
  button.textContent = 'Sending…';
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!result.success) throw new Error(result.message);
    form.reset();
    report('It’s with us. Talk soon.', false);
  } catch {
    report('That didn’t go through. Please try again, or email us below.', true);
  } finally {
    if (window.hcaptcha) window.hcaptcha.reset();
    sending = false;
    button.textContent = 'Send';
    refresh();
  }
});
