import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { dxDataGridColumn } from 'devextreme/ui/data_grid';
import {
  DistributorPricingFacade,
  DistributorPricingService,
} from '@hcworkspace/shared/content/distributor/pricing/data-access';
import {
  cheapestPriceNotificationOption,
  createExtensionMethods,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { PricingResultsGridColumnDefinition } from './configuration/pricing-results-grid-column-definition';
import { PricingResultsGridConfig } from './configuration/pricing-results-grid.config';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { PricingResultsGridDistributorColumnDefinition } from './configuration/pricing-results-grid-distributor-column-definition';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { PricingResultsRequestOptions } from '@hcworkspace/shared/content/distributor/pricing/model';
import { Distributor } from '@hcworkspace/shared/content/distributor/management/model';
import { Router } from '@angular/router';
import { Breadcrumb } from '@hcworkspace/shared/ui';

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
  private isPriceSelectionInProgress = false;
  selectedDistributors: Distributor[];
  priceSelectedCount$: BehaviorSubject<number> = new BehaviorSubject<number>(0);
  disableGetPricesButton$: Observable<boolean>;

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
    private router: Router
  ) {
    this.distributorPricingFacade.selectedDistributors$
      .pipe(take(1), takeUntil(this.unsubscribe))
      .subscribe((selectedDistributors) => {
        this.gridOptions = this.gridConfig.getGridOptions(selectedDistributors);
        this.setupGridOptions();
      });

    stateService.startingBreadcrumb$.pipe(take(1)).subscribe((routes) => (this.rootRoutes = routes));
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
        this.gridOptions.dataSource = this.distributorPricingService.getPricingResultsDataSource(this.requestOptions);

        //!MW!
        // setTimeout(() => {
        //   this.GenerateRandomPrices();
        //   this.mepGrid.dxGrid.instance.refresh();
        // }, 1000);
      });

    this.disableGetPricesButton$ = this.priceSelectedCount$.asObservable().pipe(map((value) => value <= 0));
  }

  //!MW!
  // private GenerateRandomPrices() {
  //   const items = (this.gridOptions.dataSource as any)._items;
  //   items.forEach((item) => {
  //     item.distributors.forEach((distributor) => {
  //       distributor.distributorPrice = 123;
  //       distributor.uom = 1;
  //       distributor.isPriceExists = true;
  //     });
  //   });
  // }

  private setupGridOptions() {
    this.gridOptions.editing.allowUpdating = false;
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.remoteOperations = true;
    this.gridOptions.scrolling.rowRenderingMode = 'virtual';
    this.gridOptions.scrolling.mode = 'virtual';
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.selection.mode = 'none';
    this.gridOptions.onCellClick = this.onCellClicked;
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
      //loadCellLookupData: this.loadCellLookupData, //!MW!
    });
  }

  private showCellNotification = (cell: { data?: any; column?: dxDataGridColumn }) => {
    const notification = cheapestPriceNotificationOption;
    const thisDistributor = cell.data.distributors.find((d) => d.distributorId === cell.column.dataField);

    //!MW! : Generate random prices
    // if (!thisDistributor.distributorPrice) {
    //   thisDistributor.distributorPrice = 123;
    // }

    let isCheapest = thisDistributor.isPriceExists && thisDistributor.distributorPrice;
    if (isCheapest) {
      const thisDistributorPrice = thisDistributor.distributorPrice / (thisDistributor.uom ? thisDistributor.uom : 1);
      cell.data.distributors.every((distributor) => {
        const price = distributor.distributorPrice / (distributor.uom ? distributor.uom : 1);
        if (distributor.distributorId !== thisDistributor.distributorId && price < thisDistributorPrice) {
          isCheapest = false;
          return false; // Break loop
        }
        return true; // Continue loop
      });
    }
    notification.visible = isCheapest;
    return notification;
  };

  //!MW!
  // loadCellLookupData = (cell: { data?: any; column?: dxDataGridColumn }) => {
  //   console.log('loadCellLookupData...'); //!MW!
  //   console.dir(cell); //!MW!
  //   cell.data.distributors.forEach((distributor) => {
  //     distributor.distributorPrice = 123;
  //   });
  // };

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

  ngOnDestroy(): void {
    this.unsubscribe.next();
  }
}
