import {
  Component,
  DestroyRef,
  EventEmitter,
  inject,
  OnInit,
  Output,
  ViewChild,
  OnDestroy,
  TemplateRef,
  ChangeDetectorRef,
  signal,
  Signal,
  afterNextRender,
  Injector,
  ChangeDetectionStrategy,
} from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  createSelectionOptions,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TakeoffItemDataSourceConfig } from './configuration/takeoff-item-data-source-config';
import { TranslocoService } from '@jsverse/transloco';
import {
  ConnectFilePsetDefinition,
  PsetDefinition,
  OriginType,
  MergePropertiesDetail,
  MergedPropertySourceDetail,
  MergePropertiesSourceType,
  IMergeTakeoffItemsPayload,
} from '@hcworkspace/livecount/quantity-takeoff/model';
import {
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
  defaultSecondaryButtonToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import {
  ConnectFileItem,
  CustomPropertiesFacade,
  MergePropertiesFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { distinctUntilChanged, filter, map, pairwise, shareReplay, switchMap, take, tap } from 'rxjs/operators';
import { BehaviorSubject, combineLatest, firstValueFrom, fromEvent, merge, of, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import $ from 'jquery';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CellClickEvent, CellPreparedEvent, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { View } from '@hcworkspace/shared/estimating/grid-views/model';
import { formatDate } from '@angular/common';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { featureScopeName } from '../../transloco.scope';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { GridViewsApi } from '@hcworkspace/shared/estimating/grid-views/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { clearSelectedAnnotation, CORE_CONNECT_FILE_ITEM_ATTRIBUTES } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import {
  ActivePropertiesInfo,
  Model3D,
  PropertyInfo,
  PropertyOrigin,
  PropertyType,
  Update3DModelRequest,
} from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { cloneDeep } from 'lodash';
import { QuantityTakeoffGridsCoordinatorService } from '../../services/quantity-takeoff-grids-coordinator.service';
import { AddTakeoffWorkflow } from '../../models/add-takeoff-workflow.enum';
import { QuantityTakeoffGridsNewRowManagementService } from '../../services/quantity-takeoff-grids-new-row-management.service';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { ItemSelection } from '../../models/item-selection.model';
type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

@Component({
  selector: 'mep-quantity-takeoff-item-grid',
  templateUrl: './quantity-takeoff-item-grid.component.html',
  styleUrls: ['./quantity-takeoff-item-grid.component.scss'],
  standalone: false,
  changeDetection: ChangeDetectionStrategy.Eager,
  providers: [QuantityTakeoffGridsCoordinatorService, QuantityTakeoffGridsNewRowManagementService],
})
export class TakeoffItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) itemsGrid: MEPGridComponent;
  @ViewChild('viewSelector', { static: true }) viewSelector: TemplateRef<any>;
  @ViewChild('viewMenus', { static: true }) viewMenus: TemplateRef<any>;
  @ViewChild('manageProperties', { static: true }) managePropertiesTemplate: TemplateRef<any>;
  @ViewChild('managePropertiesButton', { static: true }) managePropertiesButtonTemplate: TemplateRef<any>;
  @ViewChild('dividerTemplate', { static: true }) dividerTemplate: TemplateRef<any>;
  @ViewChild('defineTakeoffItemsButton', { static: true }) defineTakeoffItemsButtonTemplate: TemplateRef<any>;
  @ViewChild('threeDViewToggle', { static: true }) threeDViewToggleTemplate: TemplateRef<any>;
  @ViewChild('mergeTakeoffItemsButton', { static: true }) mergeTakeoffItemsButtonTemplate: TemplateRef<any>;

  gridOptions: MEPGridOptions;
  private isTakeoffItemsAvailable = new BehaviorSubject<boolean>(false);
  private isColumnFilterActive = false;
  takeoffItems: DataSource;
  selectedView: View;
  allActivePropertiesView: View;
  readonly isGridEdited: Signal<boolean> = this.gridViewsApi.isGridEdited;
  isGridLoaded: boolean;
  currentGridStateInfo: any;
  activeColumnsList: PropertyInfo[] = [];
  inactiveColumnsList: PropertyInfo[] = [];
  areManagePropertyChangesPending: boolean;
  previousActiveColumnsList: PropertyInfo[] = [];
  previousInactiveColumnsList: PropertyInfo[] = [];
  private activeColumnsListChange$ = new Subject<PropertyInfo[]>();
  selectedEstimateId: string;
  loaderEnabled: boolean;
  ExpandedRowKeys: string[] = [];
  scrollLeft: number;
  areColumnOptionsLoaded: boolean = false;
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };
  private activeAddTakeoffWorkflow = AddTakeoffWorkflow.None;
  private scrollToEndAfterColumnUpdate = false;
  /** Controls the "Merging data conflict" popup — set when a conflict is found, cleared on cancel/confirm/failure. */
  mergeConflictSourceProperties: PropertyInfo[] | undefined;
  /** Carries the user-entered merged name across the async conflict-check → conflict-dialog gap. */
  private pendingMergedName: string | undefined;

  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() viewInactiveColumnInfo: EventEmitter<{ inactiveColumnInfo?: string[] }> = new EventEmitter();
  show3DView = true;
  activePropertiesList: ActivePropertiesInfo[] = [];
  activePropertyDefinitionsWithIds: ActivePropertiesInfo[];
  groupingDefinitionsChanged: boolean = false;
  minCountValue = 0;
  private isMergeTakeoffFeatureEnabled = this.featureFlagsApi.getFlagStatus('LC_3DQTO_MergeTakeoffItems');
  readonly isAddTakeoffWorkflowActive = signal(false);
  readonly isTriggeredFromElementGrid = signal(false);
  readonly doNotTriggerSelectionChange = signal(false);
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private dataSourceConfig: TakeoffItemDataSourceConfig,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private modelsFacade: ModelsFacade,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private estimatesApi: EstimatesApi,
    private modelsApi: ModelsApi,
    private annotationsApi: AnnotationsApi,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffGridsCoordinatorService: QuantityTakeoffGridsCoordinatorService,
    private quantityTakeoffGridsNewRowManagementService: QuantityTakeoffGridsNewRowManagementService,
    private featureFlagsApi: FeatureFlagsApi,
    private gridViewsApi: GridViewsApi,
    private readonly customPropertiesFacade: CustomPropertiesFacade,
    private readonly mergePropertiesFacade: MergePropertiesFacade
  ) {
    this.setUpEscapeKeyHandler();

    this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$
      .pipe(pairwise(), takeUntilDestroyed())
      .subscribe(([previousWorkflow, currentWorkflow]) => {
        this.activeAddTakeoffWorkflow = currentWorkflow;
        this.isAddTakeoffWorkflowActive.set(currentWorkflow !== AddTakeoffWorkflow.None);

        if (previousWorkflow === AddTakeoffWorkflow.AddItem && currentWorkflow === AddTakeoffWorkflow.None) {
          this.itemsGrid.dxGrid?.instance.option('editing.mode', 'cell');
        }
      });

    this.quantityTakeoffManagerFacade.clearRowsSelection$.pipe(takeUntilDestroyed()).subscribe(() => {
      this.doNotTriggerSelectionChange.set(true);
      this.itemsGrid.dxGrid.instance.deselectAll();
      this.doNotTriggerSelectionChange.set(false);
    });
  }

  ngOnInit(): void {
    this.gridViewsApi.setGridEdited(false);
    this.gridViewsApi
      .updateGridViewSuccessEvent$()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => {
        this.gridViewsApi.setGridEdited(false);
      });
    // Custom and merge properties are pre-loaded by their resolvers — append once on init
    this.appendActivatedProperties();
    this.initializeGridWithEstimateData();
  }

  /* This method is specifically designed to initialize the Quantity takeoff manager on isTakeoffManagerLoaded subscription.
 It is crucial that this method is not invoked from any other part of the codebase.
 Calling this method from elsewhere could lead to unintended behavior or system instability.
 Ensure that all initialization logic on isTakeoffManagerLoaded subscription is contained within this method. */
  initializeOnTakeoffManagerLoaded() {
    this.quantityTakeoffManagerFacade.takeoffManagerLoadedSuccess$
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(({ parentId }) => {
        // Handle detail row (element grid) load completion.
        // When expanding a master row, onCellPrepared shows a loader because the detail row
        // (element grid) loading takes time. Once the detail row data is successfully loaded,
        // parentId will be present, and we remove the loader here.
        if (parentId) {
          if (this.loaderEnabled) {
            this.endCustomLoading();
          }
          return;
        }

        // When columns are added/removed/reordered through the Manage Properties feature,
        // this flag is set to true, and we need to apply those changes before continuing
        if (this.areManagePropertyChangesPending) {
          this.handleManagePropertiesChanges();
          this.viewInactiveColumnInfo.emit({
            inactiveColumnInfo: this.inactiveColumnsList ? this.inactiveColumnsList.map((col) => col.id) : [],
          });
        } else if (this.loaderEnabled) {
          this.endCustomLoading();
        } else {
          this.isGridLoaded = true;
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
        }
      });
  }

  onElementGridUpdating() {
    this.beginCustomLoading();
  }

  onElementUpdated() {
    this.endCustomLoading();
    (this.itemsGrid.dxGrid.dataSource as DataSource).reload();
  }

  downloadTakeoffItems() {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();

    this.excelExporter
      .exportDataGrid({
        component: this.itemsGrid.dxGrid.instance,
        worksheet,
        customizeCell: (options: any) => {
          this.customizeExcelCell(options);
        },
        selectedRowsOnly: false,
      })
      .then(() => {
        worksheet.spliceRows(1, 0, [this.translocoService.translate(featureScopeName + '.downloadTakeoffData.label')]);
        worksheet.getCell('A1').alignment = { horizontal: 'center' };
        worksheet.getCell('A1').font = { italic: true, bold: true };
        worksheet.mergeCells(1, 1, 1, worksheet.columnCount);
        worksheet.views = [{ state: 'frozen', ySplit: 2 }];

        let fileName = `${this.translocoService.translate(
          featureScopeName + '.downloadTakeoffData.label'
        )} ${formatDate(new Date(), 'yyyy-MM-dd-HH-mm', 'en')}.xlsx`;

        workbook.xlsx.writeBuffer().then((buffer) => {
          this.fileSaver.saveAs(new Blob([buffer], { type: 'application/octet-stream' }), fileName);
        });
      });
  }

  customizeExcelCell(options: any): any {
    if (options.gridCell.rowType === 'data') {
      switch (options.gridCell.column.dataField) {
        case 'itemType':
        case 'jobModelId':
          options.excelCell.value = this.gridConfig.getCustomCellDisplayValue(options.gridCell);
          break;
      }
    }
  }

  onAddTakeoffCancel() {
    this.quantityTakeoffGridsNewRowManagementService.cancelNewRowChanges();
    this.quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.None);
  }

  onAddTakeoffCommit() {
    this.beginCustomLoading();
    this.quantityTakeoffGridsNewRowManagementService.commitNewRowChanges();
    this.quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.None);
  }

  selectedElementTakeoffId(takeoffId: string) {
    this.selectedTakeoffId.emit(takeoffId);
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;

      if (data) {
        let cellData = data[column];
        //emitted 'clearSelectedAnnotation' string in order to deselect the selected annotation on clicking away from the cell
        this.selectedTakeoffId.emit(cellData?.quantityTakeoffId ?? clearSelectedAnnotation);
      }
    }
  };

  updateGridState() {
    const gridState = { ...this.selectedView.gridConfig };

    this.addMissingColumnsToGridState(gridState);

    this.currentGridStateInfo = gridState;
    this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    this.itemsGrid?.dxGrid?.instance.state(gridState);
    this.viewInactiveColumnInfo.emit({
      inactiveColumnInfo: this.selectedView.inactiveColumnsInfo,
    });

    this.updateActiveColumnsList();
    this.loadActiveColumnsDetails();
  }

  /**
   * Adds missing columns from gridOptions to the grid state configuration.
   * This ensures all available columns are represented in the state, even if hidden.
   * New columns are appended after existing visible columns with incremented visible indices.
   *
   * @param gridState The current grid state configuration to be updated
   */
  private addMissingColumnsToGridState(gridState: any): void {
    // Get existing column data fields from grid state
    const existingDataFields = gridState.columns.map((column) => column.dataField);

    // Calculate the maximum visible index from grid options to use as starting point
    const maxVisibleIndex = Math.max(...gridState.columns.map((column) => column.visibleIndex || 0));

    // Find columns in gridOptions that are not in the current grid state
    const missingColumns = this.gridOptions.columns.filter((column) => !existingDataFields.includes(column.dataField));

    // Append missing columns to grid state with incremented visible indices
    let currentVisibleIndex = maxVisibleIndex;
    missingColumns.forEach((column) => {
      gridState.columns = [
        ...gridState.columns,
        {
          dataField: column.dataField,
          name: column.name,
          dataType: column.dataType,
          width: column.width,
          fixed: column.fixed,
          visible: false,
          visibleIndex: ++currentVisibleIndex,
        },
      ];
    });
  }

  private updateActiveColumnsList() {
    if (!this.activeColumnsList?.length || !this.currentGridStateInfo?.columns?.length) {
      return;
    }
    // Sort active columns to match the order defined in grid state
    this.sortActiveColumnsByGridState(this.activeColumnsList, this.currentGridStateInfo.columns);

    // Update visibility status for each active column based on grid state
    this.activeColumnsList.forEach((col) => {
      const column = this.currentGridStateInfo.columns.find((c) => c.name === col.id);
      col.isHidden = !column?.visible;
    });

    // Store the current state for potential rollback scenarios
    this.updatePreviousActiveColumnsList(this.activeColumnsList);
  }

  /**
   * Sorts active columns array to match the visible index order from grid state.
   * This ensures the active columns list reflects the user's column arrangement in the grid.
   *
   * @param activeColumns - The array of PropertyInfo objects to be sorted in place
   * @param gridStateColumns - The grid state columns containing visibleIndex for each column
   */
  private sortActiveColumnsByGridState(activeColumns: PropertyInfo[], gridStateColumns: any[]): void {
    activeColumns.sort((a, b) => {
      // Find the visible index for column 'a' from grid state
      const aVisibleIndex = gridStateColumns.find((gridCol) => gridCol.name === a.id).visibleIndex;
      // Find the visible index for column 'b' from grid state
      const bVisibleIndex = gridStateColumns.find((gridCol) => gridCol.name === b.id).visibleIndex;
      // Sort in ascending order by visible index
      return aVisibleIndex - bVisibleIndex;
    });
  }

  private loadActiveColumnsDetails() {
    let activeColumnsInView = this.selectedView.gridConfig?.columns
      .filter((col) => col.visible)
      .map((column) => {
        return { text: is3DProperty(column.name) ? column.name : column.caption, id: column.name };
      });
    this.activeColumnsListChange$.next(activeColumnsInView);
  }

  saveCurrentGridState() {
    this.gridViewsApi.updateGridView(this.selectedView.id, 'Value', {
      gridConfig: this.currentGridStateInfo,
      inactiveColumnsInfo: this.inactiveColumnsList?.map((col) => col.id),
    });
  }

  onColumnConfigurationApplied(updatedActiveColumns: PropertyInfo[]) {
    if (!this.isActiveColumnsListChanged(updatedActiveColumns, this.previousActiveColumnsList)) {
      return;
    }
    // Update the active columns list with the new active columns
    this.activeColumnsList = updatedActiveColumns.slice();

    // inactiveColumnsList is only populated once on initial load and is never updated by the child container
    // (which only emits activeColumnsList on Apply). Remove newly activated properties from it to keep in sync.
    const activeIds = new Set(this.activeColumnsList.map((col) => col.id));
    this.inactiveColumnsList = this.inactiveColumnsList.filter((col) => !activeIds.has(col.id));

    // Handle 3D properties: dispatch model update
    const active3DProperties = this.activeColumnsList.filter((column) => is3DProperty(column.id));

    if (active3DProperties.length > 0) {
      const pSetsByModel = this.convertActivated3DPropertiesToActivePropertiesInfo(active3DProperties);
      // Since the model update is in progress, update the grid config with the most recent active properties.
      // Do not use this method to update the models in other scenarios
      this.gridConfig.updateActivePropertiesInModelsList(pSetsByModel);
      // Create the update request array
      const update3DModelRequests = this.createModelUpdateRequests(pSetsByModel);

      // Dispatch action to update models with the new active properties
      this.modelsApi.updateModels(update3DModelRequests);
    }

    // Handle custom properties: save via PSet service only when new ones were added.
    // Note: The save operation completes quickly (single PSet definition update). If latency
    // increases in the future, add a loading spinner and disable the dialog to prevent
    // concurrent save dispatches rather than implementing exhaustMap-style guarding.
    const activeCustomProperties = this.activeColumnsList.filter(
      (column) => column.propertyOrigin === PropertyOrigin.Custom
    );
    const existingGridColumnNames = new Set(this.gridOptions.columns.map((col) => col.name));
    const hasNewCustomProperties = activeCustomProperties.some((col) => !existingGridColumnNames.has(col.id));

    if (hasNewCustomProperties) {
      const psetDefinitions: PsetDefinition[] = activeCustomProperties.map((cp) => ({
        id: cp.id,
        propertyName: cp.name,
        pSetName: '',
        propertyType: cp.type,
        activatedDate: cp.activatedDate,
      }));

      this.customPropertiesFacade.saveCustomProperties(psetDefinitions);

      merge(
        this.customPropertiesFacade.saveCustomPropertiesSuccess$.pipe(map(() => true)),
        this.customPropertiesFacade.saveCustomPropertiesFailure$.pipe(map(() => false))
      )
        .pipe(take(1), takeUntilDestroyed(this.destroyRef))
        .subscribe((isSuccess) => {
          if (isSuccess) {
            this.toastService.success(
              this.translocoService.translate('quantityTakeoffFeature.customProperties.saveSuccessful')
            );
          } else {
            // Rollback: remove custom properties that were not yet persisted in gridOptions
            this.activeColumnsList = this.activeColumnsList.filter(
              (col) => col.propertyOrigin !== PropertyOrigin.Custom || existingGridColumnNames.has(col.id)
            );
            this.toastService.error(
              this.translocoService.translate('quantityTakeoffFeature.customProperties.saveFailed')
            );
          }
          this.finalizeColumnConfigurationChange();
        });
    } else {
      // No new custom properties — proceed immediately without saving
      this.finalizeColumnConfigurationChange();
    }
  }

  onMergePropertiesRequested(event: { mergedName: string; selectedProperties: PropertyInfo[] }): void {
    const { mergedName, selectedProperties } = event;

    const sources = this.mapSelectedPropertiesToSources(selectedProperties);
    const mergedProperty = this.buildMergePropertiesDetail(mergedName, selectedProperties, sources);
    const sourcePropertyIds = selectedProperties.map((property) => property.id);

    this.pendingMergedName = mergedName;
    this.mergePropertiesFacade.checkMergePropertyConflicts(sources);

    merge(
      this.mergePropertiesFacade.checkMergePropertyConflictsSuccess$.pipe(
        map(({ hasConflict }) => ({ isSuccess: true, hasConflict }))
      ),
      this.mergePropertiesFacade.checkMergePropertyConflictsFailure$.pipe(
        map(() => ({ isSuccess: false, hasConflict: false }))
      )
    )
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(({ isSuccess, hasConflict }) => {
        if (!isSuccess) {
          this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.mergeProperties.saveFailed'));
          this.resetMergeConflictState();
          return;
        }

        if (hasConflict) {
          this.mergeConflictSourceProperties = selectedProperties;
          return;
        }

        this.dispatchSaveMergedProperty(mergedProperty, sourcePropertyIds);
      });
  }

  onMergeConflictConfirmed(orderedProperties: PropertyInfo[]): void {
    const sources = this.mapSelectedPropertiesToSources(orderedProperties);
    const mergedProperty = this.buildMergePropertiesDetail(this.pendingMergedName!, orderedProperties, sources);
    const sourcePropertyIds = orderedProperties.map((property) => property.id);

    this.resetMergeConflictState();
    this.dispatchSaveMergedProperty(mergedProperty, sourcePropertyIds);
  }

  onMergeConflictCancelled(): void {
    this.resetMergeConflictState();
  }

  private resetMergeConflictState(): void {
    this.mergeConflictSourceProperties = undefined;
    this.pendingMergedName = undefined;
  }

  get conflictDialogTitle(): string {
    return this.translocoService.translate('quantityTakeoffFeature.mergeProperties.conflict.title');
  }

  private dispatchSaveMergedProperty(mergedProperty: MergePropertiesDetail, sourcePropertyIds: string[]): void {
    this.mergePropertiesFacade.saveMergedProperty(mergedProperty);

    merge(
      this.mergePropertiesFacade.saveMergedPropertySuccess$.pipe(
        map(({ mergedProperty: saved }) => ({ isSuccess: true, saved }))
      ),
      this.mergePropertiesFacade.saveMergedPropertyFailure$.pipe(map(() => ({ isSuccess: false, saved: undefined })))
    )
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe(({ isSuccess, saved }) => {
        if (isSuccess && saved) {
          this.applyMergedPropertyToColumns(saved, sourcePropertyIds);
          this.toastService.success(
            this.translocoService.translate('quantityTakeoffFeature.mergeProperties.saveSuccessful')
          );
          this.scrollToEndAfterColumnUpdate = true;
          this.finalizeColumnConfigurationChange();
        } else {
          this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.mergeProperties.saveFailed'));
          this.resetMergeConflictState();
        }
      });
  }

  private mapSelectedPropertiesToSources(selectedProperties: PropertyInfo[]): MergedPropertySourceDetail[] {
    return selectedProperties.map((property, index) => {
      switch (property.propertyOrigin) {
        case PropertyOrigin.Custom:
          return {
            id: property.id,
            propName: property.name,
            sourceType: MergePropertiesSourceType.CustomProperty,
            order: index,
          };
        case PropertyOrigin.Model3D:
          return {
            modelId: property.modelId,
            propertySetName: property.setName,
            propName: property.name,
            sourceType: MergePropertiesSourceType.Model3D,
            order: index,
          };
        default:
          return {
            propName: property.id,
            sourceType: MergePropertiesSourceType.Default,
            order: index,
          };
      }
    });
  }

  private buildMergePropertiesDetail(
    mergedName: string,
    selectedProperties: PropertyInfo[],
    sources: MergedPropertySourceDetail[]
  ): MergePropertiesDetail {
    return {
      id: '',
      jobId: this.selectedEstimateId,
      name: mergedName,
      isActive: true,
      dataType: PropertyType[selectedProperties[0].type],
      activatedDate: new Date(),
      sources,
    };
  }

  private applyMergedPropertyToColumns(saved: MergePropertiesDetail, sourcePropertyIds: string[]): void {
    const mergedPropertyInfo: PropertyInfo = {
      id: saved.id,
      name: saved.name,
      type: PropertyType[saved.dataType as keyof typeof PropertyType],
      propertyOrigin: PropertyOrigin.Merged,
      activatedDate: saved.activatedDate,
    };

    this.activeColumnsList = [
      ...this.activeColumnsList.map((col) => (sourcePropertyIds.includes(col.id) ? { ...col, isHidden: true } : col)),
      mergedPropertyInfo,
    ];
  }

  private finalizeColumnConfigurationChange(): void {
    this.updatePreviousActiveColumnsList(this.activeColumnsList);
    this.updatePreviousInactiveColumnsList(this.inactiveColumnsList);
    this.areManagePropertyChangesPending = true;
    this.activeColumnsListChange$.next(this.activeColumnsList);
  }

  private isActiveColumnsListChanged(activeColumns: PropertyInfo[], previousActiveColumns: PropertyInfo[]): boolean {
    return (
      activeColumns.length !== previousActiveColumns.length ||
      activeColumns.some(
        (col, index) =>
          col.id !== previousActiveColumns[index].id || col.isHidden !== previousActiveColumns[index].isHidden
      )
    );
  }

  onManagePropertiesDialogClosed() {
    // Restore previous active columns list
    this.activeColumnsList = cloneDeep(this.previousActiveColumnsList);

    // Restore previous inactive columns list
    this.inactiveColumnsList = cloneDeep(this.previousInactiveColumnsList);
  }

  private configureDefaultView() {
    this.allActivePropertiesView = {
      id: 'QUANTITY_TAKEOFF_ALL_ACTIVE_PROPERTIES',
      name: this.translocoService.translate('quantityTakeoffFeature.views.allActiveProperties'),
      gridConfig: {},
      isDefaultView: true,
    };

    this.allActivePropertiesView = {
      ...this.allActivePropertiesView,
      gridConfig: {
        ...this.allActivePropertiesView.gridConfig,
        columns: this.allActivePropertiesViewColumns(),
      },
    };
    this.gridViewsApi.setDefaultView(this.allActivePropertiesView);
  }

  /**
   * Gets the default view columns with proper visibility and order
   * @returns Array of column configurations for the default view
   */
  allActivePropertiesViewColumns(): MEPColumnOptions[] {
    // 1. Get base columns from grid options (these already have the correct initial order)
    const baseColumns = this.gridOptions.columns;

    return [
      ...baseColumns.map((column, index) => {
        const isProductName = is3DProperty(column.name) && column.caption === 'Product Name';

        const newColumn: MEPColumnOptions = {
          dataField: column.dataField,
          name: column.name,
          dataType: column.dataType,
          width: column.width,
          fixed: column.fixed,
          caption: column.caption,
          visible: !isProductName,
          visibleIndex: index,
        };

        return newColumn;
      }),
    ];
  }

  private deleteTakeoffItems() {
    const dialogOptions = this.createDeleteDialogOptions();
    const deleteDialog = this.dialogService.customDialog(dialogOptions);

    deleteDialog.afterClosed$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(async (deleteConfirmed) => {
      if (deleteConfirmed) {
        await this.deleteRowFromGrid();
      }
    });
  }

  private createDeleteDialogOptions() {
    const messageKey = '.deleteTakeoff.deleteTakeoffMessage';

    return createDialogOptions({
      title: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteTakeoffHeader'),
      primaryButtonText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.delete'),
      secondaryButtonText: this.translocoService.translate(featureScopeName + '.cancel'),
      dialogWidth: '316px',
      useInnerHTML: true,
      message: this.translocoService.translate(featureScopeName + messageKey),
    });
  }

  private async deleteRowFromGrid() {
    const selectedRows = this.quantityTakeoffManagerFacade.selectedRows();
    const { selectedItemRows, selectedElementRows } = this.partitionSelectedRows(selectedRows);
    const updatedParents = await this.computeUpdatedParents(selectedElementRows);

    this.quantityTakeoffManagerFacade.deleteTakeoffEntries(
      [...selectedItemRows, ...selectedElementRows],
      updatedParents
    );

    this.quantityTakeoffManagerFacade.deleteTakeoffEntriesResponse$
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => this.handleDeleteResponse(response));
  }

  private partitionSelectedRows(selectedRows: ConnectFileItem[]): {
    selectedItemRows: ConnectFileItem[];
    selectedElementRows: ConnectFileItem[];
  } {
    const selectedItemRows = selectedRows.filter((row) => !row.parentId);
    const selectedElementRows = selectedRows.filter(
      (row) => row.parentId && !selectedItemRows.some((itemRow) => itemRow.id === row.parentId)
    );
    return { selectedItemRows, selectedElementRows };
  }

  private async computeUpdatedParents(selectedElementRows: ConnectFileItem[]): Promise<ConnectFileItem[]> {
    if (selectedElementRows.length === 0) {
      return [];
    }

    const elementsByParentId = new Map<string, ConnectFileItem[]>();
    for (const row of selectedElementRows) {
      const group = elementsByParentId.get(row.parentId!) ?? [];
      group.push(row);
      elementsByParentId.set(row.parentId!, group);
    }

    const updatedParents: ConnectFileItem[] = [];
    for (const [parentId, elements] of elementsByParentId) {
      const updatedParent = await this.dataSourceConfig.updateParentAfterElementChange(
        parentId,
        undefined,
        elements.map((el) => el.id!)
      );
      if (updatedParent) {
        updatedParents.push(updatedParent);
      }
    }

    return updatedParents;
  }

  private handleDeleteResponse(response: { isSuccess: boolean }): void {
    if (response.isSuccess) {
      this.takeoffItems.reload().then(() => {
        this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
        this.annotationsApi.reloadAnnotationGroups();
        this.toastService.success(
          this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful')
        );
        this.quantityTakeoffManagerFacade.clearRowsSelection();
      });
    } else {
      this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed'));
    }
  }

  onMergeTakeoffItems(payload: IMergeTakeoffItemsPayload): void {
    // Dispatching mergeTakeoffItems flips isQuantityTakeoffLoading on, so the container-level
    // mepSpinner blocks the whole grid (mirrors the row-delete flow) until the merge resolves.
    this.quantityTakeoffManagerFacade.mergeTakeoffItems(payload);

    this.quantityTakeoffManagerFacade.mergeTakeoffItemsResponse$
      .pipe(take(1), takeUntilDestroyed(this.destroyRef))
      .subscribe((response) => this.handleMergeResponse(response));
  }

  private handleMergeResponse(response: { isSuccess: boolean }): void {
    if (response.isSuccess) {
      this.takeoffItems.reload().then(() => {
        this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
        this.toastService.success(this.translocoService.translate('quantityTakeoffFeature.mergeTakeoff.mergeSuccess'));
        this.quantityTakeoffManagerFacade.clearRowsSelection();
      });
    } else {
      this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.mergeTakeoff.mergeFailure'));
    }
  }

  viewToggleButtonClicked() {
    this.show3DView = !this.show3DView;
    this.quantityTakeoffManagerFacade.set3DView(this.show3DView);
  }

  setViewToggleButtonImage() {
    this.quantityTakeoffManagerFacade.isDrawingSelected$.pipe(take(1)).subscribe((isDrawingSelected) => {
      this.quantityTakeoffManagerFacade.set3DView(!isDrawingSelected);
      this.show3DView = !isDrawingSelected;
    });
  }

  onGroupingDefinitionUpdated() {
    this.groupingDefinitionsChanged = true;
    this.beginCustomLoading();
  }

  beginCustomLoading() {
    this.itemsGrid?.dxGrid?.instance?.instance().beginCustomLoading('');
    this.loaderEnabled = true;
  }

  endCustomLoading() {
    this.itemsGrid?.dxGrid?.instance?.instance().endCustomLoading();
    this.loaderEnabled = false;
  }

  private onAddTakeoffItemClick() {
    this.quantityTakeoffGridsCoordinatorService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddItem);
    this.addNewRowToGrid();
  }

  private onAddTakeoffElementClick() {
    const parentRow = this.quantityTakeoffManagerFacade.selectedRows().filter((row) => !row.parentId)[0];

    if (!parentRow) return;

    const gridInstance = this.itemsGrid?.dxGrid?.instance;
    if (!gridInstance) return;

    const rowKey = parentRow.id;
    gridInstance.navigateToRow(rowKey).then(() => {
      // Expand the parent row if needed so the element grid renders.
      if (!gridInstance.isRowExpanded(rowKey)) {
        gridInstance.expandRow(rowKey);
      }

      afterNextRender(
        () => {
          this.quantityTakeoffGridsCoordinatorService.addElementToGrid(rowKey);
        },
        { injector: this.injector }
      );
    });
  }

  private setUpEscapeKeyHandler(): void {
    fromEvent<KeyboardEvent>(document, 'keydown')
      .pipe(
        filter((event) => event.key === 'Escape' && this.activeAddTakeoffWorkflow !== AddTakeoffWorkflow.None),
        takeUntilDestroyed()
      )
      .subscribe(() => {
        this.onAddTakeoffCancel();
      });
  }

  private async initializeGridWithEstimateData(): Promise<void> {
    const selectedEstimate = await firstValueFrom(this.estimatesApi.selectedEstimate$);
    this.selectedEstimateId = selectedEstimate.id;
    await this.gridConfig.initializeConfigurations();
    await this.initializeDataSourceAfterModelProcessing();
    this.setUpGridOptions();
    this.configureDefaultView();
    this.changeDetectorRef.detectChanges();
    this.itemsGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
    this.initializeSubscriptions();
    this.setViewToggleButtonImage();
  }

  /**
   * Waits for connect models data to be processed before initializing the data source
   * This ensures the grid has all required model data before displaying
   * @returns Promise that resolves when data source is initialized
   */
  private async initializeDataSourceAfterModelProcessing(): Promise<void> {
    // Create an observable that completes when connect models data is processed
    const dataProcessed$ = this.quantityTakeoffManagerFacade.connectModelsDataProcessed$.pipe(
      filter((processed) => processed === true),
      takeUntilDestroyed(this.destroyRef)
    );

    // Wait for the observable to emit using firstValueFrom
    await firstValueFrom(dataProcessed$);

    // Initialize data source only after connect files data is processed
    this.takeoffItems = this.gridConfig.getDataSourceConfiguration();
  }

  private initializeSubscriptions(): void {
    this.quantityTakeoffManagerFacade.connectModelsDataProcessed$
      .pipe(
        filter((processed) => processed === true),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe(() => {
        if (this.takeoffItems && this.groupingDefinitionsChanged) {
          this.takeoffItems.reload();
          this.groupingDefinitionsChanged = false;
          this.endCustomLoading();
        }
      });

    this.initializeOnTakeoffManagerLoaded();

    this.gridViewsApi
      .isApplicationSettingsGroupExists$()
      .pipe(
        filter((exists) => exists !== undefined),
        take(1),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((exists) => {
        if (exists) {
          this.gridViewsApi.getAllGridViews();
        } else {
          this.gridViewsApi.setSelectedView(this.allActivePropertiesView);
        }
      });

    this.gridViewsApi
      .isGridViewUpdated$()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((updated) => updated && !this.selectedView.isDefaultView)
      )
      .subscribe(() => {
        const message = this.translocoService.translate('quantityTakeoffFeature.views.viewUpdatedSuccessfully', {
          viewName: this.selectedView?.name,
        });
        this.toastService.success(message);
        this.gridViewsApi.setIsGridUpdated(false);
      });

    this.activeColumnsListChange$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((activeColumnsList) => {
      if (activeColumnsList && this.itemsGrid.dxGrid && this.itemsGrid.dxGrid.dataSource instanceof DataSource) {
        // Filter out hidden columns and columns that should be excluded
        const visibleColumns = activeColumnsList
          .filter(
            (col) =>
              // Only include visible columns (not marked as hidden)
              !col.isHidden &&
              // Exclude documentName
              col.id !== 'documentName'
          )
          .map((col) => col.id);

        // Combine essential fields with visible columns
        const fieldsToProject = [...CORE_CONNECT_FILE_ITEM_ATTRIBUTES, ...visibleColumns];

        // Update projection fields in grid config
        this.quantityTakeoffManagerFacade.setFieldsToProject(fieldsToProject);

        // Reload the data source with new projection
        this.itemsGrid.dxGrid.dataSource.reload();
      }
    });

    this.gridViewsApi
      .selectedView$()
      .pipe(
        filter((selectedView): selectedView is View => !!selectedView),
        distinctUntilChanged((prev, curr) => prev.id === curr.id),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((selectedView) => {
        this.selectedView = selectedView;
        this.updateGridState();
      });

    this.quantityTakeoffManagerFacade.resetProperty$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.beginCustomLoading();
    });

    this.quantityTakeoffManagerFacade.resetPropertyResponse$.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => {
      this.endCustomLoading();
      this.itemsGrid.dxGrid.instance.refresh();
    });

    window.onresize = () => this.addNoDataText({ component: this.itemsGrid.dxGrid.instance });

    this.modelsFacade.models$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        tap((models) => {
          if (models.length > 0 && this.groupingDefinitionsChanged) {
            this.quantityTakeoffManagerFacade.processModelUpdates(models);
          }
        }),
        switchMap((models) => {
          // When the job has no 3D models, still initialize the default LiveCount
          // columns without issuing a pset-definitions backend request.
          if (models.length === 0) {
            return of({ models, response: [] as ConnectFilePsetDefinition[] });
          }
          // Build unique connectFileId/versionId pairs for fetching pset definitions
          const connectFileVersionMap = new Map<string, string>();
          models.forEach((model) => {
            connectFileVersionMap.set(model.activeVersion.connectFileId, model.activeVersion.connectVersionId);
          });
          const connectFileVersions = Array.from(connectFileVersionMap, ([connectFileId, versionId]) => ({
            connectFileId,
            versionId,
          }));
          return this.quantityTakeoffService
            .getPsetDefinitions(connectFileVersions)
            .pipe(map((response) => ({ models, response })));
        })
      )
      .subscribe(({ models, response }) => {
        // Custom and merge properties are managed exclusively in activeColumnsList (never in inactiveColumnsList).
        // So we exclude them when checking if the active list is empty to correctly detect
        // whether 3D/default columns have already been initialized.
        const activeColumnsOf3DModels = this.activeColumnsList.filter(
          (col) => col.propertyOrigin !== PropertyOrigin.Custom && col.propertyOrigin !== PropertyOrigin.Merged
        );

        if (activeColumnsOf3DModels.length == 0 && this.inactiveColumnsList.length == 0) {
          // Only update columns if they are not already set
          const { activeColumns, inactiveColumns } = this.generateActiveInactiveColumns(models, response);
          const existingResolverLoadedProperties = this.activeColumnsList.filter(
            (col) => col.propertyOrigin === PropertyOrigin.Custom || col.propertyOrigin === PropertyOrigin.Merged
          );
          this.activeColumnsList = [...activeColumns, ...existingResolverLoadedProperties];
          this.inactiveColumnsList = inactiveColumns;

          // Update previous columns lists
          this.updateActiveColumnsList();
          this.updatePreviousInactiveColumnsList(this.inactiveColumnsList);
        }
      });

    this.quantityTakeoffManagerFacade.addTakeoffEntryResponse$
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        filter((response) => response !== undefined)
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.quantityTakeoffManagerFacade.clearRowsSelection();
          this.annotationsApi.reloadAnnotationGroups();
          this.takeoffItems.reload().then(() => {
            this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);

            this.toastService.success(
              this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffEntrySuccessMessage')
            );
          });
        } else {
          this.toastService.error(
            this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffEntryFailureMessage')
          );
        }

        this.endCustomLoading();
      });
  }

  /**
   * Generates active and inactive column lists
   * @param models Array of 3D models
   * @param response PSet definitions response
   * @returns Object containing active and inactive columns
   */
  private generateActiveInactiveColumns(
    models: Model3D[],
    response: ConnectFilePsetDefinition[]
  ): {
    activeColumns: PropertyInfo[];
    inactiveColumns: PropertyInfo[];
  } {
    // Initialize with empty arrays for active and inactive columns
    let activeColumns: PropertyInfo[] = [];
    let inactiveColumns: PropertyInfo[] = [];

    // 1. Extract default columns from grid configuration
    activeColumns = this.extractActiveDefaultColumns();

    // 2. Classify model properties into active and inactive columns
    const modelResults = this.classifyModelProperties(models, response);

    // Add model-specific properties after default columns
    activeColumns.push(...modelResults.activeColumns);
    inactiveColumns = modelResults.inactiveColumns;

    return {
      activeColumns,
      inactiveColumns,
    };
  }

  private appendActivatedProperties(): void {
    const customProperties = this.customPropertiesFacade.customProperties();
    const customPropertyColumns: PropertyInfo[] = customProperties.map((cp) => ({
      id: cp.id!,
      name: cp.propertyName,
      type: cp.propertyType,
      propertyOrigin: PropertyOrigin.Custom,
      activatedDate: cp.activatedDate,
    }));

    const mergeProperties = this.mergePropertiesFacade.mergedProperties();
    const mergePropertyColumns: PropertyInfo[] = mergeProperties.map((mp) => ({
      id: mp.id,
      name: mp.name,
      type: PropertyType[mp.dataType as keyof typeof PropertyType],
      propertyOrigin: PropertyOrigin.Merged,
      activatedDate: mp.activatedDate,
    }));

    this.activeColumnsList = [
      ...this.activeColumnsList.filter(
        (col) => col.propertyOrigin !== PropertyOrigin.Custom && col.propertyOrigin !== PropertyOrigin.Merged
      ),
      ...customPropertyColumns,
      ...mergePropertyColumns,
    ];
  }

  /**
   * Extracts active default columns from the grid configuration
   * @returns Array of PropertyInfo objects for default columns
   */
  private extractActiveDefaultColumns(): PropertyInfo[] {
    const activeColumns: PropertyInfo[] = [];
    const defaultColumns = this.gridConfig.getAllApplicableColumns();
    const customPropertyIds = new Set(this.customPropertiesFacade.customProperties().map((cp) => cp.id));
    const mergedPropertyIds = new Set(this.mergePropertiesFacade.mergedProperties().map((mp) => mp.id));

    // Add non-3D, non-custom-property, non-merge-property default columns to activeColumns first
    defaultColumns.forEach((column: MEPColumnOptions) => {
      // Skip 3D properties, custom properties, and merge properties — all handled separately
      if (is3DProperty(column.dataField) || customPropertyIds.has(column.name) || mergedPropertyIds.has(column.name)) {
        return;
      }
      if (column.name === 'count') {
        activeColumns.push(this.createPropertyInfo(column.caption, column.name, PropertyType.Count));
      } else {
        activeColumns.push(this.createPropertyInfo(column.caption, column.name));
      }
    });

    return activeColumns;
  }

  /**
   * Classifies model properties into active and inactive columns
   * @param models Array of 3D models
   * @param response PSet definitions response
   * @returns Object containing active and inactive column arrays
   */
  private classifyModelProperties(
    models: Model3D[],
    response: ConnectFilePsetDefinition[]
  ): {
    activeColumns: PropertyInfo[];
    inactiveColumns: PropertyInfo[];
  } {
    return models.reduce(
      (result, model) => {
        // Generate active columns from model's active properties
        const modelActiveColumns =
          model.activeProperties?.map((pSetDefinition) => {
            const propertyInfo = this.createPropertyInfoFromDefinition(pSetDefinition, model);

            if (propertyInfo.name === 'Product Name') {
              propertyInfo.isHidden = true;
            }

            return propertyInfo;
          }) || [];

        // Generate inactive columns from PSet definitions
        let modelInactiveColumns = this.convertModelPSetDefinitionsToPropertyInfos(response, model);

        // Filter out properties that already exist in active columns
        modelInactiveColumns = modelInactiveColumns.filter(
          (inactiveCol) => !modelActiveColumns.some((activeCol) => activeCol.id === inactiveCol.id)
        );

        // Append to result arrays
        result.inactiveColumns.push(...modelInactiveColumns);
        result.activeColumns.push(...modelActiveColumns);

        return result;
      },
      { activeColumns: [], inactiveColumns: [] }
    );
  }

  private convertModelPSetDefinitionsToPropertyInfos(
    psetDefinitionsResponse: ConnectFilePsetDefinition[],
    model: Model3D
  ): PropertyInfo[] {
    if (!psetDefinitionsResponse?.length || !model) {
      return [];
    }
    const connectFileId = String(model.activeVersion.connectFileId);
    const psetDefinitionsForModel = psetDefinitionsResponse.find((psetDef) => psetDef.connectFileId === connectFileId);

    if (!psetDefinitionsForModel?.pSetDefinitions?.length) {
      return [];
    }

    return psetDefinitionsForModel.pSetDefinitions.map((definition) =>
      this.createPropertyInfoFromDefinition(definition, model)
    );
  }

  private createPropertyInfoFromDefinition(definition: PsetDefinition, model?: Model3D): PropertyInfo {
    const id = `${definition.propertyName},${definition.pSetName}${model?.id ? `_${model.id}` : ''}`;
    return {
      id: id,
      name: definition.propertyName,
      setName: definition.pSetName,
      type: definition.propertyType,
      modelName: model?.activeVersion?.name ?? undefined,
      modelId: model?.id ?? undefined,
      activatedDate: definition.activatedDate,
      propertyOrigin: PropertyOrigin.Model3D,
    };
  }

  private setUpGridOptions() {
    this.gridOptions = this.gridConfig.options;
    this.gridOptions.masterDetail = {
      enabled: true,
      template: 'takeoffElementGridTemplate',
    };
    this.gridOptions.scrolling = {
      showScrollbar: 'onHover',
      rowRenderingMode: 'virtual',
      mode: 'virtual',
    };
    this.gridOptions.columnAutoWidth = false;
    this.gridOptions.paging = {
      enabled: true,
      pageSize: 100,
    };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.disabled = false;
    this.gridOptions.filterRow.visible = true;
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.editing.newRowHasExclusivity = false;
    this.gridOptions.selection = createSelectionOptions({
      mode: 'multiple',
      selectAllMode: 'allPages',
      allowSelectAll: true,
      showCheckBoxesMode: 'onClick',
    });
    this.gridOptions.stateStoring.customLoad = () => this.gridViewsApi.loadSelectedViewGridConfig();
    this.gridOptions.stateStoring.customSave = (e) => this.currentGridState(e);

    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      getQuantityCellPropertyType: this.gridConfig.getQuantityCellPropertyType,
    });
    this.gridOptions.onSelectionChanged = (e) => {
      if (!this.doNotTriggerSelectionChange()) {
        this.onSelectionChanged(e);
      }
    };
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);
    this.gridOptions.onInitNewRow = (e) => this.onInitNewRow(e);
    this.gridOptions.onRowPrepared = (e) => this.onRowPrepared(e);
    this.gridOptions.onKeyDown = (e) => this.onGridKeyDown(e);
    this.gridOptions.onEditorPreparing = (e) => this.onEditorPreparing(e);
    this.setUpToolbarOptions();
  }

  private onSelectionChanged(e) {
    this.quantityTakeoffManagerFacade.rowsSelected(e.selectedRowsData, null);

    if (!this.isTriggeredFromElementGrid()) {
      if (e.currentSelectedRowKeys.length > 0) {
        this.quantityTakeoffGridsCoordinatorService.itemsSelected(
          e.currentSelectedRowKeys.map((key) => ({
            itemId: key,
            isSelected: true,
          }))
        );
      }

      if (e.currentDeselectedRowKeys.length > 0) {
        this.quantityTakeoffGridsCoordinatorService.itemsSelected(
          e.currentDeselectedRowKeys.map((key) => ({
            itemId: key,
            isSelected: false,
          }))
        );
      }
    }
  }

  onItemSelected(selectedItem: ItemSelection) {
    this.isTriggeredFromElementGrid.set(true);

    if (selectedItem.isSelected) {
      this.itemsGrid.dxGrid.instance.selectRows([selectedItem.itemId], true);
    } else {
      this.itemsGrid.dxGrid.instance.deselectRows([selectedItem.itemId]);
    }

    this.isTriggeredFromElementGrid.set(false);
  }

  private onGridKeyDown(e) {
    if (e.event.key === 'Escape' && this.activeAddTakeoffWorkflow !== AddTakeoffWorkflow.None) {
      e.event.stopPropagation();
      this.onAddTakeoffCancel();
    }
  }

  private onEditingStart(e) {
    this.quantityTakeoffGridsCoordinatorService.preventGridsEditingCellIfAnnotated(e);
  }

  private onEditorPreparing(e: EditorPreparingEvent) {
    this.quantityTakeoffGridsNewRowManagementService.validateNewRow(e);
  }

  private onInitNewRow(e) {
    e.data.itemType = 'other';
    e.data.origin = OriginType.manual;
    this.quantityTakeoffGridsNewRowManagementService.setNewRowGridInstance(this.itemsGrid.dxGrid.instance);
  }

  private onRowPrepared(e) {
    // Prevent editing existing rows when a new row is active.
    // When adding a new takeoff item, users should only be allowed to edit the new row,
    // not any existing rows in the grid.
    if ((e.rowType === 'data' || e.rowType === 'detail') && !!e.data.id) {
      if (this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem) {
        e.rowElement.classList.add('row-disabled');
      } else {
        e.rowElement.classList.remove('row-disabled');
      }
    }
  }

  private onContentReady = (event) => {
    setTimeout(() => {
      let scroll = event.component.getScrollable();
      scroll.on('scroll', () => {
        this.scrollLeft = scroll.scrollLeft();
      });
    });

    if (this.isColumnFilterActive) {
      this.addNoDataText(event);
    }
  };

  private onOptionChanged = (event) => {
    if (this.isGridLoaded) this.validateIsGridEditEvent(event);
    if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    }
  };

  private onCellPrepared(e: CellPreparedEvent) {
    if (!!e.row && e.row.isExpanded) {
      if (!this.ExpandedRowKeys.includes(e.row.key)) {
        this.ExpandedRowKeys.push(e.row.key);
        this.beginCustomLoading();
      }
      this.quantityTakeoffGridsCoordinatorService.itemGridExpanded(e.row.key);
    }

    this.quantityTakeoffGridsCoordinatorService.makeCellsReadOnlyIfAnnotated(e);
  }

  private currentGridState(gridState: any) {
    delete gridState.selectedRowKeys;
    this.currentGridStateInfo = gridState;
    this.sortActiveColumnsByGridState(this.activeColumnsList, gridState.columns);
    this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
  }

  private setUpToolbarOptions() {
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'selectView',
        location: 'before',
        htmlTemplateRef: this.viewSelector,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'viewMenus',
        location: 'before',
        htmlTemplateRef: this.viewMenus,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'viewDivider',
        location: 'before',
        htmlTemplateRef: this.dividerTemplate,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'manageProperties',
        location: 'before',
        htmlTemplateRef: this.managePropertiesButtonTemplate,
        tooltipText: this.translocoService.translate(featureScopeName + '.managePropertiesColumnsTooltip'),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'defineTakeoffItemsButton',
        location: 'before',
        htmlTemplateRef: this.defineTakeoffItemsButtonTemplate,
        tooltipText: this.translocoService.translate(
          featureScopeName + '.defineTakeoffItems.defineTakeoffItemsTooltip'
        ),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'mergeTakeoffItemsButton',
        location: 'before',
        htmlTemplateRef: this.mergeTakeoffItemsButtonTemplate,
        disableItem$: this.isMergeDisabled$,
        tooltipText$: this.isMergeDisabled$.pipe(
          map((isDisabled) =>
            this.translocoService.translate(
              `${featureScopeName}.mergeTakeoff.${isDisabled ? 'toolbarIconDisabledTooltip' : 'toolbarIconEnabledTooltip'}`
            )
          )
        ),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => !this.isMergeTakeoffFeatureEnabled() || workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'viewDivider',
        location: 'before',
        htmlTemplateRef: this.dividerTemplate,
      },
      {
        ...defaultCustomHtmlToolbarItem,
        id: 'toggle3DViewButton',
        location: 'before',
        htmlTemplateRef: this.threeDViewToggleTemplate,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'addTakeoffElementButton',
        imageSrc: 'assets/images/add_Takeoff_element_button.svg',
        // Disable when no selection OR when the selected row is an element (has a parentId)
        disableItem$: this.isAddElementDisabled$(),
        tooltipText$: this.isAddElementDisabled$().pipe(
          map((isDisabled) => {
            return this.translocoService.translate(
              `${featureScopeName}.addTakeoff.addTakeoffElement.${
                isDisabled ? 'addTakeoffElementToolTipTextDisabled' : 'addTakeoffElementToolTipTextEnabled'
              }`
            );
          })
        ),
        itemClicked: () => this.onAddTakeoffElementClick(),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemButton',
        disableItem$: this.quantityTakeoffManagerFacade.selectedRows$.pipe(map((rows) => rows.length === 0)),
        tooltipText$: this.quantityTakeoffManagerFacade.selectedRows$.pipe(
          map((rows) => {
            return this.translocoService.translate(
              `${featureScopeName}.deleteTakeoff.${rows.length > 0 ? 'deleteEnabled' : 'deleteDisabled'}`
            );
          })
        ),
        itemClicked: () => {
          this.deleteTakeoffItems();
        },
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'downloadTakeoffDataButton',
        disableItem$: this.isTakeoffItemsAvailable.asObservable().pipe(map((isAvailable) => !isAvailable)),
        itemClicked: () => {
          this.downloadTakeoffItems();
        },
        iconOnly: true,
        templateCssClass: 'ticons ticons-file_download',
        tooltipText: this.translocoService.translate(featureScopeName + '.downloadTakeoffData.tooltip'),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'addTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.onAddTakeoffItemClick(),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'cancelAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.cancel'),
        itemClicked: (_) => this.onAddTakeoffCancel(),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow === AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'commitAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.commit'),
        disableItem$: combineLatest([
          this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$,
          this.quantityTakeoffGridsNewRowManagementService.isNewRowValid$,
        ]).pipe(map(([workflow, isValid]) => workflow !== AddTakeoffWorkflow.None && !isValid)),
        itemClicked: (_) => this.onAddTakeoffCommit(),
        hideItem$: this.quantityTakeoffGridsCoordinatorService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow === AddTakeoffWorkflow.None)
        ),
      },
    ];
  }

  private addNewRowToGrid(): void {
    const gridInstance = this.itemsGrid.dxGrid.instance;
    // Temporarily change editing mode to 'batch' from 'cell' (initial setting).
    // This is necessary because when annotating via canvas for quantitative fields,
    // 'cell' mode keeps focusing on the new row, which restricts other activities.
    // Once the new row becomes inactive, the mode is changed back to 'cell' (see onGridApiReady effect).
    gridInstance.option('editing.mode', 'batch');

    const scrollable = gridInstance.getScrollable();

    // Scroll to top of grid
    if (scrollable) {
      scrollable.scrollTo({ top: 0, left: 0 });
    }

    // Repaint grid to ensure proper rendering
    gridInstance.repaint();

    afterNextRender(
      () => {
        gridInstance.addRow();
        gridInstance.repaint();
      },
      { injector: this.injector }
    );
  }

  /**
   * Converts 3D properties to ActivePropertiesInfo objects
   * @param active3DProperties Array of PropertyInfo objects for 3D properties
   * @returns Array of ActivePropertiesInfo objects
   */
  private convertActivated3DPropertiesToActivePropertiesInfo(
    active3DProperties: PropertyInfo[]
  ): ActivePropertiesInfo[] {
    // Group properties by model ID using a temporary object
    const modelPropertiesMap: Record<string, PsetDefinition[]> = {};

    active3DProperties.forEach((property) => {
      if (property.modelId) {
        // First split by the dash to remove the model ID if present, then split by comma
        const propertyWithoutModelId = property.id.replace(`_${property.modelId}`, '');
        const [propertyName, pSetName] = propertyWithoutModelId.split(',');

        // Initialize array for this model if it doesn't exist
        if (!modelPropertiesMap[property.modelId]) {
          modelPropertiesMap[property.modelId] = [];
        }

        // Add the PsetDefinition to the appropriate model group
        modelPropertiesMap[property.modelId].push({
          propertyName,
          pSetName,
          propertyType: property.type,
          activatedDate: property.activatedDate,
        });
      }
    });

    // Convert the temporary object to an array of ActivePropertiesInfo objects
    return Object.entries(modelPropertiesMap).map(([modelId, properties]) => ({
      jobModelId: modelId,
      activeProperties: properties,
    }));
  }
  /**
   * Creates model update requests for ActivePropertiesInfo objects
   * @param activePropertiesInfoList Array of ActivePropertiesInfo objects
   * @returns Array of update requests for each model
   */
  private createModelUpdateRequests(activePropertiesInfoList: ActivePropertiesInfo[]): Update3DModelRequest[] {
    const ACTIVE_PROPERTIES_KEY: keyof Model3D = 'activeProperties';

    return activePropertiesInfoList.map((info) => ({
      id: info.jobModelId,
      fieldName: ACTIVE_PROPERTIES_KEY,
      updatedValue: info.activeProperties,
    }));
  }

  private updatePreviousActiveColumnsList(activeColumnsList: PropertyInfo[]) {
    this.previousActiveColumnsList = cloneDeep(activeColumnsList);
  }

  private updatePreviousInactiveColumnsList(inactiveColumnsList: PropertyInfo[]) {
    this.previousInactiveColumnsList = cloneDeep(inactiveColumnsList);
  }

  private handleManagePropertiesChanges() {
    this.handlePropertiesColumnConfigurations();
    this.gridViewsApi.setGridEdited(true);
    this.areManagePropertyChangesPending = false;
  }

  private handlePropertiesColumnConfigurations() {
    // Step 1: Add any new columns that don't exist in grid options yet
    this.addNewlyActivatedColumns();

    // Step 2: Update visibility for all columns based on activeColumnsList
    const updatedColumns = this.buildUpdatedColumnStates();

    // Step 3: Apply the updated state to the grid
    this.applyColumnStateToGrid(updatedColumns);
  }

  /**
   * Adds columns from activeColumnsList that don't exist in grid options yet.
   * 3D property columns use getPropertiesColumnConfiguration (unit derived from model metadata).
   * Custom and merge property columns both use getCustomPropertyColumnConfig (unit derived from PropertyType directly).
   */
  private addNewlyActivatedColumns(): void {
    const newColumns = this.activeColumnsList
      .filter((activeColumn) => !this.gridOptions.columns.some((col) => col.name === activeColumn.id))
      .sort((a, b) => new Date(a.activatedDate).getTime() - new Date(b.activatedDate).getTime());

    if (newColumns.length > 0) {
      const columnConfigurations = newColumns.map((column) => {
        switch (column.propertyOrigin) {
          case PropertyOrigin.Custom:
          case PropertyOrigin.Merged:
            return this.gridConfig.getCustomPropertyColumnConfig(column);
          default:
            return this.gridConfig.getPropertiesColumnConfiguration(column.id);
        }
      });

      this.gridOptions = {
        ...this.gridOptions,
        columns: [...this.gridOptions.columns, ...columnConfigurations],
      };

      this.configureDefaultView();
    }
  }

  /**
   * Builds updated column state configurations with correct visibility settings
   */
  private buildUpdatedColumnStates(): MEPColumnOptions[] {
    const updatedColumns = cloneDeep(this.currentGridStateInfo.columns);

    this.activeColumnsList.forEach((activeColumn) => {
      const existingIndex = this.currentGridStateInfo.columns.findIndex((col) => col.name === activeColumn.id);

      if (existingIndex > -1) {
        // Update existing column visibility
        updatedColumns[existingIndex].visible = !activeColumn.isHidden;
      } else {
        // Add new column state if it doesn't exist
        const gridColumn = this.gridOptions.columns.find((col) => col.name === activeColumn.id);
        if (gridColumn) {
          updatedColumns.push({
            dataField: gridColumn.dataField,
            name: gridColumn.name,
            dataType: gridColumn.dataType,
            width: gridColumn.width,
            fixed: gridColumn.fixed,
            visible: !activeColumn.isHidden,
          });
        }
      }
    });

    this.assignVisibleIndicesToGridStateColumns(updatedColumns, this.activeColumnsList);

    return updatedColumns;
  }

  /**
   * Assigns visible indices to grid state columns based on active columns order
   * @param gridStateColumns Columns from grid state (will be mutated)
   * @param activeColumns Active columns defining the desired order
   */
  private assignVisibleIndicesToGridStateColumns(gridStateColumns: any[], activeColumns: PropertyInfo[]): void {
    activeColumns.forEach((activeCol, index) => {
      const columnIndex = gridStateColumns.findIndex((gridCol) => gridCol.name === activeCol.id);

      if (columnIndex > -1) {
        gridStateColumns[columnIndex].visibleIndex = index;
      }
    });
  }

  /**
   * Applies the updated column configurations to the grid instance
   */
  private applyColumnStateToGrid(updatedColumns: MEPColumnOptions[]): void {
    this.currentGridStateInfo = {
      ...this.currentGridStateInfo,
      columns: updatedColumns,
    };
    this.quantityTakeoffManagerFacade.setCurrentGridState(this.currentGridStateInfo);

    afterNextRender(
      () => {
        this.itemsGrid.dxGrid.instance.state(this.currentGridStateInfo);

        if (this.scrollToEndAfterColumnUpdate) {
          this.scrollToEndAfterColumnUpdate = false;
          afterNextRender(
            () => {
              const scrollable = this.itemsGrid.dxGrid?.instance?.getScrollable();
              if (scrollable) {
                scrollable.scrollTo({ left: scrollable.scrollWidth() });
              }
            },
            { injector: this.injector }
          );
        }
      },
      { injector: this.injector }
    );
  }

  private validateIsGridEditEvent(event) {
    const eventName = event.fullName.includes('columns') ? event.fullName.split('.')[1] : event.fullName;

    if (!this.isGridLoaded || !this.gridConfig.validEditOperations.includes(eventName)) {
      return;
    } else if (!this.isGridEdited() && eventName) {
      this.gridViewsApi.setGridEdited(this.gridConfig.validateGridEditEvent(event));
    }
  }

  private addNoDataText(event: any) {
    const noDataSpan = $(event.component.element()).find('.dx-datagrid-nodata');
    if (noDataSpan.length > 0) {
      const replaceNoDataSpan = document.createElement('span');
      replaceNoDataSpan.id = 'noDataSpan';

      if (this.isColumnFilterActive) {
        replaceNoDataSpan.append(
          `${this.translocoService.translate('quantityTakeoffFeature.takeoffManager.noDataClearFiltersText')}`
        );
      }
      setTimeout(() => noDataSpan.html(replaceNoDataSpan), 100);
    }
  }

  private createPropertyInfo(name: string, id: string, type?: PropertyType): PropertyInfo {
    return { name, id, type };
  }

  private isAddElementDisabled$() {
    return this.quantityTakeoffManagerFacade.selectedRows$.pipe(
      map((rows) => {
        if (rows.length === 0 || rows.every((row) => !!row.parentId)) {
          return true;
        }

        const parentIds = [...new Set(rows.map((row) => row.parentId ?? row.id))];
        return parentIds.length !== 1;
      })
    );
  }

  readonly isMergeDisabled$ = this.quantityTakeoffManagerFacade.selectedRows$.pipe(
    map((rows) => rows.filter((row) => !row.parentId).length < 2),
    shareReplay(1)
  );

  ngOnDestroy() {
    this.quantityTakeoffManagerFacade.clearRowsSelection();
  }
}

function is3DProperty(property?: string): boolean {
  return property?.includes(',') ?? false;
}
