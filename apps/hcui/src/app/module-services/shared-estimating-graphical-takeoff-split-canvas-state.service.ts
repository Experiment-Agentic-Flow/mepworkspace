import { Injectable } from '@angular/core';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { PrimaryDrawingButtonStateService } from '@hcworkspace/shared/estimating/graphical-takeoff/feature';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingGraphicalTakeoffUiStateService extends PrimaryDrawingButtonStateService {
  isPrimaryDrawingWindowDetachable$ = this.licenseFacade.featurePrimaryDrawingWindow$;

  constructor(
    private licenseFacade: LicenseFacade,
  ) {
    super();
  }
}
