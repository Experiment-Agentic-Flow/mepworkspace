// *** IMPORTANT ***
// This shared/data-access model is currently only used by the Sandbox projects component and will be dropped in the future.

/**
 * Worker Model
 * Represents a worker/employee in the fabrication system
 */

export interface Worker {
  id: string;
  name: string;
  initials: string;
  email: string;
  role: string;
  active: boolean;
  /** Hex color for the worker's avatar. Deterministic per worker for visual identity. */
  avatarColor?: string;
}

export const COMMON_WORKER_ROLES = [
  'Electrician',
  'Plumber',
  'HVAC Technician',
  'Fabricator',
  'Welder',
  'Project Manager',
  'Project Coordinator',
  'Quality Inspector',
  'Safety Officer',
] as const;
