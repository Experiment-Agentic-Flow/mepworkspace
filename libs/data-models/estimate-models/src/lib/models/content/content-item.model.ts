import { Catalog } from '../catalog';
import { AssemblyType } from './assembly-type.enum';
import { ContentItemSize } from './content-item-size.model';
import { ItemMeasureType } from './item-measure-type.enum';

export interface ContentItem {
  assemblyType?: AssemblyType;
  catalog: Catalog;
  catalogNumber: string;
  children?: ContentItem[];
  assemblyItemFrequency?: number;
  itemDescription: string;
  itemId: string;
  itemType?: string;
  laborHours: number;
  manufacturerName: string;
  materialName?: string;
  measureType: ItemMeasureType;
  priceQuantity: number;
  laborQuantity: number;
  priceLaborUnit: number;
  priceLaborUnitMeasure: string;
  size: string;
  availableSizes?: ContentItemSize[];
  unitPrice: number;
  quantity?: number;
}
