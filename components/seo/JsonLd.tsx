/**
 * Renders a JSON-LD block.
 *
 * Product data includes customers' reviews, so the text cannot be trusted.
 * `JSON.stringify` escapes quotes and backslashes. It leaves `<` alone, and
 * `</script>` inside a review would end the tag early, so `<` is escaped below.
 */
export default function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // Escape `<` so a string containing "</script>" cannot terminate the tag.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c'),
      }}
    />
  );
}
