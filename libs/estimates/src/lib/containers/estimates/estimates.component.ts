import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade, AuthFacade } from '@hcworkspace/persist';
import { map, filter, switchMapTo, takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable} from 'rxjs';
import { Estimate } from '@hcworkspace/data-models/estimate-models';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$),
    map((estimates) =>
      estimates && estimates.length > 0
    )
  );

  loggingOut$: Observable<boolean> = this.authFacade.isAuthenticated$;
  allEstimatesCopy: Estimate[];
  alive = true;

  constructor(private estimatesFacade: EstimatesFacade, private authFacade: AuthFacade) {
  }
  ngOnInit() {
    this.estimatesFacade.allEstimates$.pipe(takeWhile(() => this.alive), withLatestFrom(this.estimatesFacade.loaded$))
      .subscribe(([allEstimates, loaded]) => {
        if (loaded) {
          this.allEstimatesCopy = [...allEstimates]
          this.allEstimatesCopy.sort((a, b) => {
            return a.createdDate === b.createdDate ? 0 : a.createdDate > b.createdDate ? -1 : 1;
          })
        }
      });

      this.estimatesFacade.loaded$.pipe(
        takeWhile(() => this.alive),
        filter(loaded => loaded),
        withLatestFrom(this.estimatesFacade.allEstimates$),
      ).subscribe( ([, allEstimates]) => {
        const estimateIdList = allEstimates.map(a => a.id);
        this.estimatesFacade.fetchThumbNails(estimateIdList);
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
