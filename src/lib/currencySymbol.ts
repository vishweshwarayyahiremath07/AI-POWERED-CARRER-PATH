export function dollarToRupee(s: string | undefined | null): string {
  if (!s) return '';
  // Replace common USD markers with the rupee symbol. Keep numbers and formatting intact.
  // Examples:
  //  "$70,000 - $150,000" -> "₹70,000 - ₹150,000"
  //  "USD 70,000" -> "₹70,000"
  return String(s)
    .replace(/\$\s*/g, '₹')
    .replace(/USD\s*/gi, '₹')
    .replace(/US\s*\$/gi, '₹');
}

export default { dollarToRupee };
