
import { Component, OnInit, OnDestroy, Input } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/persist';
import { takeWhile, withLatestFrom, map } from 'rxjs/operators';
import { Observable } from 'rxjs';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent {
  
  estimatesExist$: Observable<boolean> = this.estimatesFacade.allEstimates$.pipe(map(estimates => estimates.length > 0));

  constructor(private estimatesFacade: EstimatesFacade) {

    // //so we don't overwrite
    // this.estimatesFacade.loaded$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimatesFacade.allEstimates$))
    // .subscribe(([isLoaded, allEstimates]) => {
    //   if (!isLoaded) {
    //     this.estimatesFacade.loadAll();
    //   }
    // });
  }

}
