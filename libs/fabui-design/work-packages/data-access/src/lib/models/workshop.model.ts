/**
 * Workshop - A specialized fabrication area/team
 */
export interface Workshop {
  /** URL-friendly slug identifier */
  slug: string;

  /** Display name */
  name: string;

  /** Optional description of workshop capabilities */
  description?: string;

  /** Sort order for display */
  sortOrder: number;
}

/**
 * Default workshops available in the system
 * Note: "Unassigned" is NOT a workshop - it's a board column for packages not yet prioritized
 */
export const DEFAULT_WORKSHOPS: Workshop[] = [
  { slug: 'copper', name: 'Copper', sortOrder: 1 },
  { slug: 'threaded', name: 'Threaded', sortOrder: 2 },
  { slug: 'welded', name: 'Welded', sortOrder: 3 },
  { slug: 'pvc', name: 'PVC', sortOrder: 4 },
  { slug: 'hangers', name: 'Hangers', sortOrder: 5 },
  { slug: 'duct', name: 'Duct', sortOrder: 6 },
];

/**
 * Get workshop by slug
 */
export function getWorkshopBySlug(slug: string): Workshop | undefined {
  return DEFAULT_WORKSHOPS.find((w) => w.slug === slug);
}

/**
 * Get workshop display name by slug
 */
export function getWorkshopName(slug: string): string {
  return getWorkshopBySlug(slug)?.name ?? slug;
}
