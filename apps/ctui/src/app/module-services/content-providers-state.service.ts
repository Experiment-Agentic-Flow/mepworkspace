import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {

  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.isSplitPriceLaborEnabled$ = licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_DEV_PriceLabourUnit));
  }
}
