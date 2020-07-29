import { FittingSizeViewModel } from "./fitting-size-view.model";

export interface FittingDetailCustomer
{
    manufacturerName: string;
    fittingEntryID:  string;
    fittingUnitsName: string;
    installType: string;
    longDescription: string;
    materialSchedule: string;
    shortDescription: string;
    materialName: string;
    sizesString: string[];
    sizes: FittingSizeViewModel[];
}