/**
 * Plain text from the admin panel, laid out as it was typed.
 *
 * A blank line starts a new paragraph, and lines beginning with "-", "•" or
 * "✔" become a list. Descriptions were printed as one block, so a carefully
 * spaced description arrived on the page as a single 200-word paragraph.
 */
export default function Prose({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text
    .replace(/\r\n/g, '\n')
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const bullet = /^\s*(?:[-•*✔✓▪]|\d+[.)])\s+/;

  return (
    <div className={`flex flex-col gap-4 ${className}`}>
      {blocks.map((block, i) => {
        const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
        if (lines.length > 1 && lines.every((l) => bullet.test(l))) {
          return (
            <ul key={i} className="flex list-disc flex-col gap-1.5 pl-5">
              {lines.map((l) => (
                <li key={l}>{l.replace(bullet, '')}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{lines.join(' ')}</p>;
      })}
    </div>
  );
}
