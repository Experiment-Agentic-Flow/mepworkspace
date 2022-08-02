import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimates/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class SharedEstimatesDataAccessStateService extends StateService {
  featureBetaTesting$: Observable<boolean>;

  constructor(/*private licenseFacade: LicenseFacade*/) {
    super();
    // this.featureBetaTesting$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.LC_BetaTesting));
    this.featureBetaTesting$ = of(false);
  }
}
