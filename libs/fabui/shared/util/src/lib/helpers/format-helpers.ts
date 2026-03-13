import { Project } from '@hcworkspace/fabui/projects/model';

export function getProjectAddress(project: Project, translateFn?: (key: string) => string): string {
  // Build address from jobsite address (excluding zip code and country)
  const parts: string[] = [];

  const jobsiteAddress = project.jobsiteAddress;
  if (jobsiteAddress) {
    const street = [
      jobsiteAddress.addressLine1,
      jobsiteAddress.addressLine2,
      jobsiteAddress.addressLine3,
    ]
      .filter((value): value is string => Boolean(value && value.trim()))
      .join(' ');

    if (street) parts.push(street);
    if (jobsiteAddress.city) parts.push(jobsiteAddress.city);
    if (jobsiteAddress.stateProvince) parts.push(jobsiteAddress.stateProvince);
  }

  // If we have address fields, return formatted address
  if (parts.length > 0) {
    return parts.join(', ');
  }

  return translateFn ? translateFn('sharedComponents.common.noLocationSpecified') : 'No location specified';
}

// Returns 'mm/dd/yyyy' for en-US locale, otherwise 'dd/mm/yyyy'
export function getDateFormatFromLocale() {
  return navigator.language === 'en-US' ? 'mm/dd/yyyy' : 'dd/mm/yyyy';
}

// Format date using browser's locale settings
export function formatDateShortMonth(
  date: string | Date | null | undefined,
  translateFn?: (key: string) => string
): string {
  return date
    ? new Intl.DateTimeFormat(navigator.language, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }).format(new Date(date))
    : translateFn
      ? translateFn('sharedComponents.common.na')
      : 'N/A';
}
