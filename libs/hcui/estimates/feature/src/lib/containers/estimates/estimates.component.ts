import { Component, OnDestroy, OnInit } from '@angular/core';
import { EstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { map, filter, switchMapTo, takeWhile, withLatestFrom } from 'rxjs/operators';
import { combineLatest, Observable } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss']
})
export class EstimatesComponent implements OnInit, OnDestroy {

  loggingOut$: Observable<boolean>;
  alive = true;
  isNewEstimatesFeatureEnabled = false;
  projectId = null;
  estimatesExist = false;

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

      combineLatest([
        this.estimatesFacade.loaded$,
        this.estimatesFacade.allEstimates$,
        this.estimateStateService.featureProjects$,
      ])
        .pipe(
          takeWhile(() => this.alive),
          filter(([loaded, allEstimates, featureProjects]) => loaded === true)
        )
        .subscribe(([loaded, allEstimates, featureProjects]) => {
          this.estimatesExist = allEstimates && allEstimates.length > 0;
          if (featureProjects) {
            this.estimatesExist = allEstimates && allEstimates.length > 0 && (this.projectId ?? allEstimates.some(e => e.projectId === this.projectId));
          }
        });

  }

  ngOnDestroy() {
    this.alive = false;
  }
}
