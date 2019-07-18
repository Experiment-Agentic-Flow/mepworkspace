import { SelectableItem } from './selectable-item';

export class SelectableProperty {
  [propertyName: string]: Set<SelectableItem>;
}
