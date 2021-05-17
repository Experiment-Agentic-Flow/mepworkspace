import { Component, OnDestroy } from '@angular/core';
import { CanComponentDeactivate, ConfirmationDialog } from '@hcworkspace/shared/ui';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { PricedItemsComponent } from '../components/priced-items/priced-items.component';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
})
export class SummaryComponent implements OnDestroy, CanComponentDeactivate {
  isNewSummary$: Observable<boolean>;
  isAlive = true;
  isContactsPanelFormChanged = false;
  pricedItemsComponent: PricedItemsComponent;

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
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if(!this.isContactsPanelFormChanged && !this.pricedItemsComponent?.isContactsPanelFormChanged) {
      this.stateService.closeContactsPanel();
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.confirmationDialog.quitCreateConfirmation().then((dialogResult: any) => {
      if (dialogResult) {
        this.stateService.closeContactsPanel();
      }
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  onActivate(componentRef) {
    if(componentRef instanceof PricedItemsComponent){
      this.pricedItemsComponent = componentRef;
    }
  }

  onContactsPanelFormChanged(event) {
    this.isContactsPanelFormChanged = event;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
