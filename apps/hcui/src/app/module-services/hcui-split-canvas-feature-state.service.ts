import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PrimaryDrawingButtonStateService } from '@hcworkspace/hcui/split-canvas/feature';

@Injectable({
  providedIn: 'root',
})
export class HcuiSplitCanvasFeatureStateService extends PrimaryDrawingButtonStateService {
  isPrimaryDrawingWindowDetachable$ = this.licenseFacade.featurePrimaryDrawingWindow$;

  constructor(
    private licenseFacade: LicenseFacade,
  ) {
    super();
  }
}
