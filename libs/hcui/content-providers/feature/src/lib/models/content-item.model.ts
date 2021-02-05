import { Catalog } from "@hcworkspace/data-models/estimate-models";
import { MeasureType } from "./measure-type.enum";

export interface ContentItem {
    catalog: Catalog;
    catalogNumber: string;
    itemDescription: string;
    itemId: string;
    itemType?: string;
    laborHours: number;
    manufacturerName: string;
    materialName?: string;
    measureType: MeasureType;
    priceLaborUnit: number;
    priceLaborUnitMeasure: string;
    size: string;
    unitPrice: number;
}