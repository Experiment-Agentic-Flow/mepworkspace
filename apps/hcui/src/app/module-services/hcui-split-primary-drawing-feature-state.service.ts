import { Injectable } from '@angular/core';
import { PrimaryDrawingStateService } from '@hcworkspace/hcui/split-primary-drawing/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitPrimaryDrawingFeatureStateService extends PrimaryDrawingStateService {
  isPrimaryDrawingDetachable$ = this.licenseFacade.featureSplitPrimaryDrawing$;

  constructor(private licenseFacade: LicenseFacade) {
    super();
  }
}
