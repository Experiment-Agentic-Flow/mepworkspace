import { Component, EventEmitter, OnDestroy, OnInit, Output } from '@angular/core';
import { combineLatest, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { PriceUpdateService } from '../services/price-update.service';
import { EstimateLineItem } from '@hcworkspace/hcui/estimate-takeoff/model';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss'],
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @Output() canDeactivateChanged = new EventEmitter<any>();

  private unsubscribe$ = new Subject();

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private priceUpdateService: PriceUpdateService
  ) {}

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();

    combineLatest([this.stateService.contentViewType$, this.stateService.selectedEstimateId$])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([contentViewType, selectedEstimateId]) => {
        let catalogs = [];

        switch (contentViewType) {
          case ContentViewType.UK:
            catalogs = [Catalog.Luckins];
            break;
          case ContentViewType.Swiss:
            catalogs = [Catalog.LuckinsIGH];
            break;
        }

        this.priceUpdateService.checkForPriceUpdate(selectedEstimateId, catalogs);
      });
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
