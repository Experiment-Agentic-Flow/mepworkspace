import { AreaType } from "@hcworkspace/hcui/item-manager/data-access";

export class NavigationElement {
  name: string;
  path: string;
  area: AreaType;
  childElements: NavigationElement[];
  identifier?: string;
}
