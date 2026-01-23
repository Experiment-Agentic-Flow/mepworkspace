import { Project } from '@hcworkspace/fabui/projects/models';
import { inject } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export function getProjectAddress(project: Project, translateFn?: (key: string) => string): string {
  // Build address from shipping fields (excluding zip code and country)
  const parts: string[] = [];

  if (project.shippingStreetAddress) parts.push(project.shippingStreetAddress);
  if (project.shippingCity) parts.push(project.shippingCity);
  if (project.shippingProvinceState) parts.push(project.shippingProvinceState);

  // If we have address fields, return formatted address
  if (parts.length > 0) {
    return parts.join(', ');
  }

  return translateFn ? translateFn('sharedComponents.common.noLocationSpecified') : 'No location specified';
}

// Format date using browser's locale settings
export function formatDateShortMonth(date: string | Date | null | undefined, translateFn?: (key: string) => string): string {
  return date
    ? new Intl.DateTimeFormat(navigator.language, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(date))
    : translateFn ? translateFn('sharedComponents.common.na') : 'N/A';
}
