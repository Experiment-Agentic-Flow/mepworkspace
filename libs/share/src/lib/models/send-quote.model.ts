import { VendorInfo } from "./vendor-info.model";
import { TakeoffSummary } from "libs/summary/src/lib/models/takeoff-summary.model";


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
        //attachedFiles: File[];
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
        //attachedFiles: File[];
    }

export interface AttachedFile
{
    fileName: string;
    fileData: string;
}

 