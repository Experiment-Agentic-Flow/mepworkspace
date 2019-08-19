import { Component } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { map, filter, switchMapTo, take } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent {
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$),
    map((estimates) => 
    estimates && estimates.length > 0
    )
  );

  constructor(private estimatesFacade: EstimatesFacade) {
  }
}
