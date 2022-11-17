import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { StateService } from '@hcworkspace/shared/estimating/estimates/data-access';
import { AptrinsicService } from '@hcworkspace/shared/gainsight/data-access';

@Injectable({ providedIn: 'root' })
export class SharedEstimatesDataAccessStateService extends StateService {
  featureBetaTesting$: Observable<boolean>;
  aptrinsicService: AptrinsicService;

  constructor() {
    super();
    this.featureBetaTesting$ = of(false);
  }
}
