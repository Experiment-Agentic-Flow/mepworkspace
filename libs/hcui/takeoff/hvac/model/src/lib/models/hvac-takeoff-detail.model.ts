import { Dimension } from './dimension';
import { HvacItemShape } from './hvac-item-shape';
import { HvacItemType } from './hvac-item-type';

export interface HvacTakeoffDetail {
  templateName: string;
  dimensions: Dimension[];
  gauge: string;
  itemShape: HvacItemShape;
  itemType: HvacItemType;
  pressure: string;
  specification: string;
}