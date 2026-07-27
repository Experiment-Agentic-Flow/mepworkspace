import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  signal,
  Signal,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  amberCellNotificationOption,
  createExtensionMethods,
  createSelectionOptions,
  createMEPCellNotification,
  greenCellNotificationOption,
  MEPGridComponent,
  MEPGridOptions,
  createScrollOptions,
  MepGridApi,
} from '@hcworkspace/shared/user-interface/mep-grid';
import {
  EstimateLineItemSummaryService,
  SummaryFacade,
  SummaryRequestOptions,
  StateService,
  PricingUpdateFacade,
} from '@hcworkspace/hcui/takeoff/summary/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { filter, map, startWith, switchMap, take, withLatestFrom } from 'rxjs/operators';
import { SummaryGridConfigFactory } from './configuration/summary-grid-config-factory';
import $ from 'jquery';
import { BehaviorSubject, combineLatest, lastValueFrom, Observable } from 'rxjs';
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
import { EstimateLineItem, LaborOrigin } from '@hcworkspace/takeoff/estimate/model';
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
import { AssemblyType } from '@hcworkspace/data-models/estimate-models';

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
  private mepGridApi: MepGridApi;

  @Output() emptyValueChanged = new EventEmitter<keyof EstimateLineItem>();
  @Output() quoteContactFormChanged = new EventEmitter();
  @Output() emptyGridStatus = new EventEmitter<boolean>();

  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('notificationsTemplate', { static: true }) notificationsTemplate: TemplateRef<any>;
  @ViewChild('notificationsFilterApplied', { static: true }) notificationsFilterApplied: TemplateRef<any>;
  @ViewChild('downloadBomTemplate', { static: true }) downloadBomTemplate: TemplateRef<void>;

  private readonly featureFlagsApi = inject(FeatureFlagsApi);
  private readonly distributorManagementApi = inject(DistributorManagementApi);
  private readonly isSupplierPricingEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_SupplierPricing_CustomItems
  );
  private readonly isDesignationsEditPriceLaborEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_Designations_EditPriceLabor
  );
  private readonly isDxLoaderReplacementEnabled: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_DxLoaderReplacement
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
  private readonly unsupportedSupplierPricingCatalogs = this.isSupplierPricingEnabled()
    ? [Catalog.Custom, Catalog.BuildingData, Catalog.Luckins, Catalog.LuckinsIGH]
    : [Catalog.Custom, Catalog.BuildingData, Catalog.ItemLibrary, Catalog.Luckins, Catalog.LuckinsIGH];

  private contentViewType: string;
  private activeGroupKeys = signal<string[]>([]);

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
    private pricingUpdateFacade: PricingUpdateFacade,
    private readonly dialogService: MepDialogService,
    private readonly userSettingsApi: UserSettingsApi
  ) {
    this.stateService.selectedEstimate$.pipe(takeUntilDestroyed()).subscribe((estimate) => (this.estimate = estimate));

    this.summaryFacade.createAndSendQuoteSuccess$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.success(this.translocoService.translate('newSummary.sendQuote.quoteRequestSuccessMessage'));
      this.reloadGridData();
    });

    this.summaryFacade.createAndSendQuoteError$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.toastService.error(this.translocoService.translate('newSummary.sendQuote.quoteRequestFailedMessage'));
    });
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

        this.gridOptions.dataSource = this.estimateLineItemSummaryService.getSummaryDataSource(
          selectedEstimateId,
          this.activeGroupKeys
        );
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

    this.pricingUpdateFacade.pricingUpdateStatus$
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

  onGridApiReady(gridApi) {
    this.mepGridApi = gridApi;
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

  protected downloadBom() {
    this.exportDataGrid(this.selectedRows$.value.length > 0);
  }

  private exportDataGrid(areSelectedRows: boolean) {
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

    // Handle edit if grouping is applied
    if (this.mepGridApi.isGroupingApplied()) {
      event.cancel = lastValueFrom(this.showGroupEditConfirmationDialog().pipe(take(1)));
      event.cancel.then((isCancelled) => {
        if (isCancelled) {
          this.mepGrid.dxGrid.instance.cancelEditData();
        }
      });
    }
  };

  private showGroupEditConfirmationDialog() {
    return this.dialogService
      .customDialog(
        createDialogOptions({
          title: this.translocoService.translate(`${featureScopeName}.grid.confirmEditDialog.title`),
          message: this.translocoService.translate(`${featureScopeName}.grid.confirmEditDialog.message`),
          primaryButtonText: this.translocoService.translate(
            `${featureScopeName}.grid.confirmEditDialog.saveChangesButton`
          ),
          secondaryButtonText: this.translocoService.translate(
            `${featureScopeName}.grid.confirmEditDialog.cancelButton`
          ),
          doNotShowAgainOptions: {
            key: summaryGrid_dontShowGroupEditWarning,
          },
          dialogWidth: '500px',
          useInnerHTML: true,
          wrapperClass: 'summary-edit-confirm-dialog',
        })
      )
      .afterClosed$.pipe(map((confirmed) => !confirmed));
  }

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
      event.column.dataField !== 'supplier' &&
      ((event.column.dataField !== 'netPrice' && event.column.dataField !== 'labor') ||
        !this.isEditableDesignation(event.data))
    ) {
      event.cellElement.classList.add('read-only-cell');
    }
  };

  private onEditorPreparing = (event) => {
    if (event.dataField === 'discountMultiplier' && event.row?.data?.isDesignation) {
      event.component.cancelEditData();
    }

    if (
      event.dataField === 'netPrice' &&
      event.row?.data?.isDesignation &&
      !this.isEditableDesignation(event.row?.data)
    ) {
      event.component.cancelEditData();
    }

    if (event.dataField === 'labor' && event.row?.data?.isDesignation && !this.isEditableDesignation(event.row?.data)) {
      event.component.cancelEditData();
    }

    // Existing logic for discount multiplier
    if (event.dataField === 'discountMultiplier' && event.row?.data.unitPrice === 0) {
      event.component.cancelEditData();
    }
  };

  private isEditableDesignation = (data) => {
    return this.isDesignationsEditPriceLaborEnabled() && data.assemblyType === AssemblyType.Count;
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

    if (cell.column.dataField === this.summaryGridColumnDefinition.labor.dataField) {
      return this.showLaborCellNotification(cell);
    }

    return;
  };

  private showPricingUpdateCellNotification(cell) {
    const notification = greenCellNotificationOption();
    notification.visible = this.priceUpdateItems[cell.data.itemId];
    return notification;
  }

  private showLaborCellNotification(cell: { data?: any; column?: Column }) {
    if (!cell?.column) {
      return;
    }

    if (cell.data?.laborOrigin === LaborOrigin.UserDefined) {
      return createMEPCellNotification({
        iconMode: 'image',
        iconImageUrl: './assets/images/user-icon.svg',
        tooltip: this.translocoService.translate('takeoffSharedUi.notifications.laborUserIconTooltip'),
        visible: true,
      });
    }

    if (!(cell.data?.[cell.column.dataField] > 0)) {
      const notification = amberCellNotificationOption();
      notification.tooltip = this.translocoService.translate('takeoffSharedUi.notifications.missingLaborTooltip');
      notification.visible = true;
      return notification;
    }

    return;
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
    const globalSettings = this.userSettingsApi.userSettings()?.[gridStoreKey];
    if (!globalSettings?.columns || !this.estimate?.id) {
      return globalSettings;
    }

    // Read per-estimate grouping stored inside the global settings
    const estimateGrouping: Record<string, number> | undefined = globalSettings.estimateGroupings?.[this.estimate.id];

    if (estimateGrouping) {
      const columns = globalSettings.columns.map((col) => {
        const groupIndex = estimateGrouping[col.dataField];
        return groupIndex !== undefined ? { ...col, groupIndex } : col;
      });
      return { ...globalSettings, columns };
    }

    return globalSettings;
  }

  private customSave(state: any, gridStoreKey: string) {
    // Extract per-estimate grouping from column state
    const grouping: Record<string, number> = {};
    let hasGrouping = false;
    state.columns?.forEach((col) => {
      if (col.dataField && col.groupIndex >= 0) {
        grouping[col.dataField] = col.groupIndex;
        hasGrouping = true;
      }
    });

    // Strip groupIndex from columns settings are shared across estimates
    const columns = state.columns?.map(({ groupIndex, ...rest }) => rest);

    // Preserve per-estimate groupings from other estimates
    const existingSettings = this.userSettingsApi.userSettings()?.[gridStoreKey];
    const estimateGroupings = { ...(existingSettings?.estimateGroupings || {}) };
    if (this.estimate?.id) {
      if (hasGrouping) {
        estimateGroupings[this.estimate.id] = grouping;
      } else {
        delete estimateGroupings[this.estimate.id];
      }
    }

    const settingsToStore = {
      columns,
      filterValues: state.filterValues,
      filterPanel: state.filterPanel,
      estimateGroupings: Object.keys(estimateGroupings).length > 0 ? estimateGroupings : undefined,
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
    this.gridOptions.showContextMenu = true;
    this.gridOptions.showSortMenuItems = true;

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
        ...defaultCustomHtmlToolbarItem,
        id: 'summary-download-bom',
        dataProductId: 'downloadBomButton',
        htmlTemplateRef: this.downloadBomTemplate,
        tooltipText: this.translocoService.translate('summary.footer.downloadBom'),
      },
      {
        ...defaultCustomButtonToolbarItem,
        disableItem$: this.selectedRows$.asObservable().pipe(map((rows) => !(rows.length > 0))),
        id: 'summary-send-for-quote',
        itemClicked: () => {
          if (!this.isQuotePanelVisible) {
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

  private checkPriceCode(item: EstimateLineItem) {
    return this.contentViewType == ContentViewType.UK
      ? !!item.componentProperties?.tsi
      : !!item.componentProperties?.upc;
  }

  private publishItemsForDistributorPricing() {
    this.toggleBusySpinner(true);

    const items = <PricingItem[]>(
      this.filterSupplierPricingItems(this.selectedRows$.value).map(this.mapDistributorPricingItem.bind(this))
    );

    this.stateService.publishItemsForDistributorPricing(this.applicationId, this.estimate?.id, items);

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
    return {
      itemDescription: item.itemDescription,
      quantity: item.quantityCount || item.quantityLength,
      size: item.sizeString,
      uom: item.priceQuantity,
      budget: item.priceTotal,
      identifier: this.getItemIdentifier(item),
      source: this.getIdentifierSource(item),
      componentInstanceIds: [...item.id],
    };
  }

  private getItemIdentifier(item: EstimateLineItem): string {
    if (item.catalog === Catalog.ItemLibrary) {
      return this.contentViewType === ContentViewType.UK ? item.componentProperties.tsi : item.componentProperties.upc;
    }
    return item.itemId;
  }

  private getIdentifierSource(item: EstimateLineItem): IdentifierSource {
    if (item.catalog === Catalog.ItemLibrary || item.catalog === Catalog.UpcCode) {
      return this.contentViewType === ContentViewType.UK ? IdentifierSource.LUCKINS : IdentifierSource.UPCCODE;
    }
    return IdentifierSource.TOPAZID;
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
    this.summaryFacade.createAndSendQuote(itemIds, sendQuoteModel);

    this.toggleQuotePanelVisible(false);
  }

  onQuotePanelCloseClicked() {
    this.toggleQuotePanelVisible(false);
  }

  onContactsPanelFormChanged(event) {
    this.quoteContactFormChanged.emit(event);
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
    this.activeGroupKeys.set([...groupKeys]);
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
    return items.filter((item) => !this.isUnsupportedItemForSupplierPricing(item));
  }

  private isUnsupportedItemForSupplierPricing(item: EstimateLineItem): boolean {
    if (this.isSupplierPricingEnabled()) {
      return (
        this.unsupportedSupplierPricingCatalogs.includes(item.catalog) ||
        (item.catalog === Catalog.ItemLibrary && !this.checkPriceCode(item))
      );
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
