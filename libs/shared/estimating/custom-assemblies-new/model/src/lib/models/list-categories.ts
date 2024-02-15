import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export interface ListCategories {
  /** The root identifier of the content list, e.g. Assemblies */
  rootIdentifier: string;

  /** The industry of the list */
  industry: DiscriminatorIndustry;

  /** The region of the list */
  region: string;
}
