import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/livecount/quantity-takeoff/feature';
import { Observable, of } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class QuantityTakeoffFeatureStateService extends StateService {
  
  constructor() {
    super();
  }
}
