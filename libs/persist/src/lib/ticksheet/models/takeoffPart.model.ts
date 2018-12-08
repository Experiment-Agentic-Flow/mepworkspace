export interface TakeoffPartView
    {
        fittingEntryId: number | null;
        longDescription: string;
        shortDescription: string;
        materialName: string;
        installType: string;
        isPipe: boolean;
        sizes: string[];
    }