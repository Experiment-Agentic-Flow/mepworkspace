export interface FittingDetail
{
    manufacturerName: string;
    fittingEntryID: number | null;
    fittingUnitsName: string;
    installType: string;
    longDescription: string;
    materialSchedule: string;
    shortDescription: string;
    materialName: string;
    sizesString: string[];
    sizes: FittingSizeViewModel[];
}

export interface FittingSizeViewModel
{
    nominalSize: string;
    nominalSizeDN: string;
    orderNumber: string;
    weightImperial: number | null;
    weightMetric: number | null;
    decimalSizes: number | null[];
    sizeID: number | null;
    stdLaborID: number | null;
    stdLaborHours: number | null;
    decSizes: FittingDataDecimalSizeViewModel[];
}

export interface FittingDataDecimalSizeViewModel
{
    widthOrDiameter: number | null;
    depthOrZero: number | null;
}
