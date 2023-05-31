import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  isIndustrySelectionEnabled$: Observable<boolean>;
  estimateId$: Observable<string>;

  constructor() {
    super();
    this.isIndustrySelectionEnabled$ = of(false);
    this.estimateId$ = of("676f2833-434f-49f4-81d9-3537c34a69e5");
  }
}
