import { Fragment } from 'react';
import Link from 'next/link';

/** Turns "[label](/path)" inside a sentence into a link. Everything else is plain text. */
export default function RichText({ children }: { children: string }) {
  return children.split(/(\[[^\]]+\]\([^)]+\))/g).map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    return link ? (
      <Link key={i} href={link[2]!} className="text-link underline decoration-link/35 underline-offset-4 hover:decoration-link">
        {link[1]}
      </Link>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    );
  });
}

/** The same sentence without the link markup, for structured data. */
export const plainText = (text: string): string => text.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
