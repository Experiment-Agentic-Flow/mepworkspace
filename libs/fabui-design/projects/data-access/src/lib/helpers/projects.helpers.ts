import { Project } from '@hcworkspace/fabui-design/projects/models';

export function findProjectById(projects: Project[], id: string): Project | undefined {
  return projects.find((p) => p.id === id);
}

/**
 * Convert project name to URL-friendly slug
 * Example: "Alpha Building - Chicago Office" => "alpha-building-chicago-office"
 */
export function projectNameToSlug(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric with hyphens
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Find project by slug (URL-friendly name)
 */
export function findProjectBySlug(projects: Project[], slug: string): Project | undefined {
  return projects.find((p) => projectNameToSlug(p.name) === slug);
}