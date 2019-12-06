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
        summary: TakeoffSummary; //request for quote grid rows
        id: string;//guid estimateid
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
        summary: TakeoffSummary;
        id: string;
    }

export interface AttachedFile
{
    fileName: string;
    fileData: string;
}

 