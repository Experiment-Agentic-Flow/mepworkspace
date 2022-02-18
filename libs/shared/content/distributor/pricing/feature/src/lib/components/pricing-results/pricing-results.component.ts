import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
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
import { filter, map, take, takeUntil, switchMap } from 'rxjs/operators';
import { PricingResultsGridDistributorColumnDefinition } from './configuration/pricing-results-grid-distributor-column-definition';
import { BehaviorSubject, combineLatest, Observable, of, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingResultsRequestOptions } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/ui';
import { defaultCustomButtonToolbarItem, MEPToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { NumberTypes, TranslocoLocaleService } from '@ngneat/transloco-locale';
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
  selectedDistributors: Distributor[];
  priceSelectedCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  disableGetPricesButton$: Observable<boolean>;
  priceAvailableItemsCount: number;
  isGridLoadPanelDisabled = true;

  private isPriceSelectionInProgress = false;
  private requestOptions: PricingResultsRequestOptions = {
    correlationId: undefined,
    authorizationToken: undefined,
  };
  private unsubscribe = new Subject();
  private rootRoutes: Breadcrumb[] = [];

  constructor(
    private gridConfig: PricingResultsGridConfig,
    private distributorPricingFacade: DistributorPricingFacade,
    private stateService: StateService,
    private distributorPricingService: DistributorPricingService,
    private router: Router,
    private translocoService: TranslocoService,
    private pricingResultsGridColumnDefinition: PricingResultsGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService
  ) {
    this.distributorPricingFacade.selectedDistributors$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((selectedDistributors) => {
        this.selectedDistributors = selectedDistributors;
        this.gridOptions = this.gridConfig.getGridOptions(selectedDistributors);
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
    combineLatest([this.correlationId$, this.stateService.sessionToken$])
      .pipe(
        takeUntil(this.unsubscribe),
        filter(([correlationId, accessToken]) => correlationId && accessToken != null)
      )
      .subscribe(([correlationId, sessionToken]) => {
        this.requestOptions.correlationId = correlationId;
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        this.gridOptions.dataSource = this.distributorPricingService.getPricingResultsDataSource(this.requestOptions);
      });

    this.disableGetPricesButton$ = this.priceSelectedCount$.asObservable().pipe(map((value) => value <= 0));
  }

  private setupGridOptions() {
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.filterRow = this.setupFilterRow();
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.onCellClick = this.onCellClicked;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: of(false),
        id: 'select-lowest-price-button',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('distributorPricing.priceResultsPage.selectLowestPrice'),
        itemClicked: (_: any) => {
          this.onSelectLowestPrice();
        },
      },
    ];
    this.gridOptions.extensionMethods = createExtensionMethods({ showCellNotification: this.showCellNotification });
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
          alignByColumn: true,
          showInColumn: this.pricingResultsGridColumnDefinition.acceptedPrice.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
        {
          column: this.pricingResultsGridColumnDefinition.budget.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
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
        alignByColumn: true,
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

  private setupFilterRow() {
    return {
      visible: true,
      resetOperationText: this.translocoService.translate('newSummary.grid.options.reset'),
      operationDescriptions: {
        between: this.translocoService.translate('newSummary.grid.options.between'),
        contains: this.translocoService.translate('newSummary.grid.options.contains'),
        endsWith: this.translocoService.translate('newSummary.grid.options.endsWith'),
        equal: this.translocoService.translate('newSummary.grid.options.equals'),
        greaterThan: this.translocoService.translate('newSummary.grid.options.greaterThan'),
        greaterThanOrEqual: this.translocoService.translate('newSummary.grid.options.greaterThanOrEqual'),
        lessThan: this.translocoService.translate('newSummary.grid.options.lessThan'),
        lessThanOrEqual: this.translocoService.translate('newSummary.grid.options.lessThanOrEqual'),
        notContains: this.translocoService.translate('newSummary.grid.options.notContains'),
        notEqual: this.translocoService.translate('newSummary.grid.options.notEquals'),
        startsWith: this.translocoService.translate('newSummary.grid.options.startsWith'),
      },
    };
  }

  private showCellNotification = (cell: { data?: any; column?: dxDataGridColumn }) => {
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

  onPricingStatusHidden(isSuccess: boolean) {
    if (isSuccess) {
      this.isGridLoadPanelDisabled = false;
      this.mepGrid.dxGrid.instance.refresh();
      this.setPriceAvailableItemsCount();
    }
  }

  onCellClicked = (e) => {
    if (
      e.rowType === 'data' &&
      !this.isPriceSelectionInProgress &&
      e.data.distributors.find((d) => d.distributorId === e.column.dataField)?.isPriceExists
    ) {
      const id = e.key;
      const selectedDistributorId = e.column.dataField;
      this.isPriceSelectionInProgress = true;
      let acceptedPriceSelectionChange$: Observable<boolean>;

      const distributorSelected = e.data.distributors.find((d) => d.distributorId === selectedDistributorId).isSelected;

      if (distributorSelected) {
        this.priceSelectedCount$.next(this.priceSelectedCount$.value - 1);
      } else {
        if (!e.data.distributors.find((d) => d.isSelected)) {
          this.priceSelectedCount$.next(this.priceSelectedCount$.value + 1);
        }
      }

      acceptedPriceSelectionChange$ = distributorSelected
        ? this.distributorPricingService.clearAcceptedDistributorPrice(id)
        : this.distributorPricingService.acceptDistributorPrice(id, selectedDistributorId);

      acceptedPriceSelectionChange$.subscribe((_) => {
        this.mepGrid.dxGrid.instance.refresh();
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
      .pipe(
        take(1),
        takeUntil(this.unsubscribe),
        map((action) => action.payload)
      )
      .subscribe((selectedPricesCount) => {
        this.mepGrid.dxGrid.instance.refresh();
        this.isPriceSelectionInProgress = false;
        this.priceSelectedCount$.next(selectedPricesCount);
      });
  }

  private setPriceAvailableItemsCount() {
    this.correlationId$
      .pipe(
        switchMap((correlationId) => this.distributorPricingService.getPriceAvailableItemsCount(correlationId)),
        take(1)
      )
      .subscribe((totalCount) => (this.priceAvailableItemsCount = totalCount));
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
