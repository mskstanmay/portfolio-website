import { useState, type FormEvent } from 'react';
import emailjs from '@emailjs/browser';
import Section from './SectionHeading';
import {
  EMAILJS_PUBLIC_KEY,
  EMAILJS_SERVICE_ID,
  EMAILJS_TEMPLATE_ID,
  PERSONAL_INFO,
  SOCIAL_LINKS,
} from '@/utils/constants';
import type { ContactFormData } from '@/types';

type SubmitStatus = 'idle' | 'sending' | 'sent' | 'error';

const INITIAL_FORM: ContactFormData = { name: '', email: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState<ContactFormData>(INITIAL_FORM);
  const [status, setStatus] = useState<SubmitStatus>('idle');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!EMAILJS_SERVICE_ID || !EMAILJS_TEMPLATE_ID || !EMAILJS_PUBLIC_KEY) {
      setStatus('error');
      return;
    }

    setStatus('sending');
    try {
      await emailjs.send(
        EMAILJS_SERVICE_ID,
        EMAILJS_TEMPLATE_ID,
        { from_name: form.name, from_email: form.email, message: form.message },
        { publicKey: EMAILJS_PUBLIC_KEY }
      );
      setStatus('sent');
      setForm(INITIAL_FORM);
    } catch (err) {
      console.error('EmailJS send failed:', err);
      setStatus('error');
    }
  };

  const elsewhere = SOCIAL_LINKS.filter((l) => l.icon !== 'email');

  return (
    <Section id="contact" title="Get in touch" note="I'm open to full-time roles and internships.">
      <div className="grid gap-3xl lg:grid-cols-12">
        <div className="lg:col-span-6">
          <p className="text-muted">Email is the fastest way to reach me.</p>
          <a href={`mailto:${PERSONAL_INFO.email}`} className="link mt-sm inline-block whitespace-nowrap text-lg text-ink sm:wide sm:text-3xl">
            {PERSONAL_INFO.email}
          </a>
          <ul className="mt-2xl border-t border-rule">
            {elsewhere.map((link) => (
              <li key={link.name} className="border-b border-rule">
                <a
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-baseline justify-between gap-md py-md text-ink no-underline transition-colors duration-short hover:bg-paper-2 md:px-md"
                >
                  <span className="font-medium">{link.name}</span>
                  <span className="truncate text-sm text-muted">{link.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <form onSubmit={handleSubmit} className="space-y-lg bg-paper-2 p-lg sm:p-xl lg:col-span-5 lg:col-start-8">
          <h3 className="text-title">Or leave a message here</h3>
          <div>
            <label htmlFor="name" className="mb-xs block text-sm font-medium text-muted">
              Your name
            </label>
            <input id="name" name="name" type="text" autoComplete="name" required value={form.name} onChange={handleChange} className="field" />
          </div>
          <div>
            <label htmlFor="email" className="mb-xs block text-sm font-medium text-muted">
              Your email
            </label>
            <input id="email" name="email" type="email" autoComplete="email" required value={form.email} onChange={handleChange} className="field" />
          </div>
          <div>
            <label htmlFor="message" className="mb-xs block text-sm font-medium text-muted">
              Message
            </label>
            <textarea id="message" name="message" required rows={5} value={form.message} onChange={handleChange} className="field resize-y" />
          </div>

          <button type="submit" disabled={status === 'sending'} className="btn btn--primary w-full">
            {status === 'sending' ? 'Sending message…' : 'Send message'}
          </button>

          <p role="status" aria-live="polite" className="text-sm font-medium">
            {status === 'sent' && <span className="text-success">Message sent. I&apos;ll reply to the email you gave.</span>}
            {status === 'error' && (
              <span className="text-error">The message didn&apos;t send. Email me directly at {PERSONAL_INFO.email}.</span>
            )}
          </p>
        </form>
      </div>
    </Section>
  );
}
