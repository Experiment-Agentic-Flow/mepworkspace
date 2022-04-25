import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/content/distributor/management/feature';

@Injectable({ providedIn: 'root' })
export class SharedContentDistributorManagementStateService extends StateService {
  isRecommendDistributorsEnabled$: Observable<boolean>;

  constructor() {
    super();

    this.isRecommendDistributorsEnabled$ = of(false);
  }
}
