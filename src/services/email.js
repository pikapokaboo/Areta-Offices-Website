// Sends emails through EmailJS (https://www.emailjs.com) when it's configured in
// `.env.local`. Otherwise it simulates sending, so the demo works with no accounts.

import { emailjs } from '../config';

/**
 * @param {'tour' | 'reminder' | 'available'} template
 * @param {Record<string, string>} params  variables used in the EmailJS template
 * @returns {Promise<{ sent: boolean, simulated: boolean }>}
 */
export async function sendEmail(template, params) {
  const templateId = emailjs.templates[template];

  if (!emailjs.enabled || !templateId) {
    console.info(`[email:simulated] "${template}" email`, params);
    await new Promise((r) => setTimeout(r, 500));
    return { sent: false, simulated: true };
  }

  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      service_id: emailjs.serviceId,
      template_id: templateId,
      user_id: emailjs.publicKey,
      template_params: params,
    }),
  });
  if (!res.ok) throw new Error('Email could not be sent. Please try again or call us.');
  return { sent: true, simulated: false };
}
