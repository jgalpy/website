// Free key from https://web3forms.com. It only allows sending to the inbox it
// was created for. If it is empty, the page shows the email address instead of the form.
const WEB3FORMS_KEY = '2e621687-83e3-4dff-92d5-4833a297209e';

const track = (name, params) => {
  if (typeof window.gtag === 'function') window.gtag('event', name, params);
};

document.querySelectorAll('a[href^="mailto:"], a[href*="linkedin.com"]').forEach((link) => {
  link.addEventListener('click', () => {
    track('contact_click', {
      contact_method: link.href.startsWith('mailto:') ? 'email' : 'linkedin',
      link_location: link.closest('section[id]')?.id || 'hero',
    });
  });
});

const form = document.getElementById('contact-form');
const statusLine = document.getElementById('form-status');

if (WEB3FORMS_KEY) {
  form.hidden = false;
  document.getElementById('form-intro').hidden = false;
  document.getElementById('email-intro').hidden = true;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = form.querySelector('button');
  const data = new FormData(form);
  data.append('access_key', WEB3FORMS_KEY);
  data.append('subject', 'New message from your website');

  button.disabled = true;
  statusLine.textContent = 'Sending…';
  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { Accept: 'application/json' },
      body: data,
    });
    const result = await response.json();
    if (!response.ok || !result.success) throw new Error(result.message);
    form.reset();
    statusLine.textContent = 'Thanks, your message was sent.';
    // Counted only after the message is accepted. Contains no personal details.
    track('contact_form_sent', { contact_method: 'form' });
  } catch (error) {
    statusLine.textContent = "That didn't send. Please email julian.galperin@gmail.com instead.";
  } finally {
    button.disabled = false;
  }
});
