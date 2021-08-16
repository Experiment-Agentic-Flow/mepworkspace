import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map, filter, switchMapTo, takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';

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

  loggingOut$: Observable<boolean>;
  alive = true;
  isNewEstimatesFeatureEnabled = false;

  constructor(private estimatesFacade: EstimatesFacade, private estimateStateService: StateService) {
    this.loggingOut$ = estimateStateService.isAuthenticated$;
  }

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

      this.estimateStateService.featureFlagData$.pipe(takeWhile(() => this.alive)).subscribe((data) => {
         this.isNewEstimatesFeatureEnabled  = data.TruEst_NewEstimates;
      });

  }

  ngOnDestroy() {
    this.alive = false;
  }
}
