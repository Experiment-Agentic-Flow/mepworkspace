import { FilterType } from '@hcworkspace/sxmobile/projects/model';

export interface PropertyFilter {
  property: FilterType;
  values: string[];
}
