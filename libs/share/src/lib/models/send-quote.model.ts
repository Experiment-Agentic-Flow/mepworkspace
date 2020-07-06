import { VendorInfo } from "./vendor-info.model";
import { TakeoffSummary } from "libs/summary/src/lib/models/takeoff-summary.model";
import { PhysicalDrawing } from "@hcworkspace/data-models/estimate-models";
import { Estimate } from '@hcworkspace/hcui/estimates/data-access';
import { Drawing } from "@hcworkspace/drawings";


export interface MantaEmailRequest
    {
        vendors: VendorInfo[],
        //toAddress: string;
        //toName: string;
        fromAddress: string;
        fromName: string;
        subject: string;
        textContent: string;
        htmlContent: string;
        estimateName: string;
        tenantName: string;
        attachments: AttachedFile[];
        summaryView: TakeoffSummary; //request for quote grid rows
        id: string;//guid estimateid
        estimateId: string; //end user defined value
        dueDate: Date;
        estimate: Estimate;
        drawings: Drawing[];  
    }

    export class MantaEmailRequestModel implements MantaEmailRequest {
        vendors: VendorInfo[];
        //toAddress: string;
        //toName: string;
        fromAddress: string;
        fromName: string;
        subject: string;
        textContent: string;
        htmlContent: string;
        estimateName: string;
        tenantName: string;
        attachments: AttachedFile[];
        summaryView: TakeoffSummary;
        id: string;
        estimateId: string;
        dueDate: Date;
        estimate: Estimate;
        drawings: Drawing[];
    }

export interface AttachedFile
{
    fileName: string;
    fileData: string;
}

 