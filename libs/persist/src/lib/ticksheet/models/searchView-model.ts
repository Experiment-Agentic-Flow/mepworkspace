
export interface SearchViewModel
{
    data: SearchResultsViewModel[];
}

export interface SearchResultsViewModel
{
    manufacturerName: string;
    fittingUnitsName: string;
    installType: string;
    longDescription: string;
    materialName: string;
    fittingEntryID: number;
    fittingIDNumber: string;
    productLine: string;
    product: string;
    base64Image: string;
    textMatchScore: number;   
}
