import { Catalog } from '../catalog';
import { AssemblyType } from './assembly-type.enum';
import { ContentItemSize } from './content-item-size.model';
import { ItemMeasureType } from './item-measure-type.enum';

export interface ContentItem<T = any> {
  assemblyType?: AssemblyType;
  catalogNumber: string;
  children?: ContentItem[];
  assemblyItemFrequency?: number;
  itemType?: string;
  laborHours: number;
  manufacturerName: string;
  materialName?: string;
  measureType: ItemMeasureType;
  priceQuantity: number;
  laborQuantity: number;
  // laborType?: string;
  // laborValues: {
  //   "trimble": number,
  //   "necaNormal": number,
  //   "necaDifficult": number,
  //   "necaVeryDifficult": number,
  // }
  size: string;
  availableSizes?: ContentItemSize[];
  unitPrice: number;
  quantity?: number;
  totalQuantity?: number;

  // Added nested properties with the aim to deprecate the flat structure above
  itemId: string;
  catalog: string;
  itemDescription: string;
  itemProps?: T;
}
