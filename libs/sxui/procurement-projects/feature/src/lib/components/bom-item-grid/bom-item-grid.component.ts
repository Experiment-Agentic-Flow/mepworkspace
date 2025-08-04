import { Actions, ofType } from '@ngrx/effects';
import { Component, EventEmitter, Input, OnDestroy, OnInit, Output, TemplateRef, ViewChild } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { SxuiProjectsActions, SxuiProjectsFacade } from '@hcworkspace/sxui/procurement-projects/data-access';
import {
  BomItemDeleteModalEnum,
  BomLineResponse,
  BomModel,
  CrossReference,
  GetBomLinesRequest,
  SourceEnum,
  UpdateBomLineRequest,
  RefreshItemPriceView,
  RefreshItemPricesRequest
} from '@hcworkspace/sxui/procurement-projects/model';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { IdentifierSource, PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import {
  createScrollOptions,
  createSelectionOptions,
  MEPGridComponent,
  MEPGridOptions
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultEditToolbarItem
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@jsverse/transloco';
import { TranslocoLocaleService } from '@jsverse/transloco-locale';
import { BehaviorSubject, combineLatest, merge, Observable, of, Subject } from 'rxjs';
import { filter, map, mapTo, skip, switchMap, take, takeUntil, takeWhile } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { BomGridColumnDefinition } from './configuration/bom-item-grid-column-definition';
import { BomItemGridConfig } from './configuration/bom-item-grid.config';
import { Column } from 'devextreme/ui/data_grid';
import { ProjectResponse } from '@hcworkspace/shared/platform/projects/model';
import { CreateOrderLineViewModel, PhaseTypeEnum } from '@hcworkspace/sxui/orders/model';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { BomOrderCalculationService } from '../../services/bom-order-calculation.service';
import { GENERAL_CONSTANTS, Url } from '../../assets/constants/create-bom-constants';
import { OrdersFacade } from '@hcworkspace/sxui/orders/data-access';

@Component({
  selector: 'mep-sxui-bom-item-grid',
  templateUrl: './bom-item-grid.component.html',
  styleUrls: ['./bom-item-grid.component.scss'],
  providers: [BomItemGridConfig, BomGridColumnDefinition],
  standalone: false
})
export class BomItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('showItemsSelected', { static: true }) showItemsSelected: TemplateRef<any>;
  @ViewChild('divider', { static: true }) divider: TemplateRef<any>;
  @ViewChild('moreActionsMenu', { static: true }) moreActionsMenu: TemplateRef<any>;
  @ViewChild('addItemsButton', { static: true }) addItemsButton: TemplateRef<any>;
  @Input() selectedBom: BomModel;

  @Output() createOrdersSuccess = new EventEmitter<string[]>();
  @Output() createOrdersFailure = new EventEmitter();
  gridOptions: MEPGridOptions;
  selectedRows$ = new BehaviorSubject<any[]>([]);
  isDigitalOrdersEnabled: boolean;
  phaseType: string;
  readonly bomGridTranslationKey = 'procurementProjects.projectDetails.bomGrid';
  private readonly hideColumnValuesOnGrouping = [
    this.bomGridColumnDefinition.orderedQuantity.dataField,
    this.bomGridColumnDefinition.requiredQuantity.dataField,
    this.bomGridColumnDefinition.outstandingQuantity.dataField,
  ];
  private applicationName = this.stateService.applicationName;
  selectedProject: ProjectResponse;
  private unsubscribe$ = new Subject<void>();
  isBusy = false;
  isGridLoadPanelDisabled = true;
  displayEditDialog = false;
  displayCopyDialog = false;
  selectedBomLinesCount : number;
  private orderDialogContent: 'noSupplierSet' | 'someSupplierNotSet' = 'someSupplierNotSet';
  private canDeleteBomLines: BomItemDeleteModalEnum = BomItemDeleteModalEnum.Forbidden;
  assignProjectPopupVisible: boolean = false;
  manageProjectPopupVisible: boolean = false;
  isActionsMenuDisabled : boolean = true;

  constructor(
    private gridConfig: BomItemGridConfig,
    private bomGridColumnDefinition: BomGridColumnDefinition,
    private translocoLocaleService: TranslocoLocaleService,
    private translocoService: TranslocoService,
    private router: Router,
    private stateService: StateService,
    private toastService: ToastService,
    private projectsFacade: SxuiProjectsFacade,
    private dialogService: MepDialogService,
    private bomOrderCalculationService: BomOrderCalculationService,
    private actions$: Actions,
    private route: ActivatedRoute,
    private ordersFacade: OrdersFacade
  ) {
    this.projectsFacade.selectedProject$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((selectedProject) => (this.selectedProject = selectedProject));

    this.stateService.isDigitalOrdersEnabled$.pipe(takeUntil(this.unsubscribe$)).subscribe((enabled) => {
      this.isDigitalOrdersEnabled = enabled;
    });
  }

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const id = params['bomId'];
      this.setupComponent(id);
    });
  }

  setupComponent(bomId) {
    this.setupGridOptions();
    this.setupToolbarOptions();

    this.loadAllBomLines(bomId).then((bomLines) => {
      this.gridOptions.dataSource = this.mapResponse(bomLines);
    });

    this.projectsFacade.isLoadBomLinesSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((_) => {
      this.isBusy = false;
    });

    this.projectsFacade.isLoadBomLinesFailure$.pipe(take(1)).subscribe((_) => {
      this.toastService.error(
        this.translocoService.translateObject('procurementProjects.loadBomLinesFailure'),
        null,
        1000
      );
      this.isBusy = false;
    });

    let route = this.router.url;
    let previousRoute = { route: route };
    sessionStorage.setItem('previousRoute', JSON.stringify(previousRoute));

    this.setCanDeleteBomLines();
    if (!this.selectedBom.projectId) {
      this.setAssignProjectPopupVisible(true);
    }
  }

  setAssignProjectPopupVisible(value: boolean) {
    this.assignProjectPopupVisible = value;
  }

  setManageProjectPopupVisible(value: boolean) {
    this.manageProjectPopupVisible = value;
  }

  openPreviousPopup() {
    this.setManageProjectPopupVisible(false);
    this.setAssignProjectPopupVisible(true);
  }

  async loadAllBomLines(bomId: string): Promise<BomLineResponse[]> {
    this.isBusy = true;
    let bomLines: BomLineResponse[] = [];

    const response = await this.loadBomLinesByBomId(bomId);
    bomLines = [...response.bomLines];

    for (let index = 2; index <= response.totalPages; index++) {
      this.isBusy = true;
      const nextPageResponse = await this.loadBomLinesByBomId(bomId, index);
      bomLines = bomLines.concat(nextPageResponse.bomLines);
    }

    return bomLines;
  }

  async loadBomLinesByBomId(
    bomId: string,
    pageNumber = 1,
    pageSize = 100
  ): Promise<{ bomLines: BomLineResponse[]; totalPages: number }> {
    return new Promise((resolve) => {
      this.projectsFacade.loadBomLines(bomId, pageNumber, pageSize);
      this.projectsFacade.bomLines$.pipe(skip(1)).subscribe((response) => {
        if (response && response.items) {
          resolve({ bomLines: response.items, totalPages: response.totalPages });
        }
      });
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
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.onRowUpdating = this.onRowUpdating;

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

  onPricingStatusHidden(e: { isSuccess: boolean; isFinal: boolean }) {
    if (e.isSuccess && !e.isFinal) return;

    this.isGridLoadPanelDisabled = false;
    this.isBusy = false;

    if (e.isSuccess) {
      this.toastService.success(
        `${this.translocoService.translate(
          'procurementProjects.projectDetails.bomGrid.pricing.priceUpdateSuccessMessage'
        )}`
      );

      this.loadAllBomLines(this.selectedBom.id).then((bomLines) => {
        this.gridOptions.dataSource = this.mapResponse(bomLines);
      });

      this.reloadGridData();
      this.stateService.stopExistingHubConnection();
    } else {
      this.toastService.error(
        `${this.translocoService.translate(
          'procurementProjects.projectDetails.bomGrid.pricing.priceUpdateFailedMessage'
        )}`
      );
    }
  }

  openSearchPage(): void {
    this.router.navigate(['/search']);
    this.projectsFacade.openSearchPageFromBomItem(true);
  }

  async getIsDigitalOrder() {
    const selectedRows = this.selectedRows$.value.filter((row) => !!row.supplierName?.trim() && !!row.supplierId);
    const items: CreateOrderLineViewModel[] = [];

    for (const row of selectedRows) {
      const erpRegistration = JSON.parse(sessionStorage.getItem('erpRegistration'));

      if (erpRegistration?.supplierId === row.supplierId) {
        items.push(this.createItem(row, erpRegistration.isDigital));
        continue;
      }

      const result = await this.hasErpRegistrations(row.supplierId).toPromise();
      const isDigital = result && this.isDigitalOrdersEnabled;
      const newErpRegistration = { supplierId: row.supplierId, isDigital: isDigital };

      sessionStorage.setItem('erpRegistration', JSON.stringify(newErpRegistration));
      items.push(this.createItem(row, isDigital));
    }

    this.createOrder(items);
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
      catalog: row.catalog,
      catalogNumber: row.catalogNumber,
      componentId: row.componentId,
      componentName: row.description,
      manufacturerName: row.manufacturerName,
      size: row.size,
      supplierId: row.supplierId,
      supplierName: row.supplierName,
      isDigital: isDigital,
      costCode: row.costCode,
      requestPricing: {
        currency: 'USD',
        unitPrice: row.unitPrice,
        uomQuantity: row.priceQuantity,
        quantity: this.bomOrderCalculationService.calculateOutstandingQuantity(row.requiredQuantity, row.orders),
      },
      isAlternate: row.isAlternate,
      originalItem: row.originalItem
    };
  }

  public setSelectedItemsText(){
    return this.translocoService.translate(this.selectedRows$.value.length === 1 ?
    `${this.bomGridTranslationKey}.selectedItem` : `${this.bomGridTranslationKey}.selectedItems`);
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
  }

  private mapResponse(results: BomLineResponse[]) {
    let bomLines = [];

    results.forEach((result) => {

      let upcCrossReference = this.findCrossReference(result.references, SourceEnum.UpcCode);
      let luckinsReference = this.findCrossReference(result.references, SourceEnum.Luckins);

      let bomLine = {
        bomId: result.bomId,
        catalogNumber: this.findIdentifierBySource(result.references, SourceEnum.CatalogNumber),
        componentId: this.getComponentId(result.references, upcCrossReference, luckinsReference),
        catalog: upcCrossReference ? upcCrossReference.source.toUpperCase() : result.catalog,
        description: result.product.description,
        id: result.id,
        lastUpdatedDate: result.lastUpdatedDate,
        manufacturerName: result.product.manufacturerName,
        orders: [...result.orderLines],
        priceQuantity: result.pricing.uomQuantity,
        productType: result.product.type,
        requiredQuantity: result.quantity,
        size: result.product.size,
        sourcePrice: result.pricing.sourcePrice,
        supplierId: result.supplier.id,
        supplierName: result.supplier.name,
        supplierPrice: result.pricing.supplierPrice,
        unitPrice: result.pricing.unitPrice,
        costCode: result.workBreakdown.costCode,
        isAlternate: result.isAlternate,
        originalItem: result.originalItem
      };

      bomLines.push(bomLine);
    });

    return bomLines;
  }

  private getComponentId(references: CrossReference[], upcCode: CrossReference, luckins: CrossReference) {
    switch(true) {
      case upcCode !== undefined:
        return upcCode.identifier;

      case luckins !=undefined:
        return luckins.identifier;

      default:
        return this.findIdentifierBySource(references, SourceEnum.ComponentId)
    }
  }

  private findIdentifierBySource(references, sourceEnum) {
    return references.find((reference) => reference.source.toLowerCase() === sourceEnum.toLowerCase())?.identifier;
  }

  private findCrossReference(references, sourceEnum): CrossReference{
    return references.find((references) => references.source.toLowerCase() === sourceEnum.toLowerCase());
  }

  private onRowUpdating = (event: any) => {
    if (event) {
      const bomLineId = event.oldData.id;
      const newCostCode = event.newData.costCode;
      const oldCostCode = event.oldData.costCode;

      if (newCostCode !== oldCostCode) {
        let operations = [{ op:'add', path:'/costCode', value: newCostCode }] as UpdateBomLineRequest[];

        this.projectsFacade.updateBomLine(bomLineId, operations);

        this.projectsFacade.isUpdatedBomLineSuccess$.pipe(take(1)).subscribe((_) => {
          this.toastService.success(
            this.translocoService.translateObject('procurementProjects.updateBomLineSuccess'),
            null,
            1000
          );
        });

        this.projectsFacade.isUpdatedBomLineFailure$.pipe(take(1)).subscribe((_) => {
          this.toastService.error(
            this.translocoService.translateObject('procurementProjects.updateBomLineFailure'),
            null,
            1000
          );
        });
      }
    }
  };

  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomHtmlToolbarItem,
        id:'showItemsSelected',
        htmlTemplateRef: this.showItemsSelected,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id:'divider',
        htmlTemplateRef: this.divider
      },
      {
        ...defaultEditToolbarItem,
        id: 'editBomLineButton',
        templateCssClass: 'theme-button-secondary',
        text: this.translocoService.translate(`${this.bomGridTranslationKey}.editButton.text`),
        itemClicked: () => {
          this.projectsFacade.selectedBomLines(this.selectedRows$.value);
          this.displayEditDialog = true;
          this.selectedBomLinesCount = this.selectedRows$.value.length;
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.length > 0
                  ? `${this.bomGridTranslationKey}.editButton.text`
                  : `${this.bomGridTranslationKey}.editButton.tooltip`
              )
            )
          ),
        disableItem$: this.selectedRows$.pipe(map((rows) => !rows.length))
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-delete-item',
        text: this.translocoService.translate(`${this.bomGridTranslationKey}.deleteBomLinesButton.text`),
        imageSrc: 'assets/shared/images/delete-item.svg',
        itemClicked: () => {
          if (this.canDeleteBomLines === BomItemDeleteModalEnum.Allowed
            && this.selectedRows$.value.length === (this.gridOptions.dataSource as any).length
          ) {
            this.displayDeleteBomDialog();
          } else {
            this.onDeleteBomLineClicked();
          }
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate(
                rows.length
                  ? `${this.bomGridTranslationKey}.deleteBomLinesButton.text`
                  : `${this.bomGridTranslationKey}.deleteBomLinesButton.tooltipForNoItemSelected`
              )
            )
          ),
        disableItem$: this.selectedRows$.pipe(map((rows) => !rows.length))
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id:'moreActionsMenu',
        htmlTemplateRef: this.moreActionsMenu
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id:'divider',
        htmlTemplateRef: this.divider
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'bomOpenSearchPage',
        htmlTemplateRef: this.addItemsButton
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'bom-get-supplier-prices',
        templateCssClass: 'theme-button-primary',
        text: this.translocoService.translate(`${this.bomGridTranslationKey}.pricing.getPrice`),
        itemClicked: () => {
          const itemsWithoutComponentId =
            this.selectedRows$.value.filter((item) => this.isEmpty(item.componentId)).length > 0;

          if (itemsWithoutComponentId) {
            const title = this.translocoService.translate(`${this.bomGridTranslationKey}.warningDialog.title`);
            const message = this.translocoService.translate(`${this.bomGridTranslationKey}.warningDialog.message`);
            const result = this.displayDialog(title, message);

            result.afterClosed$.subscribe((result: boolean) => {
              if (result) {
                this.onGetPricesClicked();
              }
            });
          } else {
            this.onGetPricesClicked();
          }
        },
        tooltipText$: this.selectedRows$
          .asObservable()
          .pipe(
            map((rows) =>
              this.translocoService.translate( this.getToolTipMessageGetPriceButton(rows) )
            )
          ),
        disableItem$: this.selectedRows$
          .asObservable()
          .pipe(
            map(
              (rows) =>
              {
                var lengthCondition = rows.filter((item) => item.catalog !== Catalog.Custom && !this.isEmpty(item.componentId)).length;
                return !(lengthCondition > 0 && lengthCondition <= GENERAL_CONSTANTS.LIMIT_ITEMS)
              }
            )
          ),
      },
    ];
  }

  onQuoteButtonClicked(): void {
    this.phaseType = PhaseTypeEnum.Quote;
    const itemsWithComponentId = this.selectedRows$.value.filter((item) => !this.isEmpty(item.componentId));

    if (itemsWithComponentId.length !== this.selectedRows$.value.length) {
      const title = this.translocoService.translate(`${this.bomGridTranslationKey}.warningDialog.title`);
      const message = this.translocoService.translate(`${this.bomGridTranslationKey}.warningDialog.message`);
      const result = this.displayDialog(title, message);

      result.afterClosed$.subscribe((result: boolean) => {
        if (result) {
          this.mapOrderItemsFromSelectedRows(itemsWithComponentId);
        }
      });
    } else {
      this.mapOrderItemsFromSelectedRows(itemsWithComponentId);
    }
  }

  getQuoteButtonTooltip(): string {
    return this.translocoService.translate(
      this.selectedRows$.value.filter((item) => !this.isEmpty(item.componentId)).length > 0
        ? `${this.bomGridTranslationKey}.quoteButton.text`
        : this.selectedRows$.value.length === 0
          ? `${this.bomGridTranslationKey}.quoteButton.tooltipForNoItemSelected`
          : `${this.bomGridTranslationKey}.operationNotAllowed`
    );
  }

  quoteButtonDisabled(): boolean {
    return this.selectedRows$.value.filter((item) => !this.isEmpty(item.componentId)).length === 0;
  }

  onOrderButtonClicked(): void {
    this.phaseType = PhaseTypeEnum.Order;
    this.checkSuppliersName();
  }

  getOrderButtonTooltip(): string {
    return this.translocoService.translate(
      this.selectedRows$.value.filter((row) => !!row.supplierName?.trim()).length > 0
        ? `${this.bomGridTranslationKey}.orderButton.text`
        : this.selectedRows$.value.length === 0
          ? `${this.bomGridTranslationKey}.orderButton.tooltipForNoItemSelected`
          : `${this.bomGridTranslationKey}.orderButton.tooltipForNoSupplier`
    );
}

  refreshButtonTooltip(): string {
    return this.translocoService.translate(
      this.selectedRows$.value.some((row) => !row.supplierName?.trim())
          ? `${this.bomGridTranslationKey}.refreshPrices.tooltipForNoSupplier`
          : `${this.bomGridTranslationKey}.refreshPrices.text`
    );
}

  getMoreActionsBtnTooltip(): string {
    switch(true) {
      case this.selectedRows$.value.length === 0:
        return this.translocoService.translate(`${this.bomGridTranslationKey}.moreActionsButton.noItemSelected`);

      case this.selectedRows$.value.length > GENERAL_CONSTANTS.LIMIT_ITEMS:
       return this.translocoService.translate(`${this.bomGridTranslationKey}.moreActionsButton.moreThenMax`);
    }
  }

  orderButtonDisabled(): boolean {
    return this.selectedRows$.value.filter((row) => !!row.supplierName?.trim() && !!row.supplierId).length === 0;
  }

  refreshButtonDisabled(): boolean {
    return this.selectedRows$.value.some((row) => !row.supplierName?.trim() && !row.supplierId);
}

  private onDeleteBomLineClicked(): void {
    let title: string;
    let message: string;
    let result: { afterClosed$: Observable<boolean> };
    const icon = `assets/shared/images/delete-item-white.svg`;
    const deleteBomLinesDialog = `${this.bomGridTranslationKey}.deleteBomLinesDialog`;
    switch (this.canDeleteBomLines) {
      case BomItemDeleteModalEnum.Forbidden: {
        title = this.translocoService.translate(`${deleteBomLinesDialog + BomItemDeleteModalEnum.Forbidden}.title`);
        message = this.translocoService.translate(`${deleteBomLinesDialog + BomItemDeleteModalEnum.Forbidden}.message`);
        const secondaryButtonText = this.translocoService.translate(
          `${deleteBomLinesDialog + BomItemDeleteModalEnum.Forbidden}.close`
        );
        result = this.displayDialog(title, message, icon, null, secondaryButtonText);
        break;
      }
      case BomItemDeleteModalEnum.Restricted: {
        title = this.translocoService.translate(`${deleteBomLinesDialog + BomItemDeleteModalEnum.Restricted}.title`);
        message = this.translocoService.translate(
          `${deleteBomLinesDialog + BomItemDeleteModalEnum.Restricted}.message`
        );
        const primaryButtonText = this.translocoService.translate(
          `${deleteBomLinesDialog + BomItemDeleteModalEnum.Restricted}.continue`
        );
        result = this.displayDialog(title, message, icon, primaryButtonText);
        break;
      }
      default: {
        title = this.translocoService.translate(`${deleteBomLinesDialog + BomItemDeleteModalEnum.Allowed}.title`);
        message = this.translocoService.translate(`${deleteBomLinesDialog + BomItemDeleteModalEnum.Allowed}.message`);
        const primaryButtonText = this.translocoService.translate(
          `${deleteBomLinesDialog + BomItemDeleteModalEnum.Allowed}.delete`
        );
        result = this.displayDialog(title, message, icon, primaryButtonText);
      }
    }

    const bomLineIds = this.selectedRows$
      .getValue()
      .filter((row) => !row.orders.length)
      .map((row) => row.id);

    bomLineIds?.length &&
      result?.afterClosed$
        .pipe(
          filter((isSuccess) => !!isSuccess),
          take(1)
        )
        .subscribe(() => {
          this.isBusy = true;
          this.deleteBomLines(bomLineIds);
        });
  }

  private setCanDeleteBomLines(): void {
    this.selectedRows$
      .pipe(
        map((rows) => {
          if (rows.every((row) => row.orders?.length)) {
            this.canDeleteBomLines = BomItemDeleteModalEnum.Forbidden;
          } else if (rows.find((row) => row.orders?.length)) {
            this.canDeleteBomLines = BomItemDeleteModalEnum.Restricted;
          } else {
            this.canDeleteBomLines = BomItemDeleteModalEnum.Allowed;
          }
        }),
        takeUntil(this.unsubscribe$)
      )
      .subscribe();
  }

  private deleteBomLines(bomLineIds: string[]) {
    let hasComplete = false;
    let hasFailed = false;
    for(let index = 0; index <= bomLineIds.length; index = index + 100)
      {
        const batch = bomLineIds.slice(index, index + 100);
        this.projectsFacade.deleteBomLines({Ids: batch});
      }

    this.projectsFacade.isDeleteBomLinesSuccess$
      .pipe(
        takeWhile(_ => !hasComplete),
        filter((isSuccess) => !!isSuccess),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        bomLineIds = bomLineIds.slice(100);
        if (bomLineIds.length === 0) {
          this.loadAllBomLines(this.selectedBom.id).then((bomLines) => {
            this.gridOptions.dataSource = this.mapResponse(bomLines);
            hasComplete = true;
            this.isBusy = false;
            hasFailed ? this.displayErrorMessage() : this.displaySuccessMessage();
          });
        }
      });

    this.projectsFacade.isDeleteBomLinesFailure$.pipe(takeWhile(_ => !hasComplete)).subscribe(() => {
      hasFailed = true;
      bomLineIds = bomLineIds.slice(100);
      if (bomLineIds.length === 0) {
        this.loadAllBomLines(this.selectedBom.id).then((bomLines) => {
          this.gridOptions.dataSource = this.mapResponse(bomLines);
          hasComplete = true;
          this.isBusy = false;
          this.displayErrorMessage();
        });
      }
    });
  }

  private displaySuccessMessage() {
    this.toastService.success(
      this.translocoService.translateObject(`${this.bomGridTranslationKey}.deleteBomLinesMessage.success`),
      null,
      750
    );
  }

  private displayErrorMessage() {
    this.toastService.error(this.translocoService.translateObject(`${this.bomGridTranslationKey}.deleteBomLinesMessage.failure`));
  }

  private displayDeleteBomDialog() {
    const dialogKey = `${this.bomGridTranslationKey}.deleteEntireBomDialog`;
    let title = this.translocoService.translate(`${dialogKey}.title`);
    let message = this.translocoService.translate(`${dialogKey}.message`);
    const icon = `assets/shared/images/delete-item-white.svg`;
    let result: { afterClosed$: Observable<boolean> };
    const primaryButtonText = this.translocoService.translate(`${dialogKey}.delete`);
    result = this.displayDialog(title, message, icon, primaryButtonText);

    result?.afterClosed$
      .pipe(
        filter((isSuccess) => !!isSuccess),
        take(1)
      )
      .subscribe(() => {
        const bomLineIds = this.selectedRows$.getValue().map((row) => row.id);
        this.deleteBomLines(bomLineIds);
        this.deleteBom(this.selectedBom.id);
      });
  }

  private deleteBom(selectedBomId: string) {
    this.projectsFacade.deleteBom(selectedBomId);

    this.projectsFacade.isDeleteBomSuccess$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.success(this.translocoService.translateObject(`${this.bomGridTranslationKey}.deleteEntireBomDialog.success`));
        this.setBreadcrumbsAfterBomDelete();
        this.router.navigate(['/bomlist'])
      });

    this.projectsFacade.isDeleteBomFailure$
      .pipe(take(1), takeUntil(this.unsubscribe$))
      .subscribe(() => {
        this.toastService.error(this.translocoService.translateObject(`${this.bomGridTranslationKey}.deleteEntireBomDialog.failure`))
      });
  }

  copyBtnClick() {
    this.displayCopyDialog = true;
    this.projectsFacade.selectedBomLines(this.selectedRows$.value);
  }

  refreshBtnClick() {
    this.isBusy = true;
    let request: RefreshItemPricesRequest;
    this.projectsFacade.selectedBomLines(this.selectedRows$.value);

    this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines: any) => {
      let items: RefreshItemPriceView[] = [];

      selectedBomLines
        .forEach((selectedBomLine) => {
          {
            const item = {
              componentId: selectedBomLine.id,
              source: selectedBomLine.catalog,
              identifier: selectedBomLine.componentId,
              itemDescription: selectedBomLine.description,
              size: selectedBomLine.size,
              quantity: selectedBomLine.requiredQuantity,
              uom: selectedBomLine.priceQuantity,
              distributorId: selectedBomLine.supplierId,
              distributorName: selectedBomLine.supplierName,
            } as RefreshItemPriceView;

            items.push(item);
          }
        });

      request = {
        aggregateId: this.selectedBom.id,
        applicationId: 'SupplierXchange',
        items: items,
      } as RefreshItemPricesRequest;
    });

    this.projectsFacade.refreshPrices(request);

    this.projectsFacade.isRefreshPricesSuccess$.pipe(take(1)).subscribe((response) => {
      this.stateService.createHubConnection(response.pricingRequestId, true);
    });

    this.projectsFacade.isRefreshPricesFailure$.pipe(take(1)).subscribe((_) => {
      this.isBusy = false;
      this.toastService.error(
        this.translocoService.translateObject('procurementProjects.refreshPricesFailure'),
        null,
        1000
      );
    });
  }

  onCloseEditDialogPopup() {
    this.displayEditDialog = false;
  }

  onCloseCopyDialogPopup(deselectItems) {
    this.displayCopyDialog = false;

    if(deselectItems) {
      this.mepGrid.dxGrid?.instance.deselectAll();
    }
  }

  onEditCompleted() {
    this.isBusy = true;

    this.projectsFacade.selectedBomLines$.pipe(take(1)).subscribe((selectedBomLines) => {
      for(let index = 0; index < selectedBomLines.length; index = index + 100) {
        let request: GetBomLinesRequest = {
          bomLineIds: selectedBomLines.slice(index, index + 100).map((x) => x.id)
        };

        this.projectsFacade.loadBomLinesBatch(request);
      }
    });

    combineLatest([this.projectsFacade.isLoadBomLinesBatchSuccess$, this.projectsFacade.bomLines$])
      .pipe(takeUntil(this.unsubscribe$)).subscribe(([_, response]) => {
        this.isBusy = false;

        if (response && response.items) {
          this.gridOptions.dataSource = this.mapResponse(response.items);
        }

        this.mepGrid.dxGrid?.instance.deselectAll();
      });

    this.projectsFacade.isLoadBomLinesBatchFailure$.pipe(take(1)).subscribe((_) => {
      this.toastService.error(
        this.translocoService.translateObject('procurementProjects.loadBomLinesFailure'),
        null,
        1000
      );
      this.isBusy = false;
    });
  }

  private mapOrderItemsFromSelectedRows(itemsWithComponentId) {
    const items: CreateOrderLineViewModel[] = [];

    itemsWithComponentId.forEach((item) => {
      items.push(this.createItem(item, false));
    });

    this.createOrder(items);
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
    this.isActionsMenuDisabled = !(event.selectedRowsData?.length > 0 && event.selectedRowsData?.length <= GENERAL_CONSTANTS.LIMIT_ITEMS);
  };

  private onGetPricesClicked() {
    this.isBusy = true;
    this.stateService.publishItemsForDistributorPricing(
      this.applicationName,
      this.selectedBom.id,
      this.selectedRows$.value
        .filter((item) => item.catalog !== Catalog.Custom && !this.isEmpty(item.componentId))
        .map(this.mapDistributorPricingItem)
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
      projectId: this.selectedProject.id,
      projectName: this.selectedProject.name,
      bomId: this.selectedBom.id,
      bomName: this.selectedBom.name,
      items: items,
      erpSync: undefined,
      applicationName: this.selectedBom.applicationName,
      phaseType: this.phaseType,
    });

    this.stateService.isCreateOrdersSuccess$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(({ orderIds }) => {
      this.isBusy = false;
      this.createOrdersSuccess.emit(orderIds);
    });

    this.stateService.isCreateOrdersFailure$.pipe(take(1), takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isBusy = false;
      this.createOrdersFailure.emit(this.phaseType);
    });
  }

  private checkSuppliersName() {
    const missingSupplierName = this.selectedRows$.value
      .map((row) => row.supplierName?.trim())
      .some((supplierName) => !supplierName);

    const missingSupplierId = this.selectedRows$.value.map((row) => row.supplierId).some((supplierId) => !supplierId);

    if (!missingSupplierName && !missingSupplierId) {
      this.getIsDigitalOrder();
      return;
    }

    const title = this.translocoService.translate(
      `${this.bomGridTranslationKey}.orderDialog.title.${this.orderDialogContent}`
    );
    const message = this.translocoService.translate(
      `${this.bomGridTranslationKey}.orderDialog.message.${this.orderDialogContent}`
    );
    const result = this.displayDialog(title, message);

    result.afterClosed$.subscribe((result: boolean) => {
      if (result) {
        this.getIsDigitalOrder();
      }
    });
  }

  private displayDialog(
    title: string,
    message: string,
    icon?: string,
    primaryButtonText?: string,
    secondaryButtonText?: string
  ) {
    const dialogOptions = createDialogOptions({
      title: title,
      message: message,
      icon: icon,
      primaryButtonText:
        primaryButtonText || primaryButtonText === null
          ? primaryButtonText
          : this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.continue`),
      secondaryButtonText: secondaryButtonText
        ? secondaryButtonText
        : this.translocoService.translate(`${this.bomGridTranslationKey}.orderDialog.cancel`),
      dialogWidth: '307px',
    });

    return this.dialogService.customDialog(dialogOptions);
  }

  private mapDistributorPricingItem(item): PricingItem {
    const pricingItem: PricingItem = {
      itemDescription: item.description,
      quantity: item.requiredQuantity,
      size: item.size,
      uom: item.priceQuantity,
      budget: item.sourcePrice,
      identifier: item.componentId,
      source: undefined,
      componentInstanceId: item.id,
    };
    switch (item.catalog?.toLowerCase()) {
      case Catalog.Luckins.toLowerCase():
        pricingItem.source = IdentifierSource.LUCKINS;
        break;
      case Catalog.BuildingData.toLowerCase():
        pricingItem.source = IdentifierSource.BUILDINGDATA;
        break;
      case Catalog.UpcCode.toLowerCase():
        pricingItem.source = IdentifierSource.UPCCODE;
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

  private getToolTipMessageGetPriceButton(rows:any[]){
    var lengthCondition = rows.filter((item) => item.catalog !== Catalog.Custom && !this.isEmpty(item.componentId)).length
    let translationKey = "";
    switch (true) {
      case lengthCondition > 0 && lengthCondition <= GENERAL_CONSTANTS.LIMIT_ITEMS:
        translationKey = `${this.bomGridTranslationKey}.pricing.getPrice`;
        break;

      case lengthCondition > 0:
        translationKey = `${this.bomGridTranslationKey}.pricing.limitItems`;
        break;

      case rows.every((item) => !this.isEmpty(item.componentId)):
        translationKey = `${this.bomGridTranslationKey}.pricing.selectToGetPrice`;
        break;

      default:
        translationKey = `${this.bomGridTranslationKey}.operationNotAllowed`;
        break;
    }

    return translationKey;
  }

  private isEmpty(value: string) {
    return value === 'MISSING' || value === '' || value === null || value === undefined;
  }


  setBreadcrumbsAfterBomDelete(): void {
    this.ordersFacade.setOrdersBreadcrumbs([
      {
        id: 'projects',
        name: this.translocoService.translateObject('procurementProjects.projects'),
        path: Url.projects,
      },
      {
        id: 'projectName',
        name: this.selectedProject?.name,
        path: `${Url.projects}/${this.selectedProject?.id}`,
      },
      {
        id: 'bomList',
        name: this.translocoService.translateObject('procurementProjects.bomList'),
        path: Url.bomList,
      }
    ]);
  }
}
