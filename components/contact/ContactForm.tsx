'use client';

import { useRef, useState } from 'react';
import { whatsAppHref, mailtoHref } from '@/lib/site';
import { markActive, newClientId, openSupport } from '@/lib/support/client';
import { WhatsAppIcon } from '@/components/ui/Icons';

interface Props {
  /** First line of a WhatsApp or email message, so we know which page it came from. */
  subject: string;
  /** False when the support inbox is not set up: only WhatsApp and email are offered. */
  chat: boolean;
  messageLabel?: string;
  messagePlaceholder?: string;
  topic?: 'product' | 'existing' | 'other';
}

type State = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'error'; message: string };

const FIELD =
  'w-full rounded-plate border border-subtle/40 bg-surface px-4 py-3 font-body text-base text-ink placeholder:text-subtle/70 focus:border-primary focus:outline-none';
const LABEL = 'mb-1.5 block font-body text-sm font-semibold text-ink';

/**
 * Sends a message to the support inbox in the admin panel.
 *
 * The form used to only build a WhatsApp or email link. Anyone without
 * WhatsApp, or reading on a computer with no mail program set up, pressed the
 * button and nothing was sent. WhatsApp and email stay as alternatives.
 *
 * The message starts a support conversation, so the answer shows up in the
 * chat on this site, and nothing depends on an email arriving.
 */
export default function ContactForm({
  subject,
  chat,
  messageLabel = 'Message',
  messagePlaceholder = 'What would you like to know?',
  topic = 'product',
}: Props) {
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [message, setMessage] = useState('');
  const [state, setState] = useState<State>({ kind: 'idle' });
  // The same id on a retry, so a slow first attempt is not delivered twice.
  const clientId = useRef<string | null>(null);

  const details = [name && `Name: ${name}`, contact && `Contact: ${contact}`].filter(Boolean);
  const text = [subject, '', ...details, '', message].join('\n');
  const wa = whatsAppHref(text);
  const mail = mailtoHref(subject);
  const mailWithText = mail ? `${mail}&body=${encodeURIComponent(text)}` : null;

  const send = async () => {
    if (state.kind === 'sending') return;
    setState({ kind: 'sending' });
    clientId.current ??= newClientId();

    try {
      const res = await fetch('/api/support/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, contact, message, topic, clientId: clientId.current }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setState({ kind: 'error', message: data.error ?? 'Your message was not sent. Please try again.' });
        return;
      }
      clientId.current = null;
      markActive();
      setMessage('');
      setState({ kind: 'sent' });
    } catch {
      setState({ kind: 'error', message: 'We could not reach the server. Check your connection and try again.' });
    }
  };

  if (state.kind === 'sent') {
    return (
      <div role="status" className="border-plate max-w-xl rounded-plate bg-surface p-6 sm:p-8">
        <h2 className="text-2xl text-ink">Message sent</h2>
        <p className="mt-3 text-base leading-relaxed text-muted">
          We have it. Our reply will appear in the chat on this website, so come back on this same
          device to read it.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => openSupport()}
            className="rounded-plate bg-primary px-6 py-3 font-display text-sm uppercase tracking-wide text-on-primary hover:bg-primary-hover"
          >
            Open the chat
          </button>
          <button
            type="button"
            onClick={() => setState({ kind: 'idle' })}
            className="rounded-plate border border-subtle/40 px-6 py-3 font-display text-sm uppercase tracking-wide text-ink hover:border-primary hover:text-link"
          >
            Send another message
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (chat) void send();
      }}
      className="flex max-w-xl flex-col gap-5"
      aria-label={subject}
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className={LABEL}>Your name</label>
          <input
            id="cf-name"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={FIELD}
          />
        </div>
        <div>
          <label htmlFor="cf-contact" className={LABEL}>
            Email or phone <span className="font-normal text-subtle">(optional)</span>
          </label>
          <input
            id="cf-contact"
            type="text"
            maxLength={120}
            autoComplete="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            className={FIELD}
          />
        </div>
      </div>

      <div>
        <label htmlFor="cf-message" className={LABEL}>{messageLabel}</label>
        <textarea
          id="cf-message"
          rows={5}
          required
          minLength={2}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={messagePlaceholder}
          className={FIELD}
        />
      </div>

      {state.kind === 'error' && (
        <p role="alert" className="rounded-plate border border-primary/40 bg-primary/5 px-4 py-3 text-sm text-ink">
          {state.message} You can also send it on WhatsApp or by email below.
        </p>
      )}

      {chat && (
        <button
          type="submit"
          disabled={state.kind === 'sending'}
          className="w-full rounded-plate bg-primary px-7 py-4 font-display text-base uppercase tracking-wide text-on-primary transition-colors hover:bg-primary-hover disabled:opacity-60"
        >
          {state.kind === 'sending' ? 'Sending…' : 'Send message'}
        </button>
      )}

      {(wa || mailWithText) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {wa && (
            <a
              href={wa}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2.5 rounded-plate border border-subtle/40 px-5 py-3 font-display text-sm uppercase tracking-wide text-ink transition-colors hover:border-primary hover:text-link"
            >
              <WhatsAppIcon className="h-5 w-5" />
              Send on WhatsApp
            </a>
          )}
          {mailWithText && (
            <a
              href={mailWithText}
              className="inline-flex items-center justify-center rounded-plate border border-subtle/40 px-5 py-3 font-display text-sm uppercase tracking-wide text-ink transition-colors hover:border-primary hover:text-link"
            >
              Send by email
            </a>
          )}
        </div>
      )}
    </form>
  );
}
