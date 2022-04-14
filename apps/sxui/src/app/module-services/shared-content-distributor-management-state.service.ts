import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license-v3/data-access';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  isRecommendDistributorsEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();

    this.isRecommendDistributorsEnabled$ = of(false); //licenseFacade.featureRecommendDistributor$;
  }
}
