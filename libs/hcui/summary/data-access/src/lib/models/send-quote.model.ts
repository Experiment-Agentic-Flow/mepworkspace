import { VendorInfo } from './vendor-info.model';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';

export interface MantaEmailRequest {
  vendors: VendorInfo[];
  fromAddress: string;
  fromName: string;
  subject: string;
  textContent: string;
  htmlContent: string;
  estimateName: string;
  tenantName: string;
  attachments: AttachedFile[];
  id: string; //guid estimateid
  estimateId: string; //end user defined value
  dueDate: Date;
  estimate: Estimate;
  drawings: Drawing[];
}

export class MantaEmailRequestModel implements MantaEmailRequest {
  vendors: VendorInfo[];
  fromAddress: string;
  fromName: string;
  subject: string;
  textContent: string;
  htmlContent: string;
  estimateName: string;
  tenantName: string;
  attachments: AttachedFile[];
  id: string;
  estimateId: string;
  dueDate: Date;
  estimate: Estimate;
  drawings: Drawing[];
}

export interface AttachedFile {
  fileName: string;
  fileData: string;
}
