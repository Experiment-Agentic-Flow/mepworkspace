import { Component } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
})
export class SummaryComponent {
  showNewSummary$: Observable<boolean>;

  constructor(stateService: StateService) {
    //Checking new summary feature flag removed. Estimate version only need
    //Summary is aggregation of takeoff items. Estimate version 2 represents new takeoff and new estimate line item api
    //Summary is populated from new estimate line item api.
    this.showNewSummary$ = stateService.selectedEstimate$.pipe(
      map((selectedEstimate) => selectedEstimate.version === 2)
    );
  }
}
