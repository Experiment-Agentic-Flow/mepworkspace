import { FacetsItem } from "@hcworkspace/sxmobile/projects/model";

export interface CheckboxDropdownConfig {
  id: string;
  items: FacetsItem[];
  text?: string;
  dropdownOpen?: boolean;
}
