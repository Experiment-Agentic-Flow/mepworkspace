import { Component, DestroyRef, OnDestroy, OnInit } from '@angular/core';
import { Observable, combineLatest } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { HcuiEstimatesFacade } from '@hcworkspace/hcui/estimates/data-access';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';

@Component({
  selector: 'mep-all-estimates',
  templateUrl: './all-estimates.component.html',
  styleUrls: ['./all-estimates.component.scss'],
})
export class AllEstimatesComponent implements OnInit, OnDestroy, CanComponentDeactivate {
  isAuthenticated$: Observable<boolean>;

  private userId: string;
  private featureDuplicateEstimate: boolean;
  isOnManageEstimate = false;

  constructor(
    private estimatesFacade: HcuiEstimatesFacade,
    private estimateStateService: StateService,
    private destroyRef: DestroyRef
  ) {
    this.isAuthenticated$ = this.estimateStateService.isAuthenticated$;
  }

  ngOnInit(): void {
    combineLatest([this.estimateStateService.userId$, this.estimateStateService.featureFlagData$])
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(([userId, ffData]) => {
        this.userId = userId;
        this.featureDuplicateEstimate = ffData.TruEst_DEV_DuplicateEstimate;

        if (this.featureDuplicateEstimate) {
          this.estimatesFacade.duplicateEstimateHubConnection(userId);
        }
      });

    this.estimatesFacade.isOnManageEstimate$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((isOnManageEstimate) => {
        this.isOnManageEstimate = isOnManageEstimate;
      });
  }

  canDeactivate(): boolean {
    return !this.isOnManageEstimate;
  }

  ngOnDestroy() {
    if (this.featureDuplicateEstimate) {
      this.estimatesFacade.disconnectDuplicateEstimateHub(this.userId);
    }
  }
}
