import { AreaType } from '@hcworkspace/data-models/estimate-models';

export class NavigationElement {
  name: string;
  path: string;
  area: AreaType;
  childElements: NavigationElement[];
  identifier?: string;
}
