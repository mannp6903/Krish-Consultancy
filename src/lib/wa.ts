/** Build a WhatsApp click-to-chat link with a ready-written message. */
export function waLink(digits: string, message = ''): string {
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

export function telLink(digits: string): string {
  return `tel:+${digits}`;
}

/**
 * Where space is short (the header, the phone bar, the home banner on phones)
 * a WhatsApp button shows the start of its label; " on WhatsApp" stays in its
 * name for screen readers, and the icon says it on screen.
 */
export function splitWaLabel(label: string): [string, string] {
  const tail = ' on WhatsApp';
  return label.endsWith(tail) ? [label.slice(0, -tail.length), tail] : [label, ''];
}
