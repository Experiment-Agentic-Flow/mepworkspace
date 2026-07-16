/** Minimal job site shape for display (matches Corsa `Location` fields we use in UI). */
export interface ProjectAddressLike {
  jobsiteAddress?: {
    addressLine1?: string | null;
    addressLine2?: string | null;
    city?: string | null;
    stateProvince?: string | null;
    postalCode?: string | null;
    country?: string | null;
  } | null;
  shippingStreetAddress?: string | null;
  shippingCity?: string | null;
  shippingProvinceState?: string | null;
}

export function getProjectAddress(project: ProjectAddressLike): string {
  const j = project.jobsiteAddress;
  if (j && (j.addressLine1 || j.city)) {
    const parts = [j.addressLine1, j.city, j.stateProvince].filter(Boolean) as string[];
    if (parts.length > 0) {
      return parts.join(', ');
    }
  }

  const parts: string[] = [];
  if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
  if (project.shippingCity) parts.push(project.shippingCity);
  if (project.shippingProvinceState) parts.push(project.shippingProvinceState);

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

/** Compact filter toolbar count (e.g. 15/15). When total is 0, shows filtered only. */
export function formatFilterCountDisplay(filtered: number, total: number): string {
  return total > 0 ? `${filtered}/${total}` : `${filtered}`;
}

/** Accessible label for compact filter counts (full phrase for screen readers). */
export function formatFilterCountAriaLabel(
  filtered: number,
  total: number,
  entityLabel: string,
): string {
  return total > 0
    ? `Showing ${filtered} of ${total} ${entityLabel}`
    : `${filtered} ${entityLabel}`;
}

/** Generate initials from a name (e.g., "John Doe" -> "JD") */
export function generateInitials(name: string): string {
  const parts = name.trim().split(' ');
  if (parts.length >= 2) {
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }
  return name.substring(0, 2).toUpperCase();
}
