const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

/** Formats a number as USD currency, e.g. 19.99 -> "$19.99". */
export function formatPrice(price: number): string {
  return currencyFormatter.format(price);
}

/** Capitalises a category slug for display, e.g. "mens-shirts" -> "Mens Shirts". */
export function formatCategoryLabel(category: string): string {
  return category
    .split('-')
    .map((word) => (word ? word[0]?.toUpperCase() + word.slice(1) : word))
    .join(' ');
}

/** Clamps and rounds a rating to one decimal place for consistent display. */
export function formatRating(rating: number): string {
  return Math.min(5, Math.max(0, rating)).toFixed(1);
}
