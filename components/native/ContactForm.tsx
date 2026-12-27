'use client';
import { useRef, useState, type FormEvent } from 'react';
import type { contactStrings } from '@/lib/ui-strings';

export default function ContactForm({t}: {t: typeof contactStrings}) {
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(false);
  const attempt = useRef<{key:string; id:string} | null>(null);
  const busy = useRef(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy.current) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const email = String(fields.get('email')).trim(), message = String(fields.get('message')).trim();
    const key = JSON.stringify([email, message]);
    if (attempt.current?.key !== key) attempt.current = {key, id:crypto.randomUUID()};
    busy.current = true;
    setPending(true);
    setStatus('');
    try {
      const response = await fetch('/api/_site/contact', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email, message, submission_id:attempt.current.id})});
      if (response.ok && (await response.json()).received === true) {
        form.reset(); attempt.current = null; setStatus(t.success);
      } else setStatus(response.status === 429 ? t.rate : t.failure);
    } catch { setStatus(t.failure); }
    finally { busy.current = false; setPending(false); }
  }
  return <form className="contact-form" data-shipsite-contact onSubmit={submit} aria-busy={pending}>
    <label>{t.email}<input type="email" name="email" autoComplete="email" maxLength={254} required readOnly={pending}/></label>
    <label>{t.message}<textarea name="message" rows={7} maxLength={4000} required readOnly={pending} aria-describedby="contact-warning"/></label>
    <small id="contact-warning">{t.warning}</small>
    <button className="contact-send" type="submit" disabled={pending}>{pending ? t.pending : t.send}</button>
    <p data-shipsite-status role="status" aria-live="polite">{status}</p>
  </form>;
}
