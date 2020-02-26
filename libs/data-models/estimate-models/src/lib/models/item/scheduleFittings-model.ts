export interface ScheduleFittings
{
    id: string;
    name: string;
    path: string;

    fittings: Fitting[];
}

export interface Fitting
{
    fittingEntryId: string;
    fittingIDNumber: string;
    longDescription: string;
    imageBase64: string;
}


export interface FittingCatalog
{
    fittingEntryId: string;
    fittingIDNumber: string;
    longDescription: string;
    imageBase64: string;
    addToCatalog: boolean;
    removeFromCatalog: boolean;
}