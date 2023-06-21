import { Injectable } from '@angular/core';
import { StateService } from '@hcworkspace/shared/estimating/automate-takeoff/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { Observable, of } from 'rxjs';
import { MockService } from '../services/mock.service';

@Injectable({
  providedIn: 'root',
})
export class SharedQuickcountFeatureStateService extends StateService {
  activeDrawing$: Observable<Drawing>;

  constructor(private mockService: MockService) {
    super();

    this.activeDrawing$ = of(this.mockService.loadDrawings()[0]);
  }
}
