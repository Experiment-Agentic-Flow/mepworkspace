import { Component, OnInit, ViewChild, OnDestroy, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { BomService } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomRequestOptions } from '@hcworkspace/sxui/procurement-projects/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { IdentifierSource, PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import {
  createScrollOptions,
  createSelectionOptions,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { BehaviorSubject, of, Subject } from 'rxjs';
import { filter, map, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { BomGridColumnDefinition } from './configuration/bom-item-grid-column-definition';
import { BomItemGridConfig } from './configuration/bom-item-grid.config';

@Component({
  selector: 'mep-sxui-bom-item-grid',
  templateUrl: './bom-item-grid.component.html',
  styleUrls: ['./bom-item-grid.component.scss'],
  providers: [BomItemGridConfig, BomGridColumnDefinition],
})
export class BomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() bomId: string;
  private applicationId = 'mep'; // Need to inject this as a token
  requestOptions: BomRequestOptions = {
    bomId: undefined,
    authorizationToken: undefined,
  };
  gridOptions: MEPGridOptions;
  selectedRows$ = new BehaviorSubject<any[]>([]);
  private unsubscribe$ = new Subject();
  isBusy = false;

  constructor(
    private gridConfig: BomItemGridConfig,
    private bomGridColumnDefinition: BomGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private router: Router,
    private stateService: StateService,
    private toastService: ToastService,
    private bomService: BomService
  ) {}

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupToolbarOptions();

    this.stateService.sessionToken$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((accessToken) => accessToken != null)
      )
      .subscribe((sessionToken) => {
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        this.requestOptions.bomId = this.bomId;
        const dataSourceConfig = this.bomService.getDataSourceConfiguration(this.requestOptions);
        this.gridOptions.dataSource = dataSourceConfig.dataSource;
      });
  }

  setupGridOptions(): void {
    this.gridOptions = this.gridConfig.getGridOptions();
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.width = '100%';
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.summary = this.setupGroupingTotals();
    this.gridOptions.grouping.autoExpandAll = true;
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnPicker = true;

    // event handlers
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
  }

  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      // get prices button
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-get-supplier-prices',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.pricing.getPrice'),
        itemClicked: () => {
          this.onGetPricesClicked();
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.filter((item) => item.catalog !== Catalog.Custom).length > 0
                  ? this.translocoService.translate('procurementProjects.projectDetails.bomGrid.pricing.getPrice')
                  : 'procurementProjects.projectDetails.bomGrid.pricing.selectToGetPrice'
              )
            )
          ),
        disableItem$: this.selectedRows$
          .asObservable()
          .pipe(map((rows) => !(rows.filter((item) => item.catalog !== Catalog.Custom).length > 0))),
      },
      //order button
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-open-order-page',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('procurementProjects.projectDetails.bomGrid.orderButton.text'),
        itemClicked: () => {
          this.onOrderButtonClicked();
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.filter((item) => item.catalog !== Catalog.Custom).length > 0
                  ? this.translocoService.translate('procurementProjects.projectDetails.bomGrid.orderButton.text')
                  : 'procurementProjects.projectDetails.bomGrid.orderButton.tooltip'
              )
            )
          ),
        disableItem$: this.selectedRows$
          .asObservable()
          .pipe(map((rows) => !(rows.filter((item) => item.catalog !== Catalog.Custom).length > 0))),
      },
    ];
  }

  private setupGroupingTotals() {
    return {
      groupItems: [
        {
          column: this.bomGridColumnDefinition.requiredQuantity.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.bomGridColumnDefinition.requiredQuantity.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 2, 2),
        },
        {
          column: this.bomGridColumnDefinition.orderedQuantity.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.bomGridColumnDefinition.orderedQuantity.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 2, 2),
        },
        {
          column: this.bomGridColumnDefinition.outstandingQuantity.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.bomGridColumnDefinition.outstandingQuantity.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 2, 2),
        },
      ],
    };
  }

  private localizeNumber = (value: number, minimumFractionDigits: number, maximumFractionDigits: number) =>
    this.translocoLocaleService.localizeNumber(value, 'decimal', undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });

  private onSelectionChanged = (event) => {
    this.selectedRows$.next(event.selectedRowsData || []);
  };

  private onGetPricesClicked() {
    this.isBusy = true;
    this.stateService.publishItemsForDistributorPricing(
      this.applicationId,
      this.bomId,
      this.selectedRows$.value.filter((item) => item.catalog !== Catalog.Custom).map(this.mapDistributorPricingItem)
    );

    this.stateService.isPublishItemsForDistributorPricingSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.router.navigate(['/pricing']);
      });

    this.stateService.isPublishItemsForDistributorPricingFailure$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.isBusy = false;
        this.toastService.error(
          this.translocoService.translate(
            'procurementProjects.projectDetails.bomGrid.pricing.getPriceRequestFailedMessage'
          )
        );
      });
  }

  onOrderButtonClicked(url: string = '') {
    window.open(url, '_blank');
  }

  private mapDistributorPricingItem(item): PricingItem {
    const pricingItem: PricingItem = {
      itemDescription: item.itemDescription,
      quantity: item.requiredQuantity,
      size: item.sizeString,
      uom: item.uom,
      budget: item.estimatePrice,
      identifier: item.itemId,
      source: undefined,
    };
    switch (item.catalog) {
      case Catalog.Luckins:
        pricingItem.source = IdentifierSource.LUCKINS;
        break;
      case Catalog.BuildingData:
        pricingItem.source = IdentifierSource.BUILDINGDATA;
        break;
      default:
        pricingItem.source = IdentifierSource.TOPAZID;
    }
    return pricingItem;
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
