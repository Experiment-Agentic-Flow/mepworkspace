import { Component, OnDestroy, OnInit } from '@angular/core';
import { Observable, combineLatest, takeWhile } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
})
export class AllEstimatesComponent implements OnInit, OnDestroy {
  isAuthenticated$: Observable<boolean>;
  
  private alive = true;
  private userId: string;
  private featureDuplicateEstimate: boolean;

  constructor(private estimatesFacade: HcuiEstimatesFacade, private estimateStateService: StateService) {
    this.isAuthenticated$ = this.estimateStateService.isAuthenticated$;
  }

  ngOnInit(): void {
    combineLatest([this.estimateStateService.userId$, this.estimateStateService.featureFlagData$])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([userId, ffData]) => {
        this.userId = userId;
        this.featureDuplicateEstimate = ffData.TruEst_DEV_DuplicateEstimate;

        if (this.featureDuplicateEstimate) {
          this.estimatesFacade.duplicateEstimateHubConnection(userId);
        }
      });
  }

  ngOnDestroy() {
    if (this.featureDuplicateEstimate) {
      this.estimatesFacade.disconnectDuplicateEstimateHub(this.userId);
    }
    this.alive = false;
  }
}
