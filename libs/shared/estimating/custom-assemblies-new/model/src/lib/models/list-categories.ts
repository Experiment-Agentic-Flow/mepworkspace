import { DiscriminatorIndustry } from '@hcworkspace/data-models/estimate-models';

export interface ListCategories {
  /** The root identifier of the content list, e.g. Assemblies */
  rootIdentifier: string;

  /** The industry of the list */
  industry: DiscriminatorIndustry; // TODO - to remove

  /** The region of the list */
  region: string;
}
