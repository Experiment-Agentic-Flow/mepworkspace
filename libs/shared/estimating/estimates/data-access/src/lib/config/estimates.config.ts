import { InjectionToken } from '@angular/core';
import { Injectable } from '@angular/core';
import { Feature } from '@hcworkspace/shared/platform/mep-license/model';

@Injectable()
export class EstimatesConfig {
  copyJobOrchestratorURI: InjectionToken<string>;
  estimateDataURI: string;
  estimateDataURIV2: string;
  drawingsURI: string;
  applicationId: string;
  licenseFeatures?: Feature[];
}
