import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/canvas-framework/feature';

@Injectable({
  providedIn: 'root',
})
export class SharedCanvasFrameworkFeatureStateService extends StateService {
  constructor() {
    super();
  }
}
