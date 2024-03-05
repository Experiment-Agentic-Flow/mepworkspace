import { Injectable } from '@angular/core';
import { Feature } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable()
export class EstimatesConfig {
  applicationId: string;
  licenseFeatures?: Feature[];
}
