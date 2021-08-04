import { Component, OnDestroy } from '@angular/core';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnDestroy, CanComponentDeactivate {
  isNewSummary$: Observable<boolean>;
  isAlive = true;
  cannotDeactivate = false;
  isNewApplicationNavigationEnabled$: Observable<boolean>;

  constructor(
    private stateService: StateService,
    private confirmationDialog: ConfirmationDialog) {
    //Checking new summary feature flag removed. Estimate version only need
    //Summary is aggregation of takeoff items. Estimate version 2 represents new takeoff and new estimate line item api
    //Summary is populated from new estimate line item api.
    this.isNewSummary$ = stateService.selectedEstimate$.pipe(
      takeWhile(() => this.isAlive),
      filter(selectedEstimate => !!selectedEstimate),
      map((selectedEstimate) => {
        return selectedEstimate.version === 2;
      })
    );
    this.isNewApplicationNavigationEnabled$ = this.stateService.featureNewApplicationNavigation$;
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if(!this.cannotDeactivate) {
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.confirmationDialog.quitCreateConfirmation().afterClosed$.subscribe((dialogResult: any) => {
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  onCanDeactivateChanged(event) {
    this.cannotDeactivate = event;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
