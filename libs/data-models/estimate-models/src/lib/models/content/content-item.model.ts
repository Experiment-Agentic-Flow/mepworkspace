import { Catalog } from '../catalog';
import { ItemMeasureType } from './item-measure-type.enum';

export interface ContentItem {
    catalog: Catalog;
    catalogNumber: string;
    children?: ContentItem[];
    itemDescription: string;
    itemId: string;
    itemType?: string;
    laborHours: number;
    manufacturerName: string;
    materialName?: string;
    measureType: ItemMeasureType;
    priceLaborUnit: number;
    priceLaborUnitMeasure: string;
    size: string;
    unitPrice: number;
    quantity?: number
}
