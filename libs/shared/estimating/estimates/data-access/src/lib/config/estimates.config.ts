import { Injectable } from '@angular/core';
import { Feature } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable()
export class EstimatesConfig {
  estimateDataURI: string;
  estimateDataURIV2: string;
  drawingsURI: string;
  systemURI: string;
  applicationId: string;
  licenseFeatures?: Feature[];
}
