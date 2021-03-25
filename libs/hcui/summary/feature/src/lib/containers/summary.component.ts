import { Component, OnDestroy } from '@angular/core';
import { Observable } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
})
export class SummaryComponent implements OnDestroy {
  isNewSummary$: Observable<boolean>;
  isAlive = true;

  constructor(stateService: StateService) {
    //Checking new summary feature flag removed. Estimate version only need
    //Summary is aggregation of takeoff items. Estimate version 2 represents new takeoff and new estimate line item api
    //Summary is populated from new estimate line item api.
    this.isNewSummary$ = stateService.selectedEstimate$.pipe(
      takeWhile(() => this.isAlive),
      filter(selectedEstimate => !!selectedEstimate),
      map((selectedEstimate) => {
        return selectedEstimate.version === 2;
      })
    );
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
