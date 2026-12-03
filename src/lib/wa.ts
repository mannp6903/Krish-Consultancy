/** Build a WhatsApp click-to-chat link with a ready-written message. */
export function waLink(digits: string, message = ''): string {
  const text = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${digits}${text}`;
}

export function telLink(digits: string): string {
  return `tel:+${digits}`;
}
