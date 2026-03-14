/**
 * Project - A construction project that work packages belong to
 */
export interface Project {
  /** Unique identifier */
  id: string;

  /** URL-friendly slug for filtering */
  slug: string;

  /** Display name */
  name: string;

  /** Hex color for UI accent (left border, badges, etc.) */
  color: string;

  /** Optional description */
  description?: string;

  /** Linked Trimble Connect project ID (undefined = no TC link) */
  trimbleConnectProjectId?: string;

  /** Linked Trimble Connect project name */
  trimbleConnectProjectName?: string;
}

/**
 * Default project colors palette
 * These can be overridden per project
 */
export const PROJECT_COLOR_PALETTE = [
  '#0063a3', // Blue
  '#7c3aed', // Purple
  '#059669', // Green
  '#ea580c', // Orange
  '#dc2626', // Red
  '#0891b2', // Cyan
  '#ca8a04', // Yellow
  '#be185d', // Pink
] as const;

/**
 * Get a color from the palette based on index
 */
export function getProjectColorByIndex(index: number): string {
  return PROJECT_COLOR_PALETTE[index % PROJECT_COLOR_PALETTE.length];
}
