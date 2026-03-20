/**
 * Work Area - A specialized fabrication work type/discipline
 * These represent the material/method categories (e.g. Copper, Threaded, PVC)
 * as distinct from the physical Workshop (Pipe Shop, Sheet Shop).
 */
export interface WorkArea {
  /** URL-friendly slug identifier */
  slug: string;

  /** Display name */
  name: string;

  /** Optional description of the work area */
  description?: string;

  /** Sort order for display */
  sortOrder: number;
}

/**
 * Default work areas - based on fabrication discipline / material type
 */
export const DEFAULT_WORK_AREAS: WorkArea[] = [
  { slug: 'copper', name: 'Copper', sortOrder: 1 },
  { slug: 'threaded', name: 'Threaded', sortOrder: 2 },
  { slug: 'welded', name: 'Welded', sortOrder: 3 },
  { slug: 'pvc', name: 'PVC', sortOrder: 4 },
  { slug: 'hangers', name: 'Hangers', sortOrder: 5 },
  { slug: 'duct', name: 'Duct', sortOrder: 6 },
];

/**
 * Get work area by slug
 */
export function getWorkAreaBySlug(slug: string): WorkArea | undefined {
  return DEFAULT_WORK_AREAS.find((w) => w.slug === slug);
}

/**
 * Get work area display name by slug
 */
export function getWorkAreaName(slug: string): string {
  return getWorkAreaBySlug(slug)?.name ?? slug;
}
