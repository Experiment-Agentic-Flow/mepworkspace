import { FacetsItem, FilterType } from '@hcworkspace/sxmobile/projects/model';

export interface FilterConfig {
  id: FilterType;
  items: FacetsItem[];
  text?: string;
  listOpen?: boolean;
  loading?: boolean;
}
