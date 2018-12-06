import { FittingSizeViewModel } from "@hcworkspace/persist";

export interface FittingDetailCustomer
{
    manufacturerName: string;
    fittingEntryID:  number | null;
    fittingUnitsName: string;
    installType: string;
    longDescription: string;
    materialSchedule: string;
    shortDescription: string;
    materialName: string;
    sizesString: string[];
    sizes: FittingSizeViewModel[];
}