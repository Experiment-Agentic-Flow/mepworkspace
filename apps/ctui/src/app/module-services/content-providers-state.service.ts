import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/ctui/content-providers/feature';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ContentProvidersStateService extends StateService {

  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();
    this.isSplitPriceLaborEnabled$ = licenseFacade.featureDevPriceLabourUnit$;
  }
}
