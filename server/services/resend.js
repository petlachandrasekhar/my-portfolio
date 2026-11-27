function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character])
}

export async function sendContactNotification(contact, {
  fetchImpl = globalThis.fetch,
  apiKey = process.env.RESEND_API_KEY,
  recipient = process.env.CONTACT_NOTIFICATION_TO,
  sender = process.env.RESEND_FROM_EMAIL,
} = {}) {
  if (!apiKey || !recipient || !sender) return

  const response = await fetchImpl('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: sender,
      to: [recipient],
      reply_to: contact.email,
      subject: `Portfolio contact from ${contact.name}`,
      html: `<p><strong>Name:</strong> ${escapeHtml(contact.name)}</p><p><strong>Email:</strong> ${escapeHtml(contact.email)}</p><p><strong>Message:</strong></p><p>${escapeHtml(contact.message).replace(/\r?\n/g, '<br>')}</p>`,
    }),
    signal: AbortSignal.timeout(5000),
  })

  if (!response.ok) {
    const error = new Error('Resend notification request failed.')
    error.status = response.status
    throw error
  }
}
