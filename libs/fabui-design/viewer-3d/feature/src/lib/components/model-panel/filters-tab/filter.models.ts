/**
 * Filter Models for Model Panel Filter Tab
 * Supports filtering both 3D viewer and BOM grid simultaneously
 */

import { BOMCategory, BOMItemStatus } from '../../bom-panel/bom.models';

// ============================================================================
// Discipline Types and Mappings
// ============================================================================

export type Discipline = 'Piping' | 'Structural' | 'Mechanical' | 'HVAC' | 'Electrical' | 'Other';

/**
 * Maps each discipline to its associated BOM categories
 * Used for coupled filtering: selecting a discipline auto-selects its categories
 */
export const DISCIPLINE_CATEGORIES: Record<Discipline, BOMCategory[]> = {
  Piping: ['Pipe', 'Fitting', 'Valve', 'Flange'],
  Structural: ['Structural Column', 'Structural Framing', 'Structural Connection', 'Plate', 'Fastener', 'Weld'],
  Mechanical: ['Support', 'Equipment'],
  HVAC: ['Ductwork'],
  Electrical: ['Electrical'],
  Other: ['Insulation', 'Other'],
};

/**
 * All available disciplines
 */
export const ALL_DISCIPLINES: Discipline[] = ['Piping', 'Structural', 'Mechanical', 'HVAC', 'Electrical', 'Other'];

/**
 * All available BOM categories
 */
export const ALL_CATEGORIES: BOMCategory[] = [
  'Pipe',
  'Fitting',
  'Valve',
  'Flange',
  'Support',
  'Equipment',
  'Structural Column',
  'Structural Framing',
  'Structural Connection',
  'Plate',
  'Fastener',
  'Weld',
  'Insulation',
  'Ductwork',
  'Electrical',
  'Other',
];

/**
 * All available BOM statuses
 */
export const ALL_STATUSES: BOMItemStatus[] = ['pending', 'validated', 'approved', 'fabricated', 'shipped', 'installed'];

// ============================================================================
// System/Service Types
// ============================================================================

export type SystemService =
  | 'Hot Water'
  | 'Cold Water'
  | 'Chilled Water'
  | 'Steam'
  | 'HVAC Supply'
  | 'HVAC Return'
  | 'Sanitary'
  | 'Storm Drainage'
  | 'Fire Protection'
  | 'Electrical Power'
  | 'Electrical Data';

export const ALL_SYSTEM_SERVICES: SystemService[] = [
  'Hot Water',
  'Cold Water',
  'Chilled Water',
  'Steam',
  'HVAC Supply',
  'HVAC Return',
  'Sanitary',
  'Storm Drainage',
  'Fire Protection',
  'Electrical Power',
  'Electrical Data',
];

// ============================================================================
// Material Types
// ============================================================================

export type MaterialType =
  | 'Carbon Steel'
  | 'Stainless Steel'
  | 'Copper Type L'
  | 'Copper Type K'
  | 'Copper Type M'
  | 'PVC'
  | 'CPVC'
  | 'Cast Iron'
  | 'Aluminum'
  | 'Galvanized Steel';

export const ALL_MATERIAL_TYPES: MaterialType[] = [
  'Carbon Steel',
  'Stainless Steel',
  'Copper Type L',
  'Copper Type K',
  'Copper Type M',
  'PVC',
  'CPVC',
  'Cast Iron',
  'Aluminum',
  'Galvanized Steel',
];

// ============================================================================
// Connection Types
// ============================================================================

export type ConnectionType = 'Welded' | 'Grooved' | 'Threaded' | 'Flanged' | 'Press-fit' | 'Soldered/Brazed' | 'Glued';

export const ALL_CONNECTION_TYPES: ConnectionType[] = [
  'Welded',
  'Grooved',
  'Threaded',
  'Flanged',
  'Press-fit',
  'Soldered/Brazed',
  'Glued',
];

// ============================================================================
// Filter State Interface
// ============================================================================

/**
 * Complete filter state for model and BOM filtering
 */
export interface ModelFilterState {
  // Discipline (coupled with categories)
  disciplines: Discipline[];

  // Category (auto-updated when disciplines change, but can be manually overridden)
  categories: BOMCategory[];

  // Status (includes BOMItemStatus values and WP-derived statuses like 'draft')
  statuses: string[];

  // Work Packages (includes 'unassigned' as special value)
  workPackages: string[];
  includeUnassignedWorkPackage: boolean;

  // Assemblies (includes 'unassigned' as special value)
  assemblies: string[];
  includeUnassignedAssembly: boolean;

  // Location filters
  floors: string[];
  areas: string[];
  zones: string[];

  // System/Service filter
  systems: SystemService[];

  /**
   * Per-instance "System Name" filter (e.g. "HWS 20"). Dynamic values pulled from the
   * Mechanical property set on each element — distinct from the curated `systems` enum.
   */
  systemNames: string[];

  // Material filter
  materials: MaterialType[];

  // Size filter (nominal sizes extracted from data)
  sizes: string[];

