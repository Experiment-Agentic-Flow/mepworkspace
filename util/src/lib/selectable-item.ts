import { MeasureUnit } from './measure-unit';

export class SelectableItem {
  displayValue: string;
  value: string;
  measureUnit: MeasureUnit;
  sortingValue?: string;
}
