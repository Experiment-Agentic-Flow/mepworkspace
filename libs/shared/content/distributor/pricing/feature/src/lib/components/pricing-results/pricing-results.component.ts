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
import { TranslocoService } from '@ngneat/transloco';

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
  gridOptions: MEPGridOptions;
  private unsubscribe = new Subject();
  isPricingLoaderVisible = true;
  pricingLoaderHeading = this.translocoService.translate('distributorPricing.priceResultsPage.priceLoaderHeader');
  pricingLoaderMessage = this.translocoService.translate('distributorPricing.priceResultsPage.priceLoaderMessage');
  requestOptions: PricingResultsRequestOptions = {
    correlationId: undefined,
    authorizationToken: undefined,
  };
  constructor(
    private gridConfig: PricingResultsGridConfig,
    private distributorPricingFacade: DistributorPricingFacade,
    private stateService: StateService,
    private distributorPricingService: DistributorPricingService,
    private translocoService: TranslocoService
  ) {
    this.distributorPricingFacade.selectedDistributors$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((selectedDistributors) => {
        this.gridOptions = this.gridConfig.getGridOptions(selectedDistributors);
        this.setupGridOptions();
      });
  }

  ngOnInit(): void {
    combineLatest([this.distributorPricingFacade.correlationId$, this.stateService.sessionToken$])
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
        this.isPricingLoaderVisible = false;
      });
  }

  private setupGridOptions() {
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
