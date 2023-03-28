import { Injectable, Pipe } from '@angular/core';
import { StateService } from '@hcworkspace/hcui/estimates/data-access';
import { of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class EstimatesDataAccessStateService extends StateService {
  isShowV1Estimates$ = of(false);

  constructor() {
    super();
  }
}
