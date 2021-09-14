import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map, filter, switchMapTo, takeWhile, withLatestFrom } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {
  estimatesExist$: Observable<boolean> = this.estimatesFacade.loaded$.pipe(
    filter(Boolean),
    switchMapTo(this.estimatesFacade.allEstimates$),
    map(estimates => estimates && estimates.length > 0 && (this.projectId ?? estimates.some(e => e.projectId === this.projectId)))
  );

  loggingOut$: Observable<boolean>;
  alive = true;
  isNewEstimatesFeatureEnabled = false;
  projectId = null;

  constructor(private estimatesFacade: EstimatesFacade,
    private estimateStateService: StateService,
    private route: ActivatedRoute) {
    this.loggingOut$ = estimateStateService.isAuthenticated$;
  }

  ngOnInit() {

    this.route.paramMap.subscribe(pMap => {
      this.projectId = pMap.get('projectId');
    });

    if(!this.projectId) {
      this.estimateStateService.selectedProjectId$.pipe(
        takeWhile(() => this.alive))
      .subscribe((projectId) => {
        this.projectId = projectId;
      });
    }
    else {
      this.estimateStateService.setProjectId(this.projectId);
    }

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
