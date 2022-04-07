import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { LicenseFacade } from '@hcworkspace/shared/mep-license/data-access';
import { StateService } from '../../../../../libs/shared/content/distributor/management/feature/src/lib/application-services/state.service';

@Injectable({ providedIn: 'root' })
export class DistributorManagementFeatureStateService extends StateService {
  isRecommendDistributorsEnabled$: Observable<boolean>;

  constructor(licenseFacade: LicenseFacade) {
    super();

    this.isRecommendDistributorsEnabled$ = licenseFacade.featureRecommendDistributor$;
  }
}
