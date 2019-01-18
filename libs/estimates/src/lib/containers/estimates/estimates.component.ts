import { Component, OnDestroy } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { map, takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnDestroy {
  alive = true;
  
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    withLatestFrom(this.estimatesFacade.allEstimates$)).pipe(
      map(([loaded, estimates]) => {
        return loaded && estimates.length > 0;
      })
    )

  constructor(private estimatesFacade: EstimatesFacade) {
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
