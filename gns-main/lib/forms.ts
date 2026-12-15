import settings from '@/content/settings.json';

export type SendResult = 'sent' | 'mailto' | 'error';

/**
 * Sends a website form. With a Web3Forms key (Settings → Form delivery in /admin)
 * it is emailed to the school; without one it opens the visitor's email app.
 */
export async function sendForm(subject: string, data: Record<string, string>): Promise<SendResult> {
  if (data.botcheck) return 'sent';
  const clean = Object.fromEntries(Object.entries(data).filter(([k, v]) => v && k !== 'botcheck'));
  const key = settings.forms?.web3formsKey?.trim();
  if (!key) {
    const body = Object.entries(clean)
      .map(([k, v]) => `${k}: ${v}`)
      .join('\n');
    window.location.href = `mailto:${settings.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return 'mailto';
  }
  try {
    const res = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ access_key: key, subject: `${subject} — ${settings.name}`, from_name: settings.name, ...clean }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json.success !== false ? 'sent' : 'error';
  } catch {
    return 'error';
  }
}
