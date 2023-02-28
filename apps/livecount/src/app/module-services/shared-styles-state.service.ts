import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedStylesStateService extends StateService {
  isIndustrySelectionEnabled$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isIndustrySelectionEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_LC_DEV_DiffLevelsStyles));
  }
}
