import type { Project } from '@hcworkspace/fabui-design/shared/data-access';

export function normalizeText(value: unknown): string {
  return typeof value === 'string' ? value.toLowerCase() : '';
}

export function projectMatchesSearch(project: Partial<Project>, searchTerm: string): boolean {
  const search = normalizeText(searchTerm);
  const matchesBasic =
    normalizeText(project.name).includes(search) ||
    normalizeText(project.location).includes(search) ||
    normalizeText(project.description).includes(search);

  const matchesAddress =
    normalizeText(project.shippingStreetAddress).includes(search) ||
    normalizeText(project.shippingCity).includes(search) ||
    normalizeText(project.shippingProvinceState).includes(search) ||
    normalizeText(project.shippingCountry).includes(search);

  const matchesDetails =
    normalizeText(project.buildingType).includes(search) ||
    normalizeText(project.company).includes(search) ||
    normalizeText(project.generalContractor).includes(search) ||
    normalizeText(project.projectType).includes(search);

  const matchesContacts =
    normalizeText(project.foreman).includes(search) ||
    normalizeText(project.projectManager).includes(search) ||
    normalizeText(project.architect).includes(search) ||
    normalizeText(project.constructionManager).includes(search);

  const matchesStatusPriority = normalizeText(project.status).includes(search);

  const matchesProjectNumber =
    normalizeText(project.number).includes(search) ||
    normalizeText(project.prefix).includes(search) ||
    normalizeText(project.sequence).includes(search) ||
    normalizeText(project.suffix).includes(search);

  const matchesTags = !!(
    project.tags &&
    Array.isArray(project.tags) &&
    project.tags.some((tag) => normalizeText(tag).includes(search))
  );

  return (
    matchesBasic ||
    matchesAddress ||
    matchesDetails ||
    matchesContacts ||
    matchesStatusPriority ||
    matchesProjectNumber ||
    matchesTags
  );
}
