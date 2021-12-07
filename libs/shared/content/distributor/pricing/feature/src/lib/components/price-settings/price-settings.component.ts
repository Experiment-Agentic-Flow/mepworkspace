import { Component, OnDestroy, OnInit } from '@angular/core';
import { TranslocoService } from '@ngneat/transloco';
import { createSelectionOptions, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import { PriceSettingsDistributorsGridColumnDefinition } from './configuration/price-settings-distributors-grid-column-defenition';
import { PriceSettingsDistributorsGridConfig } from './configuration/price-settings-distributors-grid.config';
import { StateService } from '../../application-services/state.service';
import { Subject } from 'rxjs';
import { takeUntil, take } from 'rxjs/operators';
import { DistributorPricingFacade } from '@hcworkspace/shared/content/distributor/pricing/data-access';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { Router } from '@angular/router';
import { Distributor, DistributorStatus } from '@hcworkspace/shared/content/distributor/management/model';

@Component({
  selector: 'mep-price-settings',
  templateUrl: './price-settings.component.html',
  styleUrls: ['./price-settings.component.scss'],
  providers: [PriceSettingsDistributorsGridConfig, PriceSettingsDistributorsGridColumnDefinition],
})
export class PriceSettingsComponent implements OnInit, OnDestroy {
  gridOptions: MEPGridOptions;
  isBusy = false;
  selectedDistributors: Distributor[] = [];
  private unsubscribe = new Subject();
  private rootRoutes: Breadcrumb[] = [];

  constructor(
    private translocoService: TranslocoService,
    private router: Router,
    private gridConfig: PriceSettingsDistributorsGridConfig,
    private stateService: StateService,
    private distributorPricingFacade: DistributorPricingFacade
  ) {
    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));
  }

  ngOnInit(): void {
    this.gridOptions = this.setupGridOptions();
    this.setupDataSource();
  }

  private setupDataSource() {
    this.stateService.loadMyDistributors();
    this.stateService.myDistributors$.pipe(takeUntil(this.unsubscribe)).subscribe((myDistributors) => {
      this.gridOptions.dataSource = myDistributors.filter(distributorConnection => distributorConnection.status === DistributorStatus.Approved);
    });
  }

  private setupGridOptions(): MEPGridOptions {
    const options = this.gridConfig.getGridOptions();
    options.loadPanel = { enabled: false };

    options.editing.allowUpdating = false;
    options.scrolling.showScrollbar = 'onHover';
    options.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    options.onSelectionChanged = this.onPickDistributors;

    options.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/sad-faces.svg',
      title: this.translocoService.translateObject('distributorPricing.distributorsGrid.noDataInfographicTitle'),
      message: this.translocoService.translateObject('distributorPricing.distributorsGrid.noDataInfographicMessage'),
      showOnlyOnInitialLoad: false,
    };
    return options;
  }

  onPickDistributors = (event) => {
    this.selectedDistributors = event.selectedRowsData;
  };

  onGetPrices() {
    this.isBusy = true;
    this.distributorPricingFacade.publishDistributors(this.selectedDistributors);

    this.distributorPricingFacade.isPublishDistributorsSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.isBusy = false;
        this.router.navigate([this.stateService.priceResultsRoute]);
      });

    this.distributorPricingFacade.isPublishDistributorsFailure$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.isBusy = false;
      });
  }

  onCancelClick() {
    this.router.navigate([this.rootRoutes[0].path]);
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
