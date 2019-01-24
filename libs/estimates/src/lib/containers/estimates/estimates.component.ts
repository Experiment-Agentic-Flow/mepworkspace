import { Component, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { map, withLatestFrom, filter, tap, switchMapTo, take } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent {
  
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$.pipe(take(1))),
    map((estimates) => estimates.length > 0)
  );

  constructor(private estimatesFacade: EstimatesFacade) {
  }
}
