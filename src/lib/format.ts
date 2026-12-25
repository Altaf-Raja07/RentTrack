const currencyFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Format a whole-rupee amount with Indian grouping, e.g. 184500 -> "₹1,84,500". */
export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

/** Short label for chart axes, e.g. 162000 -> "₹1.6L" and 41500 -> "₹42k". */
export function formatCompactCurrency(amount: number): string {
  if (amount >= 100_000) {
    const value = amount / 100_000;
    const label = Number.isInteger(value) ? String(value) : value.toFixed(1);
    return `₹${label}L`;
  }
  if (amount >= 1_000) {
    return `₹${Math.round(amount / 1_000)}k`;
  }
  return `₹${amount}`;
}

/** Initials for avatar placeholders, e.g. "Priya Sharma" -> "PS". */
export function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");
}
