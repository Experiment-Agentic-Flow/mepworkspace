import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/viconext/qty-takeoff/feature';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  mockEstimateId = '094c1af3-93f6-4f3b-9b00-e88e7e0f111a';
  selectedEstimateId$: Observable<string> = of(this.mockEstimateId); // Hardcoded for now;

  constructor() {
    super();
  }
}
