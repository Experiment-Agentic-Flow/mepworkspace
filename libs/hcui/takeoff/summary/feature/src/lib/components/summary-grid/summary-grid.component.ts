import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  Signal,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  createExtensionMethods,
  createSelectionOptions,
  greenCellNotificationOption,
  MEPGridComponent,
  MEPGridOptions,
  createScrollOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  EstimateLineItemSummaryService,
  MantaEmailRequestModel,
  QuoteCreateRequestModel,
  SummaryFacade,
  SummaryRequestOptions,
  StateService,
  ManufacturerPriceUpdateFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { concatMap, filter, map, startWith, switchMap, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import * as $ from 'jquery';
import { BehaviorSubject, combineLatest, Observable } from 'rxjs';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { PhysicalDrawing } from '@hcworkspace/shared/estimating/estimates/model';
import { WorkBreakdownTree } from '@hcworkspace/hcui/wbs/model';
import { formatDate } from '@angular/common';
import { NumberStyles, TranslocoLocaleService } from '@jsverse/transloco-locale';
import { SummaryGridColumnDefinition } from './configuration/summary-grid-column-definition';
import { Column } from 'devextreme/ui/data_grid';
import { FilteringService } from '../../services/filtering.service';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SummaryGridNaElectricalConfig } from './configuration/summary-grid-na-electrical.config';
import { SummaryGridNaMechanicalConfig } from './configuration/summary-grid-na-mechanical.config';
import { SummaryGridUkConfig } from './configuration/summary-grid-uk.config';
import {
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { IdentifierSource, PricingItem } from '@hcworkspace/shared/content/distributor/pricing/model';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { NotificationService } from '../../services/notification.service';
import { Estimate } from '@hcworkspace/shared/estimating/estimates/model';
import { EstimateLineItem, PriceOrigin } from '@hcworkspace/takeoff/estimate/model';
import { exportDataGrid } from 'devextreme/excel_exporter';
import { Workbook } from 'exceljs';
import saveAs from 'file-saver';
import DataSource from 'devextreme/data/data_source';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { featureScopeName } from '../../transloco.scope';
import { MepDialogService, createDialogOptions } from '@hcworkspace/shared/user-interface/mep-dialog';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { FeatureFlags } from '../../../../../summary-flags';
import { ContentViewType } from '@hcworkspace/hcui/shared/ui';
import { DistributorManagementApi } from '@hcworkspace/shared/content/distributor/management/api';
import { RelationshipStatus } from '@hcworkspace/shared/content/distributor/management/model';

type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

export const summaryGrid_settingsKey = 'summaryGrid';
export const summaryGrid_dontShowGroupEditWarning = 'summaryGrid_dontShowGroupEditWarning';

@Component({
  selector: 'mep-summary-grid',
  templateUrl: './summary-grid.component.html',
  styleUrls: ['./summary-grid.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
  //imported all configs as providers in order to create a new instance of each of them so the grid options (and columns)
  //will get updated when the component is initialized
  providers: [
    SummaryGridConfigFactory,
    SummaryGridNaElectricalConfig,
    SummaryGridNaMechanicalConfig,
    SummaryGridUkConfig,
    SummaryGridColumnDefinition,
  ],
  standalone: false,
})
export class SummaryGridComponent implements OnInit {
  @Output() emptyValueChanged = new EventEmitter<keyof EstimateLineItem>();
  @Output() quoteContactFormChanged = new EventEmitter();
  @Output() emptyGridStatus = new EventEmitter<boolean>();

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('notificationsTemplate', { static: true }) notificationsTemplate: TemplateRef<any>;
  @ViewChild('notificationsFilterApplied', { static: true }) notificationsFilterApplied: TemplateRef<any>;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly distributorManagementApi = inject(DistributorManagementApi);
  private readonly isSupplierPricingEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_SupplierPricing_CustomItems
  );

  gridOptions: MEPGridOptions;
  groupByColumns$;
  requestOptions: SummaryRequestOptions = {
    estimateId: undefined,
    authorizationToken: undefined,
  };
  workBreakdownTrees: WorkBreakdownTree[] = [];
  isGridLoadPanelDisabled = true;
  isBusy = false;
  newQuoteModel: MantaEmailRequestModel;
  isQuotePanelVisible = false;
  selectedRows$ = new BehaviorSubject<any[]>([]);

  hideNotifications$: Observable<boolean>;
  disableGetPriceButton$: Observable<boolean>;
  tooltipTextGetPriceButton$: Observable<string>;
  private missingLaborItemsFiltered$ = this.summaryFacade.areMissingLaborItemsFiltered$.pipe(
    map((filtered) => (filtered ? this.translocoService.translate('newSummary.notifications.missingLaborHeading') : ''))
  );
  private missingPriceItemsFiltered$ = this.summaryFacade.areMissingPriceItemsFiltered$.pipe(
    map((filtered) => (filtered ? this.translocoService.translate('newSummary.notifications.missingPriceHeading') : ''))
  );
  private pricingUpdateItemsFiltered$ = this.summaryFacade.arePricingUpdateItemsFiltered$.pipe(
    map((filtered) =>
      filtered ? this.translocoService.translate('newSummary.notifications.pricingUpdateHeading') : ''
    )
  );
  notificationFilteredLabel$ = combineLatest([
    this.missingLaborItemsFiltered$,
    this.missingPriceItemsFiltered$,
    this.pricingUpdateItemsFiltered$,
  ]).pipe(
    map((filtered: string[]) => {
      const filteredLabel = filtered.filter((filteredLabel) => !!filteredLabel);
      return filteredLabel.length > 0 ? filteredLabel[0] : '';
    })
  );
  hideNotificationsFilteredLabel$ = this.notificationFilteredLabel$.pipe(map((filteredLabel) => !filteredLabel));
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };

  private estimate: Estimate;
  private applicationId = 'mep'; // Need to inject this as a token
  private readonly destroyRef = inject(DestroyRef);
  private priceUpdateItems: { [key: string]: boolean } = {};
  private updatePropertyName = '';
  private isColumnFilterActive = false;
  private allActiveDrawings: Drawing[] = [];
  private estimatePhysicalDrawings: PhysicalDrawing[] = [];
  private isApplyingConfirmedEdit = false; // Flag to prevent recursive dialog showing
  private isGroupEditDialogOpen = false; // Flag to prevent multiple dialogs
  private readonly unsupportedSupplierPricingCatalogs = this.isSupplierPricingEnabled()
    ? [Catalog.Custom, Catalog.BuildingData, Catalog.Luckins, Catalog.LuckinsIGH]
    : [Catalog.Custom, Catalog.BuildingData, Catalog.ItemLibrary, Catalog.Luckins, Catalog.LuckinsIGH];

  private contentViewType: string;

  constructor(
    private stateService: StateService,
    private gridConfigFactory: SummaryGridConfigFactory,
    private translocoService: TranslocoService,
    private router: Router,
    private summaryGridColumnDefinition: SummaryGridColumnDefinition,
    private estimateLineItemSummaryService: EstimateLineItemSummaryService,
    private filteringService: FilteringService,
    private translocoLocaleService: TranslocoLocaleService,
    private summaryFacade: SummaryFacade,
    private toastService: MepToastService,
    private cd: ChangeDetectorRef,
    private notificationService: NotificationService,
    private manufacturerPriceUpdateFacade: ManufacturerPriceUpdateFacade,
    private readonly dialogService: MepDialogService,
    private readonly userSettingsApi: UserSettingsApi
  ) {
    this.stateService.selectedEstimate$.pipe(takeUntilDestroyed()).subscribe((estimate) => (this.estimate = estimate));
  }

  ngOnInit() {
    this.distributorManagementApi.loadRelationships(1, 100, RelationshipStatus.Approved);

    this.hideNotifications$ = this.notificationService.notifications$.pipe(
      startWith([]),
      map((notifications) => notifications.length === 0)
    );
    this.setupGetPriceButtonOptions();
    this.stateService.contentViewType$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((viewType) => {
      this.contentViewType = viewType;
      this.gridOptions = this.gridConfigFactory.getGridOptions(viewType);

      this.setupGridOptions();
      this.setupToolbarOptions();
    });

    combineLatest([this.stateService.selectedEstimateId$, this.stateService.sessionToken$])
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter(([selectedEstimateId, accessToken]) => selectedEstimateId != null && accessToken != null)
      )
      .subscribe(([selectedEstimateId, sessionToken]) => {
        this.requestOptions.estimateId = selectedEstimateId;
        this.requestOptions.authorizationToken = sessionToken.accessToken;
        const dataSourceConfig = this.estimateLineItemSummaryService.getDataSourceConfiguration(this.requestOptions);
        this.gridOptions.dataSource = dataSourceConfig.dataSource;
      });

    this.summaryFacade.priceUpdateEstimateLineItems$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        withLatestFrom(this.summaryFacade.priceUpdateEstimateLineItemsLoaded$),
        filter(([_, isLoaded]) => isLoaded)
      )
      .subscribe(([priceUpdateItems, _]) => {
        this.priceUpdateItems = {};
        (priceUpdateItems || []).forEach((priceUpdateItem) => {
          this.priceUpdateItems[priceUpdateItem.itemId] = true;
        });
        this.mepGrid.dxGrid?.instance.repaint();
      });

    this.summaryFacade.summaryGridLoaded$
      .pipe(
        filter((loaded) => !loaded),
        switchMap(() => this.filteringService.filter$),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((filter) => {
        this.mepGrid.dxGrid?.instance.filter(filter);
      });

    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });

    this.stateService.allActiveDrawings$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((drawings) => {
      this.allActiveDrawings = drawings;
    });

    this.stateService.estimatePhysicalDrawings$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((physicalDrawings) => {
        this.estimatePhysicalDrawings = physicalDrawings;
      });

    this.stateService.estimateWbsTrees$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((wbsTreeList) => {
      this.workBreakdownTrees = wbsTreeList;
    });

    this.manufacturerPriceUpdateFacade.pricingUpdateStatus$
      .pipe(
        filter((status) => status?.progress == 100),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        this.isGridLoadPanelDisabled = false;
        this.cd.detectChanges();

        this.mepGrid.dxGrid?.instance.refresh().then(() => {
          this.isGridLoadPanelDisabled = true;
          this.cd.detectChanges();
        });
      });
  }

  loadCellLookupData = (cell) => {
    const wbsColumn = this.summaryGridColumnDefinition.workBreakdownExtendedColumns.find(
      (wbsColumn) => wbsColumn.dataField === cell.column.dataField
    );

    switch (cell.column.dataField) {
      case this.summaryGridColumnDefinition.drawing.dataField:
        return this.getDrawingDetails(cell.data.key);
      case wbsColumn.dataField:
        const tree = this.getTreeBywbsDataField(wbsColumn.dataField);

        return {
          color: tree?.color,
        };
    }
  };

  private downloadBom() {
    this.exportDataGrid(this.selectedRows$.value.length > 0);
  }

  exportDataGrid(areSelectedRows: boolean) {
    /*https://jira.trimble.tools/browse/HON-23579 workaround to solve the issue.
    Temporarily disabling remoteOperations for filtering.*/
    (this.mepGrid.dxGrid.remoteOperations as any).filtering = !areSelectedRows;

    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();
    // outlineLevelRow = 1 -> groups are collapsed
    // outlineLevelRow = 2 -> groups are expanded
    worksheet.properties.outlineLevelRow = 2;

    this.excelExporter
      .exportDataGrid({
        component: this.mepGrid.dxGrid.instance,
        worksheet,
        customizeCell: (options) => {
          this.customizeExcelCell(options);
        },
        selectedRowsOnly: areSelectedRows,
      })
      .then(() => {
        (this.mepGrid.dxGrid.remoteOperations as any).filtering = true;
        worksheet.spliceRows(1, 0, [this.translocoService.translate('summary.grid.laborUnfactored')]);
        worksheet.getCell('A1').alignment = { horizontal: 'center' };
        worksheet.getCell('A1').font = { italic: true, bold: true };
        // when we try to merge the cells in row 1 an already merged error is thrown.
        // Attempting to unmerge cells in row 1 first does not resolve this.
        // Wiping internal state relating to what cells have been merged to workaround this limitation.
        // https://github.com/exceljs/exceljs/issues/2317
        worksheet._merges = {};
        worksheet.mergeCells(1, 1, 1, worksheet.columnCount);
        worksheet.views = [{ state: 'frozen', ySplit: 3 }];

        workbook.xlsx.writeBuffer().then((buffer) => {
          this.fileSaver.saveAs(
            new Blob([buffer], { type: 'application/octet-stream' }),
            `${this.translocoService.translate('summary.grid.pricedItems')} ${formatDate(
              new Date(),
              'yyyy-MM-dd-HH-mm',
              'en'
            )}.xlsx`
          );
        });
      });
  }

  private reloadGridData() {
    this.mepGrid.dxGrid?.instance.refresh(true);
  }

  private getDrawingDetails(drawingId) {
    const drawing = this.allActiveDrawings.find((drawing) => drawing.id === drawingId);

    //when a real drawing is not found, check against the estimate's Physical Drawings (which will work for MBE items also)
    const drawingName = drawing?.name ?? this.estimatePhysicalDrawings.find((dr) => dr.id === drawingId)?.name;

    return {
      estimateId: this.requestOptions.estimateId,
      drawingName: drawingName,
    };
  }

  private getTreeBywbsDataField(wbsDataField) {
    if (wbsDataField === 'workBreakdown1') {
      return this.workBreakdownTrees.find((wbsTree) => wbsTree.name === 'Work Breakdown');
    } else {
      return this.workBreakdownTrees.find(
        (wbsTree) => wbsTree.name.charAt(0).toLowerCase() + wbsTree.name.slice(1) === wbsDataField
      );
    }
  }

  private onRowUpdating = (event) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    const newValue = event.newData[updatePropertyName];
    const previousValue = event.oldData[updatePropertyName];

    if (!newValue || !previousValue) {
      this.updatePropertyName = updatePropertyName;
    }

    // Skip dialog if we're programmatically applying a confirmed edit or if dialog is already open
    if (this.isApplyingConfirmedEdit || this.isGroupEditDialogOpen) {
      return;
    }

    // Check if grouping is applied
    const isGroupingApplied = this.mepGrid?.dxGrid?.instance?.getVisibleColumns()?.some(
      (col) => col.groupIndex !== undefined && col.groupIndex >= 0
    );

    if (isGroupingApplied) {
      // Check localStorage for user preference
      const dontShowAgain = localStorage.getItem(summaryGrid_dontShowGroupEditWarning) === 'true';

      if (!dontShowAgain) {
        // Cancel the default update behavior - this prevents the grid from auto-saving
        event.cancel = true;
        
        // Set flag to prevent multiple dialogs
        this.isGroupEditDialogOpen = true;
        
        // Show confirmation dialog
        const dialogRef = this.dialogService.customDialog(
          createDialogOptions({
            title: this.translocoService.translate(`${featureScopeName}.grid.confirmEditDialog.title`),
            message: this.translocoService.translate(`${featureScopeName}.grid.confirmEditDialog.message`),
            primaryButtonText: this.translocoService.translate(
              `${featureScopeName}.grid.confirmEditDialog.saveChangesButton`
            ),
            secondaryButtonText: this.translocoService.translate(
              `${featureScopeName}.grid.confirmEditDialog.cancelButton`
            ),
            showDontShowAgain: true,
            dontShowAgainText: this.translocoService.translate(
              `${featureScopeName}.grid.confirmEditDialog.checkboxLabel`
            ),
            dialogWidth: '500px',
            wrapperClass: 'summary-edit-confirm-dialog',
          })
        );

        dialogRef.afterClosed$.pipe(take(1)).subscribe((result) => {
          // Reset dialog open flag first
          this.isGroupEditDialogOpen = false;
          
          // Store preference if checkbox was checked (regardless of confirmed or cancelled)
          if (typeof result === 'object' && result !== null && result.dontShowAgain) {
            localStorage.setItem(summaryGrid_dontShowGroupEditWarning, 'true');
          }

          if (typeof result === 'object' && result !== null && result.confirmed) {
            // User confirmed - apply the changes
            const gridInstance = this.mepGrid?.dxGrid?.instance;
            if (gridInstance) {
              // Set flag to prevent recursive dialog
              this.isApplyingConfirmedEdit = true;
              
              // Use setTimeout to ensure we're outside the current event cycle
              requestAnimationFrame(() => {
                try {
                  // Apply the edit programmatically
                  gridInstance.cellValue(event.key, updatePropertyName, newValue);
                  gridInstance.saveEditData();
                } finally {
                  // Reset flag after save completes
                  requestAnimationFrame(() => {
                    this.isApplyingConfirmedEdit = false;
                  });
                }
              });
            }
          } else {
            // User cancelled - reset to original value and cancel edit mode
            const gridInstance = this.mepGrid?.dxGrid?.instance;
            if (gridInstance) {
              gridInstance.cancelEditData();
            }
          }
        });
      }
    }
  };

  private onRowUpdated = (event) => {
    if (this.updatePropertyName) {
      this.emptyValueChanged.emit(<keyof EstimateLineItem>this.updatePropertyName);
      this.updatePropertyName = '';
    }
  };

  private onContentReady = (event) => {
    this.addNoDataText(event);
    const dataSources = this.gridOptions.dataSource as DataSource;
    this.emptyGridStatus.emit(dataSources?.items().length === 0);
  };

  private onCellPrepared = (event) => {
    if (
      event.rowType === 'data' &&
      event.column.allowEditing &&
      event.data.isDesignation &&
      event.column.dataField !== 'supplier'
    ) {
      event.cellElement.classList.add('read-only-cell');
    }
  };

  private onEditorPreparing = (event) => {
    if (event.dataField === 'discountMultiplier' && event.row?.data?.isDesignation) {
      event.component.cancelEditData();
    }

    if (event.dataField === 'netPrice' && event.row?.data?.isDesignation) {
      event.component.cancelEditData();
    }

    if (event.dataField === 'labor' && event.row?.data?.isDesignation) {
      event.component.cancelEditData();
    }

    // Existing logic for discount multiplier
    if (event.dataField === 'discountMultiplier' && event.row?.data.unitPrice === 0) {
      event.component.cancelEditData();
    }
  };

  private onOptionChanged = (event) => {
    if (event.fullName.match(/columns\[\d+].sortOrder/)) {
      event.component.instance().columnOption(this.summaryGridColumnDefinition.isDesignation.dataField, {
        sortOrder: 'desc',
        sortIndex: this.summaryGridColumnDefinition.isDesignation.sortIndex,
      });
      event.component.instance().columnOption(this.summaryGridColumnDefinition.itemId.dataField, {
        sortOrder: 'asc',
        sortIndex: this.summaryGridColumnDefinition.itemId.sortIndex,
      });
    } else if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    }
  };

  private onSelectionChanged = (event) => {
    this.selectedRows$.next(event.selectedRowsData || []);
  };

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';

      if (this.isColumnFilterActive) {
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataClearFiltersText')}`);
      } else {
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText1_of_2')} `);

        const takeoffLink = document.createElement('a');
        takeoffLink.id = 'noDataSpanTakeoffLink';
        takeoffLink.style.cursor = 'pointer';
        takeoffLink.style.fontWeight = 'bold';
        takeoffLink.href = 'javascript:;';
        takeoffLink.append(`${this.translocoService.translate('newSummary.grid.noDataTextNavigateLink')} `);
        takeoffLink.onclick = () => {
          this.router.navigate(['/graphical-takeoff']);
        };
        replaceNoDataSpan.append(takeoffLink);
        replaceNoDataSpan.append(`${this.translocoService.translate('newSummary.grid.noDataText2_of_2')}`);
      }
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }

  private showCellNotification = (cell: { data?: any; column?: Column }) => {
    if (cell.column.dataField === this.summaryGridColumnDefinition.unitPrice.dataField) {
      return this.showPricingUpdateCellNotification(cell);
    }
  };

  private showPricingUpdateCellNotification(cell) {
    const notification = greenCellNotificationOption();
    notification.visible = this.priceUpdateItems[cell.data.itemId];
    return notification;
  }

  private localizeNumber = (
    value: any,
    type: NumberStyles,
    minimumFractionDigits: number,
    maximumFractionDigits: number
  ) => {
    return this.translocoLocaleService.localizeNumber(value, type, undefined, {
      minimumFractionDigits,
      maximumFractionDigits,
    });
  };

  private setupSummaryTotals() {
    return {
      totalsLabelText: this.translocoService.translate('newSummary.grid.totals'),
      groupItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.priceTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 2, 2),
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          showInGroupFooter: false,
          alignByColumn: true,
          showInColumn: this.summaryGridColumnDefinition.laborTotal.dataField,
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 3, 3),
        },
      ],
      totalItems: [
        {
          column: this.summaryGridColumnDefinition.priceTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'currency', 2, 2),
        },
        {
          column: this.summaryGridColumnDefinition.laborTotal.dataField,
          summaryType: 'sum',
          customizeText: (e) => this.localizeNumber(e.value, 'decimal', 3, 3),
        },
      ],
    };
  }

  private customLoad(gridStoreKey: string): any {
    return this.userSettingsApi.userSettings()?.[gridStoreKey];
  }

  private customSave(state: any, gridStoreKey: string) {
    // Store only column settings and exclude estimate-specific data
    const settingsToStore = {
      columns: state.columns, // Stores visibility, width and order
      filterValues: state.filterValues,
      filterPanel: state.filterPanel,
    };
    this.userSettingsApi.updateUserSettings(gridStoreKey, settingsToStore);
  }

  private setupGridOptions() {
    // config
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.remoteOperations = {
      filtering: true,
      paging: true,
      grouping: true,
      sorting: true,
      summary: true,
    };

    // Add state storing configuration to persist column settings

    this.gridOptions.stateStoring = {
      enabled: true,
      type: 'custom',
      customSave: (state) => {
        this.customSave(state, summaryGrid_settingsKey);
      },
      customLoad: () => {
        return this.customLoad(summaryGrid_settingsKey);
      },
    };
    this.gridOptions.scrolling = createScrollOptions({
      showScrollbar: 'onHover',
      mode: 'virtual',
      rowRenderingMode: 'virtual',
    });
    this.gridOptions.paging.pageSize = 100;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      showCheckBoxesMode: 'always',
      allowSelectAll: true,
    });
    this.gridOptions.extensionMethods = createExtensionMethods({
      showCellNotification: this.showCellNotification,
      loadCellLookupData: this.loadCellLookupData,
    });
    this.gridOptions.summary = this.setupSummaryTotals();

    // event handlers
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onCellPrepared = this.onCellPrepared;
    this.gridOptions.onEditorPreparing = this.onEditorPreparing;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onSelectionChanged = this.onSelectionChanged;
    this.gridOptions.grouping.onGroupingSelectionChanged = this.onGroupingSelectionChanged.bind(this);
  }

  private setupToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.showColumnGrouping = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'summary-download-bom',
        dataProductId: 'downloadBomButton',
        itemClicked: () => {
          this.downloadBom();
        },
        iconOnly: true,
        templateCssClass: 'ticons ticons-file_download',
        tooltipText: this.translocoService.translate('summary.footer.downloadBom'),
      },
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.selectedRows$.asObservable().pipe(map((rows) => !(rows.length > 0))),
        id: 'summary-send-for-quote',
        itemClicked: () => {
          if (!this.isQuotePanelVisible) {
            this.initializeNewQuoteModel();
            this.toggleQuotePanelVisible(true);
          }
        },
        imageSrc: 'assets/images/send-quote.svg',
        tooltipText$: this.selectedRows$.asObservable().pipe(
          map((rows) => {
            return this.translocoService.translate(
              rows.length > 0 ? 'newSummary.sendQuote.sendForQuote' : 'newSummary.sendQuote.sendForQuoteDisabled'
            );
          })
        ),
      },
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.disableGetPriceButton$,
        id: 'summary-get-supplier-prices',
        dataProductId: 'getSupplierPricesButton',
        itemClicked: () => {
          this.onGetPricesClicked();
        },
        templateCssClass: 'theme-button-outline',
        text: this.translocoService.translate('newSummary.pricing.getPrice'),
        tooltipText$: this.tooltipTextGetPriceButton$,
      },
      {
        ...defaultCustomButtonToolbarItem,
        hideItem$: this.hideNotifications$,
        id: 'summary-notifications-toolbar-item',
        imageSrc: 'assets/images/warning.svg',
        location: 'before',
        popupTemplateRef: this.notificationsTemplate,
        showPopupOnClick: true,
        tooltipText: this.translocoService.translate('newSummary.notifications.notificationsHeading'),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        hideItem$: this.hideNotificationsFilteredLabel$,
        id: 'summary-notifications-filter-applied-toolbar-item',
        location: 'before',
        htmlTemplateRef: this.notificationsFilterApplied,
      },
    ];
    this.gridOptions.toolbarOptions.showColumnPicker = true;
  }

  clearNotificationsFilter() {
    this.summaryFacade.clearNotificationsFilter();
  }

  private onGetPricesClicked() {
    if (!this.selectedRows$.value.some((row) => this.isUnsupportedItemForSupplierPricing(row))) {
      this.publishItemsForDistributorPricing();
      return;
    }

    let unsupportedItemsWarning = this.isSupplierPricingEnabled()
      ? `${featureScopeName}.grid.supplierPrices.unsupportedItemsWithoutPriceCodeWarning`
      : `${featureScopeName}.grid.supplierPrices.unsupportedItemsWarning`;

    const title = `${unsupportedItemsWarning}.title`;
    const message = `${unsupportedItemsWarning}.message`;
    const continueButtonText = `${unsupportedItemsWarning}.continue`;
    const cancelButtonText = `${unsupportedItemsWarning}.cancel`;

    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(title),
      message: this.translocoService.translate(message),
      primaryButtonText: this.translocoService.translate(continueButtonText),
      secondaryButtonText: this.translocoService.translate(cancelButtonText),
      dialogWidth: '600px',
    });

    const result = this.dialogService.customDialog(dialogOptions);
    result.afterClosed$.subscribe((response) => {
      if (response) {
        this.publishItemsForDistributorPricing();
      }
    });
  }

  private isUnsupportedItemForSupplierPricing(item: EstimateLineItem): boolean {
    if (this.isSupplierPricingEnabled()) {
      if (item.catalog !== Catalog.ItemLibrary) {
        return this.unsupportedSupplierPricingCatalogs.includes(item.catalog);
      }
      return !this.checkPriceCode(item);
    }

    const unsupportedSupplierPricingCatalogs: Catalog[] = this.unsupportedSupplierPricingCatalogs.filter(
      (catalog) => catalog !== Catalog.ItemLibrary
    );
    return (
      unsupportedSupplierPricingCatalogs.includes(item.catalog) ||
      (item.catalog === Catalog.ItemLibrary && !item.componentProperties?.upc)
    );
  }

  private checkPriceCode(item: EstimateLineItem) {
    return this.contentViewType == ContentViewType.UK
      ? !!item.componentProperties?.tsi
      : !!item.componentProperties?.upc;
  }

  private publishItemsForDistributorPricing() {
    this.toggleBusySpinner(true);

    this.stateService.publishItemsForDistributorPricing(
      this.applicationId,
      this.estimate?.id,
      <PricingItem[]>(
        this.filterSupplierPricingItems(this.selectedRows$.value).map(this.mapDistributorPricingItem.bind(this))
      )
    );

    this.stateService.isPublishItemsForDistributorPricingSuccess$.pipe(take(1)).subscribe(() => {
      this.router.navigate(['/summary/pricing']);
      this.toggleBusySpinner(false);
    });

    this.stateService.isPublishItemsForDistributorPricingFailure$.pipe(take(1)).subscribe(() => {
      this.toastService.error(this.translocoService.translate('newSummary.pricing.getPriceRequestFailedMessage'));
      this.toggleBusySpinner(false);
    });
  }

  private mapDistributorPricingItem(item): PricingItem {
    const pricingItem: PricingItem = {
      itemDescription: item.itemDescription,
      quantity: item.quantityCount || item.quantityLength,
      size: item.sizeString,
      uom: item.priceQuantity,
      budget: item.priceTotal,
      identifier: item.catalog == Catalog.ItemLibrary ? item.componentProperties.upc : item.itemId,
      source: undefined,
      componentInstanceIds: [...item.id],
    };
    switch (item.catalog) {
      case Catalog.ItemLibrary:
      case Catalog.UpcCode:
        pricingItem.source = IdentifierSource.UPCCODE;
        break;
      default:
        pricingItem.source = IdentifierSource.TOPAZID;
    }
    return pricingItem;
  }

  customizeExcelCell(options): any {
    if (options.gridCell.rowType === 'data') {
      if (options.excelCell.value && options.gridCell.value) {
        options.excelCell.value = options.gridCell.value;
      }

      switch (options.gridCell.column.dataField) {
        case 'quantityCount':
          if (options.gridCell.data.quantityCount === 0) {
            options.excelCell.value = null;
          }
          break;
        case 'quantityLength':
          if (options.gridCell.data.quantityLength === 0) {
            options.excelCell.value = null;
          }
          break;
        case 'discountMultiplier':
          options.excelCell.numFmt = '0.000';
          if (options.gridCell.data.unitPrice === 0) {
            options.excelCell.value = null;
          }
          break;
        case 'unitPrice':
        case 'netPrice':
        case 'priceTotal':
          options.excelCell.numFmt = '0.00';
          break;

        case 'laborTotal':
        case 'labor':
          options.excelCell.numFmt = '0.000';
          break;
      }
    } else if (options.gridCell.rowType === 'totalFooter') {
      options.excelCell.value = options.gridCell.value;
      options.excelCell.numFmt = options.gridCell.column.dataField === 'laborTotal' ? '0.000' : '0.00';
    } else if (options.gridCell.rowType === 'group') {
      switch (options.gridCell.column.dataField) {
        case 'drawingId':
          const drawingId = options.gridCell.value;
          const drawingDetails = this.getDrawingDetails(drawingId);

          if (!drawingDetails.drawingName || drawingDetails.estimateId === drawingId) {
            const noDrawingTranslation = this.translocoService.translate('summary.grouping.noDrawing');
            options.excelCell.value = `${options.gridCell.column.caption}: ${noDrawingTranslation}`;
          } else {
            options.excelCell.value = `${options.gridCell.column.caption}: ${drawingDetails.drawingName}`;
          }
          break;
      }
    }
  }

  onPricingStatusHidden(e: { isSuccess: boolean; isPartialSuccess: boolean; isFinal: boolean }) {
    if (e.isSuccess && !e.isFinal) return;

    this.isGridLoadPanelDisabled = false;

    if (e.isSuccess) {
      this.toastService.success(`${this.translocoService.translate('summary.grid.priceUpdateSuccessMessage')}`);
      this.reloadGridData();
    } else if (e.isPartialSuccess) {
      this.toastService.error(`${this.translocoService.translate('summary.grid.priceUpdatePartialSuccessMessage')}`);
      this.reloadGridData();
    } else {
      this.toastService.error(`${this.translocoService.translate('summary.grid.priceUpdateFailedMessage')}`);
    }
  }

  onQuotePanelSendQuoteClicked(sendQuoteModel) {
    // Flatten the selected item Ids into a single array
    const itemIds: string[] = [];
    this.selectedRows$.value.forEach((item) => itemIds.push(...item.id));

    combineLatest([this.stateService.customer$, this.stateService.selectedEstimate$])
      .pipe(
        take(1),
        map(([customer, estimate]) => {
          const createQuoteModel: QuoteCreateRequestModel = {
            attachments: sendQuoteModel.attachments,
            customerName: customer.accountName,
            isSplitPriceLabourUnitEnabled: true,
            estimateId: estimate.id,
            estimateLineItemIds: itemIds,
            estimateName: estimate.name,
            estimateNumber: estimate.estimateid,
            fromAddress: sendQuoteModel.fromAddress,
            fromName: sendQuoteModel.fromName,
            htmlContent: sendQuoteModel.htmlContent,
            quoteName: sendQuoteModel.subject,
            suppliers: sendQuoteModel.vendors.map((vendor) => ({
              supplierName: vendor.vendorName,
              supplierEmail: vendor.vendorEmail,
            })),
          };
          return createQuoteModel;
        }),
        concatMap((quoteCreateRequest) => this.estimateLineItemSummaryService.createAndSendQuote(quoteCreateRequest))
      )
      .subscribe({
        next: () => {
          this.toastService.success(this.translocoService.translate('newSummary.sendQuote.quoteRequestSuccessMessage'));
          this.reloadGridData();
        },
        error: () => {
          this.toastService.error(this.translocoService.translate('newSummary.sendQuote.quoteRequestFailedMessage'));
        },
      });

    this.toggleQuotePanelVisible(false);
  }

  onQuotePanelCloseClicked() {
    this.toggleQuotePanelVisible(false);
  }

  private initializeNewQuoteModel() {
    this.stateService.sessionToken$
      .pipe(
        take(1),
        map((user) => {
          return <MantaEmailRequestModel>{
            subject: '',
            fromName: user.name,
            fromAddress: user.email,
            vendors: [{ vendorName: '', vendorEmail: '' }],
            htmlContent: null,
            attachments: [],
          };
        })
      )
      .subscribe((quoteModel) => {
        this.newQuoteModel = quoteModel;
      });
  }

  onContactsPanelFormChanged(event) {
    this.quoteContactFormChanged.emit(event);
  }

  private confirmEditOnGroupedSummary() {
    const dialogOptions = createDialogOptions({
      title: this.translocoService.translate(`summary.grid.confirmEditDialog.title`),
      message: this.translocoService.translate(`summary.grid.confirmEditDialog.message`),
      primaryButtonText: this.translocoService.translate(`summary.grid.confirmEditDialog.saveChangesButton`),
      secondaryButtonText: this.translocoService.translate(`summary.grid.confirmEditDialog.cancelButton`),
      dialogWidth: '380px',
      useInnerHTML: true,
      showDontShowAgain: true,
      dontShowAgainText: this.translocoService.translate(`summary.grid.confirmEditDialog.checkboxLabel`),
      wrapperClass: '',
    });
    const deleteDialog = this.dialogService.customDialog(dialogOptions);
    deleteDialog.afterClosed$.subscribe((dialogResult) => {});
  }

  private toggleQuotePanelVisible(isVisible: boolean) {
    this.isQuotePanelVisible = isVisible;
    this.cd.markForCheck();
  }

  private toggleBusySpinner(isBusy: boolean) {
    this.isBusy = isBusy;
    this.cd.markForCheck();
  }

  private onGroupingSelectionChanged(groupKeys: string[]) {
    this.requestOptions.groupKeys = [...groupKeys];
  }

  private setupGetPriceButtonOptions() {
    this.disableGetPriceButton$ = combineLatest([
      this.selectedRows$.asObservable(),
      this.distributorManagementApi.loadedRelationships$,
    ]).pipe(
      map(([rows, relationships]) => {
        const hasApprovedRelationships = relationships?.items?.length > 0;
        const hasValidRows = this.filterSupplierPricingItems(rows).length > 0;
        return !hasApprovedRelationships || !hasValidRows;
      }),
      takeUntilDestroyed(this.destroyRef)
    );

    this.tooltipTextGetPriceButton$ = combineLatest([
      this.selectedRows$.asObservable(),
      this.distributorManagementApi.loadedRelationships$,
    ]).pipe(
      filter(([_, relationships]) => relationships !== null && relationships !== undefined),
      map(([rows, relationships]) => {
        const hasApprovedRelationships = relationships?.items?.length > 0;
        const hasValidRows = this.filterSupplierPricingItems(rows).length > 0;

        if (!hasApprovedRelationships) {
          return this.translocoService.translate('newSummary.pricing.noApprovedDistributors');
        }

        return this.translocoService.translate(
          hasValidRows ? 'newSummary.pricing.getPrice' : 'newSummary.pricing.selectToGetPrice'
        );
      }),
      takeUntilDestroyed(this.destroyRef)
    );
  }

  private filterSupplierPricingItems(items: EstimateLineItem[]): EstimateLineItem[] {
    return items.filter((item) => !this.isItemUnsupportedForSupplierPricing(item));
  }

  private isItemUnsupportedForSupplierPricing(item: EstimateLineItem): boolean {
    if (this.isSupplierPricingEnabled()) {
      return this.unsupportedSupplierPricingCatalogs.includes(item.catalog);
    } else {
      const unsupportedSupplierPricingCatalogs: Catalog[] = this.unsupportedSupplierPricingCatalogs.filter(
        (catalog) => catalog !== Catalog.ItemLibrary
      );
      return (
        unsupportedSupplierPricingCatalogs.includes(item.catalog) ||
        (item.catalog === Catalog.ItemLibrary && !item.componentProperties?.upc)
      );
    }
  }
}
