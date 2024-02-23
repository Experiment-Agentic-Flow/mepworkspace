import { Injectable } from '@angular/core';
import { Feature } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable()
export class EstimatesConfig {
  estimateDataURI: string;
  estimateDataURIV2: string;
  applicationId: string;
  licenseFeatures?: Feature[];
}
