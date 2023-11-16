import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { Column } from 'devextreme/ui/data_grid';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import {
  createExtensionMethods,
  createMEPCellNotification,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';
import { PricingResultsGridConfig } from './configuration/pricing-results-grid.config';
import { filter, take, takeUntil, switchMap } from 'rxjs/operators';
import { PricingResultsGridDistributorColumnDefinition } from './configuration/pricing-results-grid-distributor-column-definition';
import { combineLatest, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { AcceptDistributorPriceRequest, PricingResultsRequestOptions } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/user-interface/mep-navigation-breadcrumbs';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { NumberTypes, TranslocoLocaleService } from '@ngneat/transloco-locale';
import DataSource from 'devextreme/data/data_source';
import cloneDeep from 'lodash/cloneDeep';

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
  pricingRequestId$ = this.distributorPricingFacade.pricingRequestId$;
  gridOptions: MEPGridOptions;
  selectedDistributors: Distributor[];
  availablePriceItemsCount = 0;
  selectedPriceItemsCount = 0;
  isGridLoadPanelDisabled = true;
  isGridRefreshing = false;
  isDistributorStockVisible: boolean;
  isCurrencySymbolVisible: boolean;
  noDistributorPricingFound = false;
  displayAlternatesItems = false;
  dataSourceChangedCount = 0;

  private isPriceSelectionInProgress = false;
  private requestOptions: PricingResultsRequestOptions = {
    pricingRequestId: undefined,
    authorizationToken: undefined,
  };
  private unsubscribe = new Subject();
  private rootRoutes: Breadcrumb[] = [];

  constructor(
    private gridConfig: PricingResultsGridConfig,
    private distributorPricingFacade: DistributorPricingFacade,
    private stateService: StateService,
    private dialogService: MepDialogService,
    private distributorPricingService: DistributorPricingService,
    private router: Router,
    private translocoService: TranslocoService,
    private pricingResultsGridColumnDefinition: PricingResultsGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService
  ) {
    combineLatest([this.distributorPricingFacade.selectedDistributors$, this.stateService.isDistributorStockVisible$, this.distributorPricingFacade.displayAlternatesItems$])
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(([selectedDistributors, isDistributorStockVisible, displayAlternatesItems]) => {
        this.isDistributorStockVisible = isDistributorStockVisible;
        this.displayAlternatesItems = displayAlternatesItems;
        this.selectedDistributors = cloneDeep(selectedDistributors);
        this.gridOptions = this.gridConfig.getGridOptions(this.selectedDistributors, this.isDistributorStockVisible);
        this.setupGridOptions();
      });

    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));
  }

  private localizeNumber = (
    value: any,
    type: NumberTypes,
    minimumFractionDigits: number,
    maximumFractionDigits: number
  ) => {
    return this.translocoLocaleService.localizeNumber(value, type, undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  };

  ngOnInit(): void {
    combineLatest([this.pricingRequestId$, this.stateService.sessionToken$])
      .pipe(
        takeUntil(this.unsubscribe),
        filter(([pricingRequestId, accessToken]) => pricingRequestId && accessToken != null)
      )
      .subscribe(([pricingRequestId, sessionToken]) => {
        this.requestOptions.pricingRequestId = pricingRequestId;
        this.requestOptions.authorizationToken = sessionToken.accessToken;

        this.gridOptions.dataSource = this.distributorPricingService.getPricingResultsDataSource(this.requestOptions);
        this.gridOptions.dataSource.on('changed', (_) => {

        const dataSourceItems = (this.gridOptions.dataSource as DataSource).items();
        const hasDistributorWithPrice = (items) => {
          return items.some(item =>
            item.distributors && item.distributors.some(distributor => distributor.distributorTotalPrice !== 0)
          );
        };

        //ensure that the items are flattened. the items are grouped when asking for alternates
        const items: any[] = dataSourceItems.some( x => x.items) ? dataSourceItems.reduce((tempItems: any[], obj) => {
          return tempItems.concat(obj.items);
        }, []) : dataSourceItems;

        this.noDistributorPricingFound = !hasDistributorWithPrice(items);

        this.dataSourceChangedCount++;

        this.mepGrid?.dxGrid?.instance.endUpdate();
        this.isGridRefreshing = false;

        if(this.noDistributorPricingFound && this.dataSourceChangedCount === 2) {
          const dialogOptions = createDialogOptions({
            title: this.translocoService.translate(`distributorPricing.priceResultsPage.noDistributorPricingFound`),
            primaryButtonText: this.translocoService.translate(`distributorPricing.priceResultsPage.ok`),
            dialogWidth: '400px'
          });

          const result = this.dialogService.customDialog(dialogOptions);
          result.afterClosed$.pipe(take(1)).subscribe((dialogResult) => {
            if (dialogResult) {
              this.router.navigate([this.rootRoutes[0].path]);
            }
          });
        }
      });
    });
  }

  private setupGridOptions() {
    this.gridOptions.renderAsync = true;
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.onCellClick = this.onCellClicked;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: of(false),
        id: 'selectLowestPriceButton',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('distributorPricing.priceResultsPage.selectLowestPrice'),
        itemClicked: (_: any) => {
          this.onSelectLowestPrice();
        },
      },
    ];

    this.gridOptions.extensionMethods = createExtensionMethods({ showCellNotification: this.showCellNotification });

    if(!this.displayAlternatesItems) {
      this.gridOptions.columns = this.gridOptions.columns.filter(x=>x.dataField !== this.gridConfig.columnDefinitions.groupAlternate.dataField)
    }

    this.gridOptions.summary = this.setupPricingResultsTotals();
  }

  private setupPricingResultsTotals() {
    const summaryConfig = {
      totalsLabelText: this.translocoService.translate('distributorPricing.priceResultsPage.totals'),
      groupItems: [
        {
          column: this.pricingResultsGridColumnDefinition.acceptedPrice.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          showInColumn: this.pricingResultsGridColumnDefinition.acceptedPrice.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
        {
          column: this.pricingResultsGridColumnDefinition.budget.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          showInColumn: this.pricingResultsGridColumnDefinition.budget.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
      ],
      totalItems: [
        {
          column: this.pricingResultsGridColumnDefinition.acceptedPrice.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
        {
          column: this.pricingResultsGridColumnDefinition.budget.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
      ],
    };

    this.selectedDistributors.forEach((distributor) => {
      summaryConfig.groupItems.push({
        column: distributor.distributorId,
        summaryType: 'distributorPricesSum',
        showInGroupFooter: false,
        showInColumn: distributor.distributorId,
        customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
      });

      summaryConfig.totalItems.push({
        column: distributor.distributorId,
        summaryType: 'distributorPricesSum',
        customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
      });
    });
    return summaryConfig;
  }

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    const notification = createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: 'assets/shared/images/lowest-price.svg',
    });
    const distributor = cell.data.distributors.find((d) => d.distributorId === cell.column.dataField);

    if (distributor.isPriceExists && distributor.distributorTotalPrice === cell.data.lowestPrice) {
      notification.visible = true;
      notification.tooltip = this.translocoService.translateObject('distributorPricing.priceResultsGrid.lowestPrice');
    }
    return notification;
  };

  onPricingStatusHidden(e: { isSuccess: boolean; isFinal: boolean }) {
    if (e.isSuccess) {
      this.isGridLoadPanelDisabled = false;
      this.refreshGrid();
      this.setSelectedPriceItemsCount();
    }
  }

  onCellClicked = (e) => {
    if (
      e.rowType === 'data' &&
      !this.isPriceSelectionInProgress &&
      !this.isGridRefreshing &&
      e.data.distributors.find((d) => d.distributorId === e.column.dataField)?.isPriceExists
    ) {
      this.isPriceSelectionInProgress = true;
      const isAlternate = e.data.isAlternate;
      const pricingLineId = isAlternate ? e.data.parentId : e.key;
      const selectedDistributorId = e.column.dataField;

      const distributorSelected = e.data.distributors.find((d) => d.distributorId === selectedDistributorId).isSelected;

      const acceptDistributorPriceRequest = {
        id: pricingLineId,
        distributorId: selectedDistributorId,
        isAlternate: isAlternate
      } as AcceptDistributorPriceRequest;

      const acceptedPriceSelectionChange$ = distributorSelected
        ? this.distributorPricingService.clearAcceptedDistributorPrice(pricingLineId, isAlternate)
        : this.distributorPricingService.acceptDistributorPrice(acceptDistributorPriceRequest);

      acceptedPriceSelectionChange$.pipe(takeUntil(this.unsubscribe)).subscribe((_) => {
        this.refreshGrid();
        this.setSelectedPriceItemsCount();
        this.isPriceSelectionInProgress = false;
      });
    }
  };

  onApplySelections() {
    this.distributorPricingFacade.applyPricingSelections();

    this.distributorPricingFacade.isApplyPricingSelectionsSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe(() => {
        this.router.navigate([this.rootRoutes[0].path]);
      });
  }

  onSelectLowestPrice() {
    if (this.isPriceSelectionInProgress) {
      return;
    }

    this.isPriceSelectionInProgress = true;
    this.distributorPricingFacade.selectLowestPrice();

    this.distributorPricingFacade.isSelectLowestPriceSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((_) => {
        this.refreshGrid();
        this.isPriceSelectionInProgress = false;
        this.setSelectedPriceItemsCount();
      });
  }

  private setSelectedPriceItemsCount() {
    this.pricingRequestId$
      .pipe(
        switchMap((pricingRequestId) => this.distributorPricingService.getSelectedPriceItemsCount(pricingRequestId)),
        take(1)
      )
      .subscribe((count) => {
        this.availablePriceItemsCount = count.availablePriceItemsCount;
        this.selectedPriceItemsCount = count.selectedPriceItemsCount;
      });
  }

  private refreshGrid() {
    // Cells specifying a custom cell template are causing issue when system load is extremely high and a refresh is requested.
    // Specifically the dxGrid cell renderer appears to try and continuously render the cells which results in the load spinner
    // to appear and the application freezes. This continues until some internal mechanism is exhausted.
    //
    // Using beginUpdate() the renderer will not attempt to render the cells until we explicitly call endUpdate(), which we do when
    // the datsource changed event fires. We could have used the refresh with changesOnly to optimize the refresh if not for
    // the dynamic columns which would not update due to their data being loaded via a lookup i.e the backing data
    // has not "changed"
    //
    // Seperating the loading and rendering stages appears to resolve this somewhat bizarre issue, which needs some further investigation
    // and will be carried out as part of: https://jira.trimble.tools/browse/HON-15723
    this.isGridRefreshing = true;
    this.mepGrid?.dxGrid?.instance.refresh();
    (this.gridOptions.dataSource as DataSource).reload();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
