import { FacetsItem, FilterType } from '@hcworkspace/sxmobile/projects/model';

export interface CheckboxDropdownConfig {
  id: FilterType;
  items: FacetsItem[];
  text?: string;
  dropdownOpen?: boolean;
  loading?: boolean;
}
