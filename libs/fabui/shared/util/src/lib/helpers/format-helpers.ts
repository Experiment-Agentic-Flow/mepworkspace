import { Project } from '@hcworkspace/fabui/shared/data-access';

// TODO: Once projects component has been modularized, make it reference this list instead...
const locationOptions = [
  { value: 'north-america', label: 'North America' },
  { value: 'europe', label: 'Europe' },
  { value: 'asia', label: 'Asia' },
  { value: 'australia', label: 'Australia' },
];

export function getProjectAddress(project: Project): string {
  // Build address from shipping fields (excluding zip code and country)
  const parts: string[] = [];

  if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
  if (project.shippingCity) parts.push(project.shippingCity);
  if (project.shippingProvinceState) parts.push(project.shippingProvinceState);

  // If we have address fields, return formatted address
  if (parts.length > 0) {
    return parts.join(', ');
  }

  // Fallback to location field if no address fields
  if (project.location) {
    const locationOption = locationOptions.find((opt) => opt.value === project.location);
    if (locationOption) return locationOption.label;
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
