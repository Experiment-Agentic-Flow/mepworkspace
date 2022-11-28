import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class SharedEstimatesDataAccessStateService extends StateService {
  featureBetaTesting$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.featureBetaTesting$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.LC_BetaTesting));
  }
}
