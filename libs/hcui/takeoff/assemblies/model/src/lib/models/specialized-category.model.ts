import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

export type SpecializedCategory =
  | AssemblyCategory.Specialized
  | AssemblyCategory.SpecializedAccessories
  | AssemblyCategory.SpecializedWiring;
