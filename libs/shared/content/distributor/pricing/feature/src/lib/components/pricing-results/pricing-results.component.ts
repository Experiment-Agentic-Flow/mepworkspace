import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';
import { PricingResultsGridConfig } from './configuration/pricing-results-grid.config';
import { take, takeUntil } from 'rxjs/operators';
import { PricingResultsGridDistributorColumnDefinition } from './configuration/pricing-results-grid-distributor-column-definition';
import { Subject } from 'rxjs';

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

  constructor(
    private gridConfig: PricingResultsGridConfig,
    private distributorPricingFacade: DistributorPricingFacade
  ) {}

  ngOnInit(): void {
    this.distributorPricingFacade.selectedDistributors$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((selectedDistributors) => {
        this.gridOptions = this.gridConfig.getGridOptions(selectedDistributors);
        this.setupGridOptions();
        this.gridOptions.dataSource = [];
      });
  }

  private setupGridOptions() {
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
