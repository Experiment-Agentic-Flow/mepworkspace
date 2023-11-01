import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/annotation-styles/feature';
import { EMPTY } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class SharedStylesFeatureStateService extends StateService {
  selectedEstimate$ = EMPTY;

  constructor() {
    super();
  }
}
