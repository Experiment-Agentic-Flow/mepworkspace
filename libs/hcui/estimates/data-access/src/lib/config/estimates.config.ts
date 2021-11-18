import { EstimatesConfig } from '@hcworkspace/shared/estimates/data-access';
import { Injectable } from '@angular/core';

@Injectable()
export class HcuiEstimatesConfig extends EstimatesConfig {
  estimateURI: string;
  takeoffV2_URI: string;
}
