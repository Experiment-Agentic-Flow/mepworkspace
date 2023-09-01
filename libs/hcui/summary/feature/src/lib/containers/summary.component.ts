import { Component, OnDestroy } from '@angular/core';
import { CanComponentDeactivate } from '@hcworkspace/shared/utilities/routing';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { Observable, Subject } from 'rxjs';
import { filter, map, takeWhile } from 'rxjs/operators';
import { StateService, SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.scss'],
})
export class SummaryComponent implements OnDestroy, CanComponentDeactivate {
  isAlive = true;
  cannotDeactivate = false;
  showBreadcrumbs$: Observable<boolean>;

  constructor(private summaryFacade: SummaryFacade, stateService: StateService, private dialogService: MepDialogService) {
   this.showBreadcrumbs$ = stateService.featureDevBreadcrumbs$;
  }

  onEmptyValueChanged(property: keyof EstimateLineItem) {
    switch (property) {
      case 'netPrice':
      case 'labor':
      case 'discountMultiplier':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onQuoteContactFormChanged(event) {
    this.cannotDeactivate = event;
  }

  canDeactivate(): boolean | Observable<boolean> | Promise<boolean> {
    if (!this.cannotDeactivate) {
      return true;
    }
    const navigateAway$: Subject<boolean> = new Subject<boolean>();
    this.dialogService.quitCreatingConfirmation().afterClosed$.subscribe((dialogResult: any) => {
      navigateAway$.next(dialogResult);
    });
    return navigateAway$;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
  }
}
