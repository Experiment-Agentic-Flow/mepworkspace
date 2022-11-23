import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class CtuiContentProvidersStateService extends StateService {

  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isSplitPriceLaborEnabled$ = this.licenseFacade.featureFlagData$.pipe(map((data) => data.TruEst_DEV_PriceLabourUnit));
  }
}