  // Connection Type filter
  connectionTypes: ConnectionType[];

  // Phase filter
  phases: string[];

  // Spool filter
  spools: string[];
  includeUnassignedSpool: boolean;

  // Length filter (numeric range in feet)
  lengthMin: number | null;
  lengthMax: number | null;

  // Main search term (for finding filter sections)
  searchTerm: string;

  // Hidden selections (preserved but not shown in UI when options become unavailable)
  _hiddenCategories?: BOMCategory[];
  _hiddenStatuses?: string[];
  _hiddenWorkPackages?: string[];
  _hiddenAssemblies?: string[];
  _hiddenFloors?: string[];
  _hiddenAreas?: string[];
  _hiddenZones?: string[];
  _hiddenSystems?: SystemService[];
  _hiddenSystemNames?: string[];
  _hiddenMaterials?: MaterialType[];
  _hiddenSizes?: string[];
  _hiddenConnectionTypes?: ConnectionType[];
  _hiddenPhases?: string[];
  _hiddenSpools?: string[];
}

/**
 * Default filter state (show all)
 */
export const DEFAULT_FILTER_STATE: ModelFilterState = {
  disciplines: [],
  categories: [],
  statuses: [],
  workPackages: [],
  includeUnassignedWorkPackage: false,
  assemblies: [],
  includeUnassignedAssembly: false,
  floors: [],
  areas: [],
  zones: [],
  systems: [],
  systemNames: [],
  materials: [],
  sizes: [],
  connectionTypes: [],
  phases: [],
  spools: [],
  includeUnassignedSpool: false,
  lengthMin: null,
  lengthMax: null,
  searchTerm: '',
};

// ============================================================================
// Active Filter Chip Interface
// ============================================================================

/**
 * Represents an active filter displayed as a removable chip
 */
export interface ActiveFilterChip {
  id: string; // Unique identifier (e.g., 'discipline-Piping')
  category: string; // Filter category (e.g., 'discipline', 'status', 'workPackage')
  value: string; // Filter value (e.g., 'Piping', 'pending', 'WP-001')
  displayLabel: string; // Display text (e.g., 'Piping', 'Pending', 'WP-001: Level 1')
  color?: string; // Optional chip color based on category
}

// ============================================================================
// Filter Option Interface
// ============================================================================

/**
 * Represents a single filter option (checkbox item)
 */
export interface FilterOption {
  value: string;
  label: string;
  count?: number; // Number of items matching this filter
  disabled?: boolean; // Whether this option is disabled
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Get discipline for a given category
 */
export function getDisciplineForCategory(category: BOMCategory): Discipline | null {
  for (const [discipline, categories] of Object.entries(DISCIPLINE_CATEGORIES)) {
    if (categories.includes(category)) {
      return discipline as Discipline;
    }
  }
  return null;
}

/**
 * Check if filter state has any active filters (not showing all)
 */
export function hasActiveFilters(state: ModelFilterState): boolean {
  return (
    state.disciplines.length > 0 ||
    state.categories.length > 0 ||
    state.statuses.length > 0 ||
    state.workPackages.length > 0 ||
    state.includeUnassignedWorkPackage ||
    state.assemblies.length > 0 ||
    state.includeUnassignedAssembly ||
    state.floors.length > 0 ||
    state.areas.length > 0 ||
    state.zones.length > 0 ||
    state.systems.length > 0 ||
    state.systemNames.length > 0 ||
    state.materials.length > 0 ||
    state.sizes.length > 0 ||
    state.connectionTypes.length > 0 ||
    state.phases.length > 0 ||
    state.spools.length > 0 ||
    state.includeUnassignedSpool ||
    state.lengthMin !== null ||
    state.lengthMax !== null
  );
}

/**
 * Count active filter categories (for tab badge)
 */
export function countActiveFilterCategories(state: ModelFilterState): number {
  let count = 0;

  if (state.disciplines.length > 0 && state.disciplines.length < ALL_DISCIPLINES.length) count++;
  if (state.categories.length > 0 && state.categories.length < ALL_CATEGORIES.length) count++;
  if (state.statuses.length > 0) count++;
  if (state.workPackages.length > 0 || state.includeUnassignedWorkPackage) count++;
  if (state.assemblies.length > 0 || state.includeUnassignedAssembly) count++;
  if (state.floors.length > 0 || state.areas.length > 0 || state.zones.length > 0) count++;
  if (state.systems.length > 0 && state.systems.length < ALL_SYSTEM_SERVICES.length) count++;
  if (state.systemNames.length > 0) count++;
  if (state.materials.length > 0 && state.materials.length < ALL_MATERIAL_TYPES.length) count++;
  if (state.sizes.length > 0) count++;
  if (state.connectionTypes.length > 0 && state.connectionTypes.length < ALL_CONNECTION_TYPES.length) count++;
  if (state.phases.length > 0) count++;
  if (state.spools.length > 0 || state.includeUnassignedSpool) count++;
  if (state.lengthMin !== null || state.lengthMax !== null) count++;

  return count;
}
