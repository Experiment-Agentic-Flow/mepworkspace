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
