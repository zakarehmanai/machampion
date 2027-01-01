import { site } from '@/lib/site';
import { listText } from '@/lib/format';

/**
 * The line above the header. States facts we hold and nothing else.
 *
 * It used to swap between messages every few seconds. That moved while people
 * were reading, announced itself to screen readers each time, and meant most
 * visitors only ever saw one of the messages. Phones show the first; wider
 * screens have room for all of them.
 *
 * TODO: add a discount line here when the client supplies a live promotion.
 */
export default function AnnouncementBar() {
  const messages = [
    `Free shipping to the ${listText(site.shipping.freeTo)}`,
    `Ready to ship in ${site.fulfilment.processingTime}`,
    ...(site.shipping.worldwide ? ['Worldwide delivery'] : []),
  ];

  return (
    <div className="relative z-50 bg-primary text-on-primary">
      <ul className="mx-auto flex h-9 max-w-7xl items-center justify-center gap-7 px-4 text-xs font-medium sm:text-[0.8125rem]">
        {messages.map((message, i) => (
          <li key={message} className={i === 0 ? '' : 'hidden md:list-item md:list-none'}>
            {message}
          </li>
        ))}
      </ul>
    </div>
  );
}
