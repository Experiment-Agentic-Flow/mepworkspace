// *** IMPORTANT ***
// This shared/data-access model iscurrently only used by the Sandbox projects-demo component and will be dropped in the future.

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
