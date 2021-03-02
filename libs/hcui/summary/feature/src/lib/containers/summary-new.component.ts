import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Catalog, EstimateLineItem } from '@hcworkspace/data-models/estimate-models';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { SummaryFacade } from '@hcworkspace/hcui/summary/data-access';
import { combineLatest } from 'rxjs';
import { takeWhile } from 'rxjs/operators';
import { StateService } from '../application-services/state.service';
import { SummaryGridComponent } from '../components/summary-grid/summary-grid.component';
import { SummaryHeaderComponent } from '../components/summary-header/summary-header.component';
import { PriceUpdateService } from '../services/price-update.service';

@Component({
  selector: 'mep-summary-new',
  templateUrl: './summary-new.component.html',
  styleUrls: ['./summary-new.component.scss'],
})
export class SummaryNewComponent implements OnInit, OnDestroy {
  @ViewChild(SummaryGridComponent, { static: true }) summaryGrid: SummaryGridComponent;
  @ViewChild(SummaryHeaderComponent, { static: true }) header: SummaryHeaderComponent;

  private isAlive = true;

  constructor(
    private summaryFacade: SummaryFacade,
    private stateService: StateService,
    private priceUpdateService: PriceUpdateService
  ) {}

  ngOnInit() {
    this.summaryFacade.loadSummaryNotifications();

    combineLatest([this.stateService.contentViewType$, this.stateService.selectedEstimateId$])
      .pipe(takeWhile(() => this.isAlive))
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

  onEmptyValueChange(property: keyof EstimateLineItem) {
    switch (property) {
      case 'netPrice':
      case 'labor':
        this.summaryFacade.loadSummaryNotifications();
    }
  }

  onDownloadBom() {
    this.summaryGrid.downloadBom();
  }

  onRecordsCountChanged(e) {
    this.header.disableDownloadBomButton = e === null || e === 0;
  }

  ngOnDestroy() {
    this.isAlive = false;
  }
}
