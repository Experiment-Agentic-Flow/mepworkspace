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
    this.estimateId$ = of("");
  }
}
