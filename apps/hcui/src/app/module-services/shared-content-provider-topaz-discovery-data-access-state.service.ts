import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/provider/topaz/discovery/data-access';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';

@Injectable({ providedIn: 'root' })
export class SharedContentProviderTopazDiscoveryDataAccessStateService extends StateService {
  isSplitPriceLaborEnabled$: Observable<boolean>;

  constructor(private licenseFacade: LicenseFacade) {
    super();
    this.isSplitPriceLaborEnabled$ = this.licenseFacade.featureDevPriceLabourUnit$;
  }
}
