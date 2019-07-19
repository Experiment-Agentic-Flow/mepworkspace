import { SelectableItem } from './selectable-item';

export class SelectablePropertyArray {
  [propertyName: string]: Array<SelectableItem>;
}

export class SelectablePropertySet {
  [propertyName: string]: Set<SelectableItem>;
}
