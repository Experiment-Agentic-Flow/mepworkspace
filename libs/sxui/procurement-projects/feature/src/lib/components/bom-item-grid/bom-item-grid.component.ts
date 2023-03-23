import { ofType } from '@ngrx/effects';
import { Component, OnInit, ViewChild, OnDestroy, Output, EventEmitter, Input } from '@angular/core';
import { Router } from '@angular/router';
import { BomService, SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import { BomLineModel, BomModel, BomRequestOptions, PriceOrigin } from '@hcworkspace/sxui/procurement-projects/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { IdentifierSource, PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import {
  createExtensionMethods,
  createMEPCellNotification,
  createScrollOptions,
  createSelectionOptions,
  MEPGridComponent,
  MEPGridOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { defaultCustomButtonToolbarItem } from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { TranslocoLocaleService } from '@ngneat/transloco-locale';
import { BehaviorSubject, merge, Subject } from 'rxjs';
import { filter, map, mapTo, take, takeUntil } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { BomGridColumnDefinition } from './configuration/bom-item-grid-column-definition';
import { BomItemGridConfig } from './configuration/bom-item-grid.config';
import { Column } from 'devextreme/ui/data_grid';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { CreateOrderLineViewModel, ErpSync, ProjectInfo } from '@hcworkspace/sxui/orders/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BomOrderCalculationService } from '../../services/bom-order-calculation.service';
import { Actions } from '@ngrx/effects';

@Component({
  selector: 'mep-sxui-bom-item-grid',
  templateUrl: './bom-item-grid.component.html',
  styleUrls: ['./bom-item-grid.component.scss'],
  providers: [BomItemGridConfig, BomGridColumnDefinition],
})
export class BomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @Input() selectedBom: BomModel;

  @Output() createOrdersSuccess = new EventEmitter<string[]>();
  @Output() createOrdersFailure = new EventEmitter();

  private readonly bomGridTranslationKey = 'procurementProjects.projectDetails.bomGrid';
  private readonly hideColumnValuesOnGrouping = [
    this.bomGridColumnDefinition.orderedQuantity.dataField,
    this.bomGridColumnDefinition.requiredQuantity.dataField,
    this.bomGridColumnDefinition.outstandingQuantity.dataField,
  ];
  private applicationName = this.stateService.applicationName;
  private selectedProject: ProjectResponse;

  requestOptions: BomRequestOptions = {
    bomId: undefined,
    authorizationToken: undefined,
  };
  gridOptions: MEPGridOptions;
  selectedRows$ = new BehaviorSubject<any[]>([]);
  private unsubscribe$ = new Subject();
  isBusy = false;
  isGridLoadPanelDisabled = true;
  private orderDialogContent: 'noSupplierSet' | 'someSupplierNotSet' = 'someSupplierNotSet';
  isDigitalOrdersEnabled: boolean;
  projectInfo: ProjectInfo;

  constructor(
    private gridConfig: BomItemGridConfig,
    private bomGridColumnDefinition: BomGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private router: Router,
    private stateService: StateService,
    private toastService: ToastService,
    private bomService: BomService,
    private projectsFacade: SxuiProjectsFacade,
    private dialogService: MepDialogService,
    private bomOrderCalculationService: BomOrderCalculationService,
    private actions$: Actions
  ) {

    this.projectsFacade.selectedProject$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedProject) => (this.selectedProject = selectedProject));

    this.stateService.isDigitalOrdersEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      this.isDigitalOrdersEnabled = enabled;
    });
  }

  ngOnInit(): void {
    this.setupGridOptions();
    this.setupToolbarOptions();

    this.stateService.projectInfo$.pipe(takeUntil(this.unsubscribe$)).subscribe((response) => {
      this.projectInfo = response;
    });

    this.stateService.sessionToken$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((accessToken) => accessToken != null)
      )
      .subscribe((sessionToken) => {
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        this.requestOptions.bomId = this.selectedBom.id;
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
    this.gridOptions.toolbarOptions.showColumnGrouping = true;

    this.gridOptions.extensionMethods = createExtensionMethods({ showCellNotification: this.showCellNotification });

    // event handlers
    this.gridOptions.onRowPrepared = this.onRowPrepared.bind(this);
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.grouping.onGroupingSelectionChanged = () => {
      this.mepGrid.dxGrid.instance.columnOption(
        this.bomGridColumnDefinition.componentId.dataField,
        'groupIndex',
        this.bomGridColumnDefinition.componentId.groupIndex
      );
    };
  }

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    const notification = createMEPCellNotification({
      iconMode: 'image',
      iconImageUrl: 'assets/shared/images/user-cell-notification.svg',
    });
    if (
      cell.column.dataField === this.bomGridColumnDefinition.supplierPrice.dataField &&
      cell.data.priceOrigin === PriceOrigin.UserDefined
    ) {
      notification.visible = true;
      notification.tooltip = this.translocoService.translateObject(
        'procurementProjects.projectDetails.bomGrid.pricing.userDefinedPriceTooltip'
      );
    }
    return notification;
  };

  onPricingStatusHidden(e: { isSuccess: boolean; isFinal: boolean }) {
    if (e.isSuccess && !e.isFinal) return;

    this.isGridLoadPanelDisabled = false;

    if (e.isSuccess) {
      this.toastService.success(
        `${this.translocoService.translate(
          'procurementProjects.projectDetails.bomGrid.pricing.priceUpdateSuccessMessage'
        )}`
      );
      this.reloadGridData();
    } else {
      this.toastService.error(
        `${this.translocoService.translate(
          'procurementProjects.projectDetails.bomGrid.pricing.priceUpdateFailedMessage'
        )}`
      );
    }
  }

  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-get-supplier-prices',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate(`${this.bomGridTranslationKey}.pricing.getPrice`),
        itemClicked: () => {
          this.onGetPricesClicked();
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.filter((item) => item.catalog !== Catalog.Custom).length > 0
                  ? `${this.bomGridTranslationKey}.pricing.getPrice`
                  : `${this.bomGridTranslationKey}.pricing.selectToGetPrice`
              )
            )
          ),
        disableItem$: this.selectedRows$
          .asObservable()
          .pipe(map((rows) => !(rows.filter((item) => item.catalog !== Catalog.Custom).length > 0))),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-open-order-page',
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate(`${this.bomGridTranslationKey}.orderButton.text`),
        itemClicked: () => {
          this.checkSuppliersName();
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.filter((row) => !!row.supplierName?.trim()).length > 0
                  ? `${this.bomGridTranslationKey}.orderButton.text`
                  : `${this.bomGridTranslationKey}.orderButton.tooltip`
              )
            )
          ),
        disableItem$: this.selectedRows$.pipe(
          map((rows) => rows.filter((row) => !!row.supplierName?.trim() && !!row.supplierId).length === 0)
        ),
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
      this.applicationName,
      this.selectedBom.id,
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
          this.translocoService.translate(`${this.bomGridTranslationKey}.pricing.getPriceRequestFailedMessage`)
        );
      });
  }

  private createOrder(items: CreateOrderLineViewModel[]) {
    this.isBusy = true;
    this.stateService.createOrders({
      projectId:  this.projectInfo.id ?? this.selectedProject.id,
      projectName: this.projectInfo.name ?? this.selectedProject.name,
      bomId: this.selectedBom.id,
      bomName: this.selectedBom.name,
      items: items,
      erpSync: new ErpSync(),
      applicationName: this.selectedBom.applicationName
    });

    this.stateService.isCreateOrdersSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(({ orderIds }) => {
      this.isBusy = false;
      this.createOrdersSuccess.emit(orderIds);
    });

    this.stateService.isCreateOrdersFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.createOrdersFailure.emit();
    });
  }

  getIsDigitalOrder() {
    let isDigital: boolean
    let items: CreateOrderLineViewModel[] = [];
    let isOnCache = true;

    this.selectedRows$.value.filter((row) => !!row.supplierName?.trim() && !!row.supplierId).map((row) => {
      let erpRegistration = JSON.parse(sessionStorage.getItem('erpRegistration'));

      if(erpRegistration?.supplierId === row.supplierId) {
        isDigital = erpRegistration.isDigital;
        items.push(this.createItem(row, isDigital));
      } else {
        isOnCache = false;
        this.hasErpRegistrations(row.supplierId).pipe(takeUntil(this.unsubscribe$)).subscribe((result) => {
          isDigital = (result && this.isDigitalOrdersEnabled);
          let erpRegistration = { supplierId: row.supplierId, isDigital: isDigital };
          sessionStorage.setItem('erpRegistration', JSON.stringify(erpRegistration));
          items.push(this.createItem(row, isDigital));

          if(items.length > 0){
            this.createOrder(items);
          }
        });
      }
    });

    if(isOnCache){
      this.createOrder(items);
    }
  }

  hasErpRegistrations(supplierId: string) {
    this.projectsFacade.loadErpRegistrations(supplierId, 'PurchaseOrder');

    const success$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsSuccess), mapTo(true));
    const error$ = this.actions$.pipe(ofType(SxuiProjectsActions.loadErpRegistrationsFailure), mapTo(false));

    return merge(success$, error$).pipe(take(1));
  }

  createItem(row: any, isDigital: boolean) {
    return <CreateOrderLineViewModel>{
      bomLineId: row.id,
      catalogNumber: row.catalogNumber,
      componentId: row.componentId,
      currency: 'USD',
      description: row.description,
      manufacturer: row.manufacturerName,
      quantity: this.bomOrderCalculationService.calculateOutstandingQuantity(row),
      size: row.size,
      supplierId: row.supplierId,
      supplierName: row.supplierName,
      unitPrice: row.unitPrice,
      uomQuantity: row.priceQuantity,
      isDigital: isDigital,
      costCode: row.costCode
    }
  }

  private checkSuppliersName() {
    const missingSupplierName = this.selectedRows$.value
      .map((row) => row.supplierName?.trim())
      .some((supplierName) => !supplierName);

    const missingSupplierId = this.selectedRows$.value
      .map((row) => row.supplierId)
      .some((supplierId) => !supplierId);

    if (!missingSupplierName && !missingSupplierId) {
      this.getIsDigitalOrder();
      return;
    }

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.title.${this.orderDialogContent}`),
      message: this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.message.${this.orderDialogContent}`),
      primaryButtonText: this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.continue`),
      secondaryButtonText: this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.cancel`),
      dialogWidth: '307px',
    });

    const result = this.dialogService.customDialog(dialogOptions);

    result.afterClosed$.subscribe((result: boolean) => {
      if (result) {
        this.getIsDigitalOrder();
      }
    });
  }

  private mapDistributorPricingItem(item: BomLineModel): PricingItem {
    const pricingItem: PricingItem = {
      itemDescription: item.description,
      quantity: item.requiredQuantity,
      size: null,
      uom: item.priceQuantity,
      budget: item.sourcePrice,
      identifier: item.componentId,
      source: undefined,
      componentInstanceId: item.id,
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

  private reloadGridData() {
    this.mepGrid.dxGrid?.instance.refresh(true);
  }

  private onRowPrepared(event: {
    rowType: string;
    columns: Column[];
    groupIndex: number;
    rowElement: any;
    cells: any[];
  }) {
    if (event.rowType === 'group') {
      const itemIdGroupIndex = event.columns.find(
        (column) => column.dataField === this.bomGridColumnDefinition.componentId.dataField
      ).groupIndex;
      if (event.groupIndex !== itemIdGroupIndex) {
        event.cells.forEach((cell, index) => {
          if (!!cell.column.dataField && this.hideColumnValuesOnGrouping.indexOf(cell.column.dataField) > -1) {
            event.rowElement.cells[index].style.visibility = 'hidden';
          }
        });
      }
    }
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }
}
