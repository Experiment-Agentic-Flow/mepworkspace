import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/hcui/hcui-license/data-access';
import { StateService } from '@hcworkspace/hcui/content-providers/topaz-component/data-access';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class TopazDataAccessStateService extends StateService {
  isFeatureSplitPriceLaborUnitEnabled$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isFeatureSplitPriceLaborUnitEnabled$ = this.licenseFacade.featureFlagData$.pipe(
      map((featureFlagData) => featureFlagData.TruEst_DEV_PriceLabourUnit)
    );
  }
}
