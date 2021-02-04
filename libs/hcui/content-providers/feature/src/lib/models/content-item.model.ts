import { Catalog } from "@hcworkspace/data-models/estimate-models";
import { MeasureType } from "./measure-type.enum";

export interface ContentItem {
    catalog: Catalog;
    catalogNumber: string;
    itemDescription: string;
    itemId: string;
    itemType?: string;
    laborHours: number | string;
    manufacturerName: string;
    materialName?: string;
    measureType: MeasureType;
    parentId?: string;
    priceLaborUnit: string;
    size: string;
    unitPrice: number;
}