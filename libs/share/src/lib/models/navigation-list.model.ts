import {ActiveArea} from '../../../../item-manager/src/lib/models/active-area';

export class NavigationElement {
  name: string;
  path: string;
  area: ActiveArea;
  childElements: NavigationElement[];
}