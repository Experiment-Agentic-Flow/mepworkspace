import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

export type SpecializedCategory =
  | AssemblyCategory.SpecializedBase
  | AssemblyCategory.SpecializedAccessories
  | AssemblyCategory.SpecializedWiring;
