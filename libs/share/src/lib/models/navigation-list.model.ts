import {AreaType} from '../../../../item-manager/src/lib/models/area-type';

export class NavigationElement {
  name: string;
  path: string;
  area: AreaType;
  childElements: NavigationElement[];
}
