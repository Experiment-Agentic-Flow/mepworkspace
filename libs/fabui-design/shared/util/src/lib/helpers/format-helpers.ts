export interface ProjectAddressLike {
  shippingStreetAddress?: string | null;
  shippingCity?: string | null;
  shippingProvinceState?: string | null;
}

export function getProjectAddress(project: ProjectAddressLike): string {
  // Build address from shipping fields (excluding zip code and country)
  const parts: string[] = [];

  if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
  if (project.shippingCity) parts.push(project.shippingCity);
  if (project.shippingProvinceState) parts.push(project.shippingProvinceState);

  // If we have address fields, return formatted address
  if (parts.length > 0) {
    return parts.join(', ');
  }

  return 'No location specified';
}

// Format date using browser's locale settings
export function formatDateShortMonth(date: string | Date | null | undefined): string {
  return date
    ? new Intl.DateTimeFormat(navigator.language, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(date))
    : 'N/A';
}

/** Format date with month abbreviation and year (e.g., "Mar 6, 2026") */
export function formatDate(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(navigator.language, { month: 'short', day: 'numeric', year: 'numeric' });
}

/** Format date without year (e.g., "Mar 6") */
export function formatDateCompact(date: Date | string | null | undefined): string {
  if (!date) return '';
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(navigator.language, { month: 'short', day: 'numeric' });
}

/** Check if a date is in the past */
export function isPastDue(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  const d = typeof date === 'string' ? new Date(date) : date;
  return d < new Date();
}

/** Generate initials from a name (e.g., "John Doe" -> "JD") */
export function generateInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}
