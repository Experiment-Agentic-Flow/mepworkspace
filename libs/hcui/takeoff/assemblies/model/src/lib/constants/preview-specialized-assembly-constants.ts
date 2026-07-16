import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

/**
 * Maps each specialized assembly category to its display color.
 * Shared across all takeoff components.
 */
export const PREVIEW_SPECIALIZED_ASSEMBLY_CATEGORY_COLORS: Readonly<Partial<Record<AssemblyCategory, string>>> = {
  [AssemblyCategory.SpecializedBase]: '#9acec4',
  [AssemblyCategory.SpecializedAccessories]: '#c2c8ea',
  [AssemblyCategory.SpecializedWiring]: '#eac2e7',
};

export const PREVIEW_SPECIALIZED_ASSEMBLY_STEP_ORDER_BY_CATEGORY: Readonly<Partial<Record<AssemblyCategory, number>>> = {
  [AssemblyCategory.SpecializedBase]: 0,
  [AssemblyCategory.SpecializedAccessories]: 1,
  [AssemblyCategory.SpecializedWiring]: 2,
};

export const PREVIEW_SPECIALIZED_ASSEMBLY_UNKNOWN_STEP_ORDER = Number.MAX_SAFE_INTEGER;
