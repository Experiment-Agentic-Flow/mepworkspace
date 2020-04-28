import { FittingSizeViewModel } from "./fittingDetail-model";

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