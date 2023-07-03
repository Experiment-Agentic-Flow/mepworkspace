import { Component, OnDestroy, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { Observable } from 'rxjs';
import { filter, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';

@Component({
  selector: 'mep-dummy-estimates',
  template: `<div>dummy estimate</div>`,
})
export class DummyEstimatesComponent {

}


@Component({
  selector: 'mep-estimates',
  templateUrl: './estimates.component.html',
  styleUrls: ['./estimates.component.scss'],
})
export class EstimatesComponent implements OnInit, OnDestroy {
  alive = true;

  isAuthenticated$: Observable<boolean>;

  projectId = null;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateStateService: StateService,
    private route: ActivatedRoute
  ) {
    this.isAuthenticated$ = estimateStateService.isAuthenticated$;
  }

  ngOnInit() {
    this.route.paramMap.subscribe((pMap) => {
      this.projectId = pMap.get('projectId');
    });

    if (!this.projectId) {
      this.estimateStateService.selectedProjectId$.pipe(takeWhile(() => this.alive)).subscribe((projectId) => {
        this.projectId = projectId;
      });
    } else {
      this.estimateStateService.setProjectId(this.projectId);
    }

    this.estimatesFacade.loaded$
      .pipe(
        takeWhile(() => this.alive),
        filter((loaded) => loaded),
        withLatestFrom(this.estimatesFacade.allEstimates$)
      )
      .subscribe(([, allEstimates]) => {
        const estimateIdList = allEstimates.map((a) => a.id);
        this.estimatesFacade.loadThumbNails(estimateIdList);
      });

    this.estimatesFacade.clearSelectedEstimate();
  }

  ngOnDestroy() {
    this.alive = false;
  }
}
