import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { Subject } from 'rxjs';
import { take } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { EstimateLineItem } from '@hcworkspace/takeoff/estimate/model';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss'],
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @Output() canDeactivateChanged = new EventEmitter<any>();

  private unsubscribe$ = new Subject();
  featureDevBreadcrumbs: boolean;

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService  ) {}

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();
    this.stateService.featureDevBreadcrumbs$
      .pipe(take(1))
      .subscribe((featureDevBreadcrumbs) => (this.featureDevBreadcrumbs = featureDevBreadcrumbs));

    /* Removed code for checking price update on HON-14981*/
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
    this.canDeactivateChanged.emit(event);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
