import { FittingDetail, Fitting } from "@hcworkspace/persist";

export interface SystemViewModel
{
    id: string;
    context: string;
    publish: boolean;
    estimateId: string;
    name: string;
    color: string;
    uom: string;
    createdDate: Date | string | null;
    modifiedDate: Date | string | null;
    delete: boolean;
    jobItem: boolean;
}

export interface Hardware
    {
        id: string;
        fittingDetail: FittingDetail;
        fittingMetaData: Fitting;
        createdDate: Date | string | null;
    }

export interface PickListViewModel
    {
        id: string;
        context: string;
        name: string;
        used: boolean;
        imageBase64: string;
        estimateId: string;
        parts: Hardware[];
        systems: string[];
        createdDate: Date | string | null;
        modifiedDate: Date | string | null;
        jobItem: boolean;
    }

    export interface CustomSizeData
    {
        laborHours: number;
        unitPrice: number;
        itemId: string;
        size: string;
    }
