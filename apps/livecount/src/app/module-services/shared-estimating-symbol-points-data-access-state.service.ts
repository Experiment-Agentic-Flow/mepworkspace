import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class SharedEstimatingSymbolPointsDataAccessStateService extends StateService {
  enableCustomSymbolPointsFeature$ = this.licenseFacade.featureFlagData$.pipe(
    map((data) => data.TruEst_LC_CustomSymbolPoints)
  );

  constructor(private licenseFacade: LicenseFacade) {
    super();
  }
}
