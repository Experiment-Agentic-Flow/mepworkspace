import { Injectable } from "@angular/core";
import { EstimatesConfig } from '@hcworkspace/shared/estimates/data-access';
@Injectable()
export class EcuiEstimatesConfig /* extends EstimatesConfig */{
  estimateURI: string;
  takeoffURI: string;
  batchTakeoffURI: string;
  estimateTotalsURI: string;
  estimateItemURI: string;
  estimateDataURI: string;
  drawingsURI: string;
  systemURI: string;
  applicationId: string;
}
