import { Component, OnDestroy, OnInit } from '@angular/core';
import { AuthFacade } from '@hcworkspace/persist';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map, filter, switchMapTo, takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable } from 'rxjs';
@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$),
    map(estimates => estimates && estimates.length > 0)
  );

  loggingOut$: Observable<boolean> = this.authFacade.isAuthenticated$;
  alive = true;

  constructor(private estimatesFacade: EstimatesFacade, private authFacade: AuthFacade) {}
  ngOnInit() {
    this.estimatesFacade.loaded$
      .pipe(
        takeWhile(() => this.alive),
        filter(loaded => loaded),
        withLatestFrom(this.estimatesFacade.allEstimates$)
      ).subscribe(([, allEstimates]) => {
        const estimateIdList = allEstimates.map(a => a.id);
        this.estimatesFacade.fetchThumbNails(estimateIdList);
      });
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
