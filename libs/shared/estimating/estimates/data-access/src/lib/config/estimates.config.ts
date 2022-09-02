import { Injectable } from '@angular/core';
import { Feature } from '@hcworkspace/shared/mep-license-v3/model';

@Injectable()
export class EstimatesConfig {
  estimateDataURI: string;
  drawingsURI: string;
  systemURI: string;
  applicationId: string;
  licenseFeatures?: Feature[];
}
