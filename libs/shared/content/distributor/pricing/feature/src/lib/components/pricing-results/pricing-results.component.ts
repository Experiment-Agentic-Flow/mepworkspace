import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';
import { PricingResultsGridConfig } from './configuration/pricing-results-grid.config';
import { filter, take, takeUntil } from 'rxjs/operators';
import { PricingResultsGridDistributorColumnDefinition } from './configuration/pricing-results-grid-distributor-column-definition';
import { combineLatest, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingResultsRequestOptions } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-pricing-results',
  templateUrl: './pricing-results.component.html',
  styleUrls: ['./pricing-results.component.scss'],
  providers: [
    PricingResultsGridConfig,
    PricingResultsGridColumnDefinition,
    PricingResultsGridDistributorColumnDefinition,
  ],
})
export class PricingResultsComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;

  correlationId$ = this.distributorPricingFacade.correlationId$;

  gridOptions: MEPGridOptions;
  isPriceReceiving = true;
  loaderStopMethodName = 'DistributorPricesReceived';
  isPriceSelectionInProgress = false;
  selectedDistributors: Distributor[];

  private requestOptions: PricingResultsRequestOptions = {
    correlationId: undefined,
    authorizationToken: undefined,
  };
  private unsubscribe = new Subject();

  constructor(
    private gridConfig: PricingResultsGridConfig,
    private distributorPricingFacade: DistributorPricingFacade,
    private stateService: StateService,
    private distributorPricingService: DistributorPricingService
  ) {
    this.distributorPricingFacade.selectedDistributors$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((selectedDistributors) => {
        this.selectedDistributors = selectedDistributors;
        this.gridOptions = this.gridConfig.getGridOptions(selectedDistributors);
        this.setupGridOptions();
      });
  }

  ngOnInit(): void {
    combineLatest([this.correlationId$, this.stateService.sessionToken$])
      .pipe(
        takeUntil(this.unsubscribe),
        filter(([correlationId, accessToken]) => correlationId && accessToken != null)
      )
      .subscribe(([correlationId, sessionToken]) => {
        this.requestOptions.correlationId = correlationId;
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        const pricingResultsDatasource = this.distributorPricingService.getPricingResultsDataSource(
          this.requestOptions
        );
        this.gridOptions.dataSource = pricingResultsDatasource;
      });
  }

  private setupGridOptions() {
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.onCellClick = this.onCellClicked;
  }

  onCloseLoader(isSuccess: Boolean) {
    this.isPriceReceiving = false;

    if (isSuccess) {
      this.mepGrid.dxGrid.instance.refresh();
    }
  }

  onCellClicked = (e) => {
    if (
      e.rowType === 'data' &&
      !this.isPriceSelectionInProgress &&
      this.selectedDistributors.find((x) => x.distributorId === e.column.dataField) != null &&
      e.data.distributors.find((d) => d.distributorId === e.column.dataField).isPriceExists
    ) {
      const id = e.key;
      const selectedDistributorId = e.column.dataField;
      this.isPriceSelectionInProgress = true;
      if (e.data.distributors.find((d) => d.distributorId === selectedDistributorId).isSelected) {
        this.distributorPricingService.clearAcceptedDistributorPrice(id).subscribe((x) => {
          this.mepGrid.dxGrid.instance.refresh();
          this.isPriceSelectionInProgress = false;
        });
      } else {
        this.distributorPricingService.acceptDistributorPrice(id, selectedDistributorId).subscribe((x) => {
          this.mepGrid.dxGrid.instance.refresh();
          this.isPriceSelectionInProgress = false;
        });
      }
    }
  };

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
