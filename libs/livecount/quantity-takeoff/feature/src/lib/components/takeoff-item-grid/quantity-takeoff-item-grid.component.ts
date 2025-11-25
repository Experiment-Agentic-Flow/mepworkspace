import {
  Component,
  EventEmitter,
  OnInit,
  Output,
  ViewChild,
  OnDestroy,
  TemplateRef,
  ChangeDetectorRef,
  effect,
} from '@angular/core';
import {
  MEPColumnOptions,
  MEPGridComponent,
  MEPGridOptions,
  createExtensionMethods,
  rowSelectorColumn,
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import {
  QuantityTakeoffItem,
  ConnectFilePsetDefinition,
  PsetDefinition,
  OriginType,
  QuantityAnnotationType,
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
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
  TakeoffDataPublishRequest,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { distinctUntilChanged, filter, map, pairwise, switchMap, take, takeUntil, tap } from 'rxjs/operators';
import { BehaviorSubject, combineLatest, firstValueFrom, fromEvent, Subject } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import $ from 'jquery';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CellClickEvent, EditorPreparingEvent } from 'devextreme/ui/data_grid';
import { USER_SELECTED_VIEW, View } from '@hcworkspace/livecount/mep-grid-views/model';
import { formatDate } from '@angular/common';
import { Workbook } from 'exceljs';
import { exportDataGrid } from 'devextreme/excel_exporter';
import saveAs from 'file-saver';
import { featureScopeName } from '../../transloco.scope';
import { createDialogOptions, MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { SessionStorageService } from '@hcworkspace/shared/utilities/web-storage';
import { MepGridViewsApi } from '@hcworkspace/livecount/mep-grid-views/api';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { clearSelectedAnnotation, CORE_CONNECT_FILE_ITEM_ATTRIBUTES } from '../../constants/constants';
import { ModelsFacade } from '@hcworkspace/livecount/models/data-access';
import {
  ActivePropertiesInfo,
  Model3D,
  PropertyInfo,
  PropertyType,
  Update3DModelRequest,
} from '@hcworkspace/livecount/models/model';
import { ModelsApi } from '@hcworkspace/livecount/models/api';
import { Guid } from 'guid-typescript';
import { AnnotationGroup, AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AnnotationGroupPersistenceData, AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { Quantities } from '@hcworkspace/shared/estimating/annotations/util';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActiveQuantityAnnotationInfo } from '../../models/active-quantity-annotation-info.model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { cloneDeep } from 'lodash';
import { QuantityTakeoffGridsInteractionService } from '../../services/quantity-takeoff-grids-interaction.service';
import { AddTakeoffWorkflow } from '../../models/add-takeoff-workflow.enum';
type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

@Component({
  selector: 'mep-quantity-takeoff-item-grid',
  templateUrl: './quantity-takeoff-item-grid.component.html',
  styleUrls: ['./quantity-takeoff-item-grid.component.scss'],
  standalone: false,
  providers: [QuantityTakeoffGridsInteractionService],
})
export class TakeoffItemGridComponent implements OnInit, OnDestroy {
  @ViewChild(MEPGridComponent) mepGrid: MEPGridComponent;
  @ViewChild('viewSelector', { static: true }) viewSelector: TemplateRef<any>;
  @ViewChild('viewMenus', { static: true }) viewMenus: TemplateRef<any>;
  @ViewChild('manageProperties', { static: true }) managePropertiesTemplate: TemplateRef<any>;
  @ViewChild('managePropertiesButton', { static: true }) managePropertiesButtonTemplate: TemplateRef<any>;
  @ViewChild('dividerTemplate', { static: true }) dividerTemplate: TemplateRef<any>;
  @ViewChild('defineTakeoffItemsButton', { static: true }) defineTakeoffItemsButtonTemplate: TemplateRef<any>;
  gridOptions: MEPGridOptions;
  selectedRow: QuantityTakeoffItem;
  private selectedRows = new BehaviorSubject<QuantityTakeoffItem[]>([]);
  private isTakeoffItemsAvailable = new BehaviorSubject<boolean>(false);
  private unsubscribe$ = new Subject<void>();
  private isColumnFilterActive = false;
  takeoffItems: DataSource;
  hasQuantityTakeoffIds: boolean;
  selectedView: View;
  allActivePropertiesView: View;
  isGridEdited: boolean;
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
  isRowSelected: boolean;
  elementRowSelected: boolean;
  scrollLeft: number;
  areColumnOptionsLoaded: boolean = false;
  fileSaver: fileSaverType = { saveAs };
  excelExporter: excelExporterType = { exportDataGrid };
  private activeAddTakeoffWorkflow = AddTakeoffWorkflow.None;
  private isAddRowInvalidSubject = new BehaviorSubject<boolean>(true);
  isAddRowInvalid$ = this.isAddRowInvalidSubject.asObservable();

  @Output() addTakeoff: EventEmitter<{ isTakeoffElementButtonClick?: boolean }> = new EventEmitter();
  @Output() selectedTakeoffId: EventEmitter<string> = new EventEmitter();
  @Output() viewInactiveColumnInfo: EventEmitter<{ inactiveColumnInfo?: string[] }> = new EventEmitter();
  @Output() selectedTakeoffRow: EventEmitter<QuantityTakeoffItem> = new EventEmitter();
  isOnlyRemainingElement: boolean = false;
  imageURL: string = 'assets/images/SegmentedSwitch_3D.svg';
  show3DView: any = true;
  activePropertiesList: ActivePropertiesInfo[] = [];
  activePropertyDefinitionsWithIds: ActivePropertiesInfo[];
  groupingDefinitionsChanged: boolean = false;
  activeQuantity: { name: string; annotationType: QuantityAnnotationType };
  activeQuantityTakeoffId: string;
  minCountValue = 0;
  // Store all annotation groups in an array to accumulate them
  annotationGroups: AnnotationGroup<any>[] = [];
  selectedDrawing = null;

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private modelsFacade: ModelsFacade,
    private toastService: MepToastService,
    private dialogService: MepDialogService,
    private sessionStorage: SessionStorageService,
    private mepGridViewsApiService: MepGridViewsApi,
    private estimatesApi: EstimatesApi,
    private modelsApi: ModelsApi,
    private readonly changeDetectorRef: ChangeDetectorRef,
    private quantityTakeoffService: QuantityTakeoffService,
    private quantityTakeoffItemQuantitiesFacade: QuantityTakeoffItemQuantitiesFacade,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private annotationsApi: AnnotationsApi,
    private drawingsApi: DrawingsApi,
    private quantityTakeoffGridsInteractionService: QuantityTakeoffGridsInteractionService
  ) {
    this.initializeAnnotationPersistence();
    this.handleCancelRunSuccess();
    this.setupQuantityUpdateEffect();
    this.setUpEscapeKeyHandler();

    this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$
      .pipe(pairwise(), takeUntilDestroyed())
      .subscribe(([previousWorkflow, currentWorkflow]) => {
        this.activeAddTakeoffWorkflow = currentWorkflow;

        if (previousWorkflow === AddTakeoffWorkflow.AddItem && currentWorkflow === AddTakeoffWorkflow.None) {
          this.mepGrid.dxGrid.instance.option('editing.mode', 'cell');
        }
      });
  }

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.setGridEdited(false);
    this.initializeAnnotationWorkflowSubscriptions();
    this.initializeGridWithEstimateData();
  }

  /* This method is specifically designed to initialize the Quantity takeoff manager on isTakeoffManagerLoaded subscription.
 It is crucial that this method is not invoked from any other part of the codebase.
 Calling this method from elsewhere could lead to unintended behavior or system instability.
 Ensure that all initialization logic on isTakeoffManagerLoaded subscription is contained within this method. */
  initializeOnTakeoffManagerLoaded() {
    this.quantityTakeoffManagerFacade.isTakeoffManagerLoaded$
      .pipe(
        filter((loaded) => loaded),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        // When columns are added/removed/reordered through the Manage Properties feature,
        // this flag is set to true, and we need to apply those changes before continuing
        if (this.areManagePropertyChangesPending) {
          this.handleManagePropertiesChanges();
          this.viewInactiveColumnInfo.emit({
            inactiveColumnInfo: this.inactiveColumnsList ? this.inactiveColumnsList.map((col) => col.id) : [],
          });
          this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
        } else if (this.loaderEnabled) {
          this.endCustomLoading();
        } else {
          this.hasQuantityTakeoffIds = false;
          this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
          this.isGridLoaded = true;
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
        }
      });
  }

  onElementGridUpdating(e: string) {
    this.beginCustomLoading();
  }

  onElementUpdated(e: string) {
    this.endCustomLoading();
    (this.mepGrid.dxGrid.dataSource as DataSource).reload();
  }

  //No changes in the grid state when row selector/expand column is clicked
  validGridStateUpdate(): boolean {
    let isValidGridStateUpdate = true;
    if (this.isRowSelected || this.elementRowSelected) {
      this.isRowSelected = false;
      this.elementRowSelected = false;
      isValidGridStateUpdate = false;
    }
    return isValidGridStateUpdate;
  }

  async publishTakeoffData() {
    this.beginCustomLoading();

    const publishTakeoffDataRequest = this.buildPublishTakeoffDataRequest();

    this.quantityTakeoffManagerFacade.publishTakeoffData(publishTakeoffDataRequest);

    const response = await firstValueFrom(this.quantityTakeoffManagerFacade.publishTakeoffDataResponse$);

    this.endCustomLoading();

    this.handlePublishResponse(response);
  }

  downloadTakeoffItems() {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet();

    this.excelExporter
      .exportDataGrid({
        component: this.mepGrid.dxGrid.instance,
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
    // Cancel the editing state in the grid
    this.mepGrid?.dxGrid?.instance?.cancelEditData();

    // Only handle annotation cleanup for item workflow (not element workflow) as of now
    if (this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem && this.annotationGroups.length > 0) {
      this.annotationsApi.discardPendingAnnotationGroups(this.annotationGroups.map((group) => group.id));
      // Reload annotations for drawing to remove the unsaved annotations
      this.annotationsApi.loadAnnotationsForDrawing(this.selectedDrawing.id);
      // Clear the annotation groups array since we're canceling
      this.annotationGroups = [];
      this.sharedGraphicalTakeoffApi.cancelRun(true);
    }

    this.quantityTakeoffGridsInteractionService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.None);
  }

  onAddTakeoffCommit() {
    this.beginCustomLoading();

    if (this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem) {
      // Cleanup annotations before saving
      this.removeNewRowPendingAnnotationCellData();
      this.saveAnnotationGroups();
      this.sharedGraphicalTakeoffApi.cancelRun(true);

      this.mepGrid?.dxGrid?.instance?.saveEditData();
    } else {
      this.quantityTakeoffGridsInteractionService.commitAddedElement();
    }
  }

  saveAnnotationGroups(): void {
    if (this.annotationGroups.length > 0) {
      this.annotationsApi.discardPendingAnnotationGroups(this.annotationGroups.map((group) => group.id));
      this.annotationsApi.persistGroups({
        groupsToSave: this.annotationGroups,
        groupIdsToDelete: [],
      } as AnnotationGroupPersistenceData);
    }
  }

  selectedElementTakeoffId(takeoffId: string) {
    this.selectedTakeoffId.emit(takeoffId);
  }

  onCellClick = (event: CellClickEvent) => {
    if (event) {
      let data = event.data;
      let column = event.column?.name;
      this.isRowSelected = column === this.gridConfig.rowSelector;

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
    this.mepGrid?.dxGrid?.instance.state(gridState);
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
    this.mepGridViewsApiService.updateMepGridView(this.selectedView.id, 'Value', {
      gridConfig: this.currentGridStateInfo,
      inactiveColumnsInfo: this.inactiveColumnsList?.map((col) => col.id),
    });
    this.quantityTakeoffManagerFacade.setGridEdited(false);
  }

  onColumnConfigurationApplied(updatedActiveColumns: PropertyInfo[]) {
    if (!this.isActiveColumnsListChanged(updatedActiveColumns, this.previousActiveColumnsList)) {
      return;
    }
    // Update the active columns list with the new active columns
    this.activeColumnsList = updatedActiveColumns.slice();

    // Get the list of active 3D properties from the updated active columns
    const active3DProperties = this.activeColumnsList
      .filter((column) => is3DProperty(column.id))
      .sort((a, b) => a.sortDate.getTime() - b.sortDate.getTime());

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
    this.mepGridViewsApiService.setDefaultView(this.allActivePropertiesView);
  }

  /**
   * Gets the default view columns with proper visibility and order
   * @returns Array of column configurations for the default view
   */
  allActivePropertiesViewColumns(): MEPColumnOptions[] {
    // 1. Get base columns from grid options (these already have the correct initial order)
    const baseColumns = this.gridOptions.columns;

    return [
      {
        ...rowSelectorColumn,
        fixed: true,
        visibleIndex: 0,
      },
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
          visibleIndex: index + 1,
        };

        return newColumn;
      }),
    ];
  }

  deleteTakeoffItem() {
    if (!this.selectedRow) return;

    const selectedItemIdToDelete =
      this.isOnlyRemainingElement && this.selectedRow.parentId ? this.selectedRow.parentId : this.selectedRow.id;

    const dialogOptions = this.createDeleteDialogOptions();
    const deleteDialog = this.dialogService.customDialog(dialogOptions);

    deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
      if (deleteConfirmed) {
        this.deleteRowFromGrid(selectedItemIdToDelete);
      }
    });
  }

  /**
   * Deletes rows from the grid by their IDs
   * @param takeoffItemId item ID to delete
   */
  deleteRowFromGrid(takeoffItemId: string) {
    if (!this.hasValidGridInstance()) {
      console.warn('No valid IDs provided for deletion or grid not initialized');
      return;
    }

    const gridInstance = this.mepGrid.dxGrid.instance;
    const dataSource = gridInstance.getDataSource();
    const store = dataSource.store();

    try {
      this.beginCustomLoading();
      store.remove(takeoffItemId);
    } catch (error) {
      console.log('Failed to Delete Item', error);
      this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
      this.endCustomLoading();
    }
  }

  handleDeleteSuccess() {
    this.toastService.success(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteSuccessful'));
    this.endCustomLoading();
    this.resetGridRowSelectionData();
  }

  updateIsOnlyRemainingElement(event) {
    this.isOnlyRemainingElement = event;
  }

  getViewToggleButtonImage(): string {
    return this.show3DView ? 'assets/images/SegmentedSwitch_3D.svg' : 'assets/images/SegmentedSwitch_2D.svg';
  }

  viewToggleButtonClicked() {
    this.show3DView = !this.show3DView;
    this.quantityTakeoffManagerFacade.set3DView(this.show3DView);
    this.setUpdatedImageinToolbar();
  }

  setViewToggleButtonImage() {
    this.quantityTakeoffManagerFacade.isDrawingSelected$.pipe(take(1)).subscribe((isDrawingSelected) => {
      this.quantityTakeoffManagerFacade.set3DView(!isDrawingSelected);
      this.show3DView = !isDrawingSelected;
      this.setUpdatedImageinToolbar();
    });
  }

  setUpdatedImageinToolbar() {
    const toggleButton = this.gridOptions.toolbarOptions.items.find((item) => item.id === 'toggle3DViewButton');
    if (toggleButton) {
      toggleButton.imageSrc = this.getViewToggleButtonImage();
    }
    this.repaintGrid();
  }

  repaintGrid() {
    if (this.mepGrid && this.mepGrid.dxGrid) {
      this.mepGrid.dxGrid.instance.repaint();
    }
  }

  onGroupingDefinitionUpdated() {
    this.groupingDefinitionsChanged = true;
    this.beginCustomLoading();
  }

  beginCustomLoading() {
    this.mepGrid?.dxGrid?.instance?.instance().beginCustomLoading('');
    this.loaderEnabled = true;
  }

  endCustomLoading() {
    this.mepGrid?.dxGrid?.instance?.instance().endCustomLoading();
    this.loaderEnabled = false;
  }

  /**
   * Finds and removes an annotation group by its ID from the local annotation groups array
   * @param annotationGroupId The ID of the annotation group to remove
   * @returns true if an annotation group was found and removed, false otherwise
   */
  removeAnnotationGroupById(annotationGroupId: string): boolean {
    // Find the annotation group to remove
    const groupToRemove = this.annotationGroups.find((group) => group.estimateLineItemId === annotationGroupId);

    if (!groupToRemove) {
      return false;
    }

    // Store the initial length for return value calculation
    const initialLength = this.annotationGroups.length;

    // Remove the annotation group from the array
    this.annotationGroups = this.annotationGroups.filter((group) => group.estimateLineItemId !== annotationGroupId);

    // Hide the annotations on the canvas
    this.annotationsApi.discardPendingAnnotationGroups([groupToRemove.id]);

    // If needed, update any UI elements or refresh affected components
    this.updateUIAfterAnnotationRemoval(groupToRemove.estimateLineItemId);

    // Return true if something was removed
    return this.annotationGroups.length < initialLength;
  }

  resetGridRowSelectionData() {
    this.selectedRow = null;
    this.selectedRows.next([]);
  }

  private onAddTakeoffItemClick() {
    this.quantityTakeoffGridsInteractionService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.AddItem);
    this.addNewRowToGrid();
  }

  private onAddTakeoffElementClick() {
    if (!this.selectedRow) return;

    const gridInstance = this.mepGrid?.dxGrid?.instance;
    if (!gridInstance) return;

    const rowKey = this.selectedRow.id;
    gridInstance.navigateToRow(rowKey).then(() => {
      // Expand the parent row if needed so the element grid renders.
      if (!gridInstance.isRowExpanded(rowKey)) {
        gridInstance.expandRow(rowKey);
      }

      requestAnimationFrame(() => {
        this.quantityTakeoffGridsInteractionService.addElementToGrid(rowKey);
      });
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

  private initializeAnnotationWorkflowSubscriptions() {
    this.drawingsApi.selectedDrawing$.pipe(takeUntil(this.unsubscribe$)).subscribe((drawing) => {
      const previousSelectedDrawingId = this.selectedDrawing?.id;
      const previousSelectedDrawingScaleId = this.selectedDrawing?.scaleId;

      this.selectedDrawing = drawing;

      // Workaround: Clear pending annotations only when drawing changes or scale changes from a valid value.
      // Do not clear when scale is initially set (e.g., from 'Not Set' to a specific scale ID) on first annotation click,
      // as the canvas has not yet canceled the annotation drawing at this point.
      if (
        this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem &&
        (previousSelectedDrawingId !== drawing.id ||
          (!!previousSelectedDrawingScaleId &&
            previousSelectedDrawingScaleId !== 'Not Set' &&
            previousSelectedDrawingScaleId !== drawing.scaleId))
      ) {
        this.removeNewRowPendingAnnotationCellData();
      }
    });
  }

  private setupQuantityUpdateEffect(): void {
    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();

      // Determine which quantity value to update based on annotation type
      const quantity = this.getQuantityUpdateFromProgress(qty);

      if (quantity) {
        this.updateOrRemoveNewRowQuantityCellAnnotationInfo(this.activeQuantity.name, 'update', { value: quantity });
      }
    });
  }

  private getQuantityUpdateFromProgress(qty: Quantities): number | null {
    if (!qty) {
      return null;
    }

    switch (this.activeQuantity.annotationType) {
      case QuantityAnnotationType.count:
        return qty.countedCount ?? null;

      case QuantityAnnotationType.length:
        return qty.countedLength ?? null;

      default:
        return null;
    }
  }

  private async initializeGridWithEstimateData(): Promise<void> {
    const selectedEstimate = await firstValueFrom(this.estimatesApi.selectedEstimate$);
    this.selectedEstimateId = selectedEstimate.id;
    await this.gridConfig.initializeConfigurations();
    await this.initializeDataSourceAfterModelProcessing();
    this.setUpGridOptions();
    this.configureDefaultView();
    this.changeDetectorRef.detectChanges();
    this.mepGrid.dxGrid?.instance.on('cellClick', this.onCellClick);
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
      takeUntil(this.unsubscribe$)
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
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        if (this.takeoffItems && this.groupingDefinitionsChanged) {
          this.takeoffItems.reload();
          this.groupingDefinitionsChanged = false;
          this.endCustomLoading();
        }
      });

    this.initializeOnTakeoffManagerLoaded();

    this.quantityTakeoffManagerFacade.selectedRowItem$.pipe(takeUntil(this.unsubscribe$)).subscribe((row) => {
      this.elementRowSelected = false;
      if (row) {
        this.selectedRow = row;
        this.selectedRows.next([row]);
        this.fetchTakeoffItemDetails();
        if (row.parentId) {
          this.elementRowSelected = true;
          this.mepGrid.dxGrid?.instance?.deselectAll();
        }
      } else {
        this.resetGridRowSelectionData();
      }
    });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.quantityTakeoffManagerFacade.quantityTakeoffIdsForDeletion$,
    ])
      .pipe(
        filter(([isTakeoffItemDeleted, _]) => isTakeoffItemDeleted === true),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, quantityTakeoffIds]) => {
        this.hasQuantityTakeoffIds = quantityTakeoffIds?.length > 0;
        if (this.hasQuantityTakeoffIds) {
          this.stateService.deleteAnnotationGroupsByQuantityTakeoffIds(quantityTakeoffIds);
        }
        this.takeoffItems.reload().then(() => {
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
          if (!this.hasQuantityTakeoffIds) {
            this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
            this.handleDeleteSuccess();
          }
          this.onSelectionChanged({ currentDeselectedRowKeys: [], selectedRowsData: [] });
        });
      });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.stateService.isAnnotationGroupDeleted$,
    ])
      .pipe(
        filter(([isTakeoffItemDeleted, isAnnotationGroupDeleted]) => isAnnotationGroupDeleted === true),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, isAnnotationGroupDeleted]) => {
        this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
        if (isTakeoffItemDeleted && this.hasQuantityTakeoffIds) {
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
          this.handleDeleteSuccess();
        }
      });

    combineLatest([
      this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$,
      this.stateService.isAnnotationGroupDeletionFailed$,
    ])
      .pipe(
        filter(([isTakeoffItemDeleted, isAnnotationGroupDeletionFailed]) => isAnnotationGroupDeletionFailed === true),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, isAnnotationGroupDeletionFailed]) => {
        this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
        if (isTakeoffItemDeleted && this.hasQuantityTakeoffIds) {
          this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed'));
        }
        this.endCustomLoading();
      });

    // Handle takeoff item deletion failure
    this.quantityTakeoffManagerFacade.isTakeoffItemDeleted$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((deleted) => deleted === false)
      )
      .subscribe(() => {
        this.toastService.error(this.translocoService.translate('quantityTakeoffFeature.deleteTakeoff.deleteFailed'));
        this.endCustomLoading();
        this.quantityTakeoffManagerFacade.resetQuantityTakeoffIdsAndIsTakeoffItemDeleted();
      });

    this.mepGridViewsApiService.isApplicationSettingsGroupExists$
      .pipe(
        filter((exists) => exists !== undefined),
        take(1)
      )
      .subscribe((exists) => {
        if (exists) {
          this.mepGridViewsApiService.getAllMepGridViews();
        } else {
          this.mepGridViewsApiService.setSelectedView(this.allActivePropertiesView);
        }
      });

    this.stateService.isGridViewUpdated$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((updated) => updated && !this.selectedView.isDefaultView)
      )
      .subscribe((updated) => {
        const message = this.translocoService.translate('quantityTakeoffFeature.views.viewUpdatedSuccessfully', {
          viewName: this.selectedView?.name,
        });
        this.toastService.success(message);
        this.stateService.setIsGridUpdated(false);
      });

    this.quantityTakeoffManagerFacade.isGridEdited$.pipe(takeUntil(this.unsubscribe$)).subscribe((isGridEdited) => {
      this.isGridEdited = isGridEdited;
    });

    this.activeColumnsListChange$.pipe(takeUntil(this.unsubscribe$)).subscribe((activeColumnsList) => {
      if (activeColumnsList && this.mepGrid.dxGrid && this.mepGrid.dxGrid.dataSource instanceof DataSource) {
        // Filter out hidden columns and columns that should be excluded
        const visibleColumns = activeColumnsList
          .filter(
            (col) =>
              // Only include visible columns (not marked as hidden)
              !col.isHidden &&
              // Exclude documentName and rowSelector
              col.id !== 'documentName' &&
              col.id !== this.gridConfig.rowSelector
          )
          .map((col) => col.id);

        // Combine essential fields with visible columns
        const fieldsToProject = [...CORE_CONNECT_FILE_ITEM_ATTRIBUTES, ...visibleColumns];

        // Update projection fields in grid config
        this.quantityTakeoffManagerFacade.setFieldsToProject(fieldsToProject);

        // Reload the data source with new projection
        this.mepGrid.dxGrid.dataSource.reload();
      }
    });

    this.stateService.selectedView$
      .pipe(
        filter((selectedView) => !!selectedView),
        distinctUntilChanged((prev, curr) => prev.id === curr.id),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((selectedView) => {
        this.sessionStorage.set(USER_SELECTED_VIEW, selectedView.name);
        this.selectedView = selectedView;
        this.updateGridState();
      });

    this.quantityTakeoffManagerFacade.getPropertyCellDataToReset$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((cellData) => !!cellData) // Only proceed if cellData is truthy
      )
      .subscribe((cellData) => {
        this.beginCustomLoading();
      });

    combineLatest([
      this.quantityTakeoffManagerFacade.isPropertyChangesetRemoved$,
      this.quantityTakeoffManagerFacade.isElementResetting$,
    ])
      .pipe(
        takeUntil(this.unsubscribe$),
        filter(([isPropertyChangesetRemoved, isElementResetting]) => {
          return isPropertyChangesetRemoved && !isElementResetting;
        })
      )
      .subscribe(() => {
        requestAnimationFrame(() => {
          this.endCustomLoading();
          if (this.takeoffItems) {
            this.takeoffItems.reload().then(() => {
              this.mepGrid.dxGrid?.instance.refresh();
            });
          }
        });
      });

    window.onresize = () => this.addNoDataText({ component: this.mepGrid.dxGrid.instance });

    this.modelsFacade.models$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((models) => models.length > 0),
        tap((models) => {
          if (this.groupingDefinitionsChanged) {
            this.quantityTakeoffManagerFacade.processModelUpdates(models);
          }
        }),
        switchMap((models) => {
          const uniqueConnectFileIds = [...new Set(models.map((model) => String(model.connectFileId)))];
          return this.quantityTakeoffService
            .getPsetDefinitions(uniqueConnectFileIds)
            .pipe(map((response) => ({ models, response })));
        })
      )
      .subscribe(({ models, response }) => {
        if (this.activeColumnsList.length == 0 && this.inactiveColumnsList.length == 0) {
          // Only update columns if they are not already set
          const { activeColumns, inactiveColumns } = this.generateActiveInactiveColumns(models, response);
          this.activeColumnsList = activeColumns;
          this.inactiveColumnsList = inactiveColumns;

          // Update previous columns lists
          this.updateActiveColumnsList();
          this.updatePreviousInactiveColumnsList(this.inactiveColumnsList);
        }
      });

    this.quantityTakeoffManagerFacade.addTakeoffEntryResponse$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((response) => response !== undefined)
      )
      .subscribe((response) => {
        this.mepGrid.dxGrid.instance.cancelEditData();
        this.quantityTakeoffGridsInteractionService.setActiveAddTakeoffWorkflow(AddTakeoffWorkflow.None);

        if (response.isSuccess) {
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

    // Listen for grid actions from the manager facade
    this.quantityTakeoffItemQuantitiesFacade.removeCommittedAnnotationGroup$
      .pipe(
        filter((action) => !!action),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((action) => {
        if (action.annotationGroupId) {
          this.removeAnnotationGroupById(action.annotationGroupId);
        }
      });

    this.quantityTakeoffItemQuantitiesFacade.activeQuantityChanged$
      .pipe(
        filter((activeQuantity) => !!activeQuantity),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((activeQuantity) => {
        this.removeNewRowPendingAnnotationCellData();
        this.initializeNewRowActiveQuantityCellForAnnotation(activeQuantity);
        this.setTakeoffTool();
      });
  }

  private initializeNewRowActiveQuantityCellForAnnotation(activeQuantity: {
    name: string;
    annotationType: QuantityAnnotationType;
  }) {
    this.activeQuantity = activeQuantity;
    this.activeQuantityTakeoffId = Guid.create().toString();

    this.updateOrRemoveNewRowQuantityCellAnnotationInfo(this.activeQuantity.name, 'update', {
      quantityTakeoffId: this.activeQuantityTakeoffId,
      pendingAnnotation: true,
      value: null,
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
      activeColumns: [
        ...activeColumns.map((activeColumn, index) => {
          const sortDate = new Date();
          sortDate.setMilliseconds(sortDate.getMilliseconds() + (index + 1));

          return { ...activeColumn, sortDate };
        }),
      ],
      inactiveColumns,
    };
  }

  /**
   * Extracts active default columns from the grid configuration
   * @returns Array of PropertyInfo objects for default columns
   */
  private extractActiveDefaultColumns(): PropertyInfo[] {
    const activeColumns: PropertyInfo[] = [];
    const defaultColumns = this.gridConfig.getAllApplicableColumns();

    // Add non-3D default columns to activeColumns first
    defaultColumns.forEach((column: MEPColumnOptions) => {
      // Skip 3D properties as they will be handled separately
      if (!is3DProperty(column.dataField)) {
        if (column.name === 'count') {
          activeColumns.push(this.createPropertyInfo(column.caption, column.name, PropertyType.Number));
        } else {
          activeColumns.push(this.createPropertyInfo(column.caption, column.name));
        }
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
    const connectFileId = String(model.connectFileId);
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
      modelName: model?.name ?? undefined,
      modelId: model?.id ?? undefined,
    };
  }

  private fetchTakeoffItemDetails() {
    let itemRowDetails: QuantityTakeoffItem;
    if (this.selectedRow.parentId === null || !this.selectedRow.hasOwnProperty('parentId')) {
      itemRowDetails = this.selectedRow;
    } else {
      itemRowDetails = this.takeoffItems.items().find((item) => item.id === this.selectedRow.parentId);
    }
    this.selectedTakeoffRow.emit(itemRowDetails);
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
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.stateStoring.customLoad = this.stateService.loadSelectedViewGridConfig;
    this.gridOptions.stateStoring.customSave = (e) => this.currentGridState(e);

    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      getQuantityCellPropertyType: this.gridConfig.getQuantityCellPropertyType,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onEditingStart = (e) => this.onEditingStart(e);
    this.gridOptions.onInitNewRow = (e) => {
      e.data.itemType = 'other';
      e.data.origin = OriginType.manual;
    };
    this.gridOptions.onRowPrepared = (e) => this.onRowPrepared(e);
    this.gridOptions.onKeyDown = (e) => this.onGridKeyDown(e);
    this.gridOptions.onEditorPreparing = (e) => this.onEditorPreparing(e);
    this.setUpToolbarOptions();
  }

  private onSelectionChanged(e) {
    if (this.isRowSelected || this.isValidSelectionChangeEvent(e)) {
      this.isOnlyRemainingElement = false;
      this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData[0]);
      this.selectedRows.next(e.selectedRowsData || []);
    }
  }

  private onGridKeyDown(e) {
    if (e.event.key === 'Escape' && this.activeAddTakeoffWorkflow !== AddTakeoffWorkflow.None) {
      e.event.stopPropagation();
      this.onAddTakeoffCancel();
    }
  }

  private onEditingStart(e) {
    // Prevent editing of quantity cells if there are existing or pending annotations
    if (!!e.data?.[e.column.name]?.hasAnnotation || !!e.data?.[e.column.name]?.pendingAnnotation) {
      e.cancel = true;
    }
  }

  private onEditorPreparing(e: EditorPreparingEvent) {
    if (e.parentType === 'dataRow' && !e.row.data.id) {
      const defaultValueChangeHandler = e.editorOptions.onValueChanged;
      e.editorOptions.onValueChanged = (args) => {
        defaultValueChangeHandler(args);

        this.validateAddRow(e.row.data);
      };
    }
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

  private isValidSelectionChangeEvent(e): boolean {
    // This method checks if the selection change event is valid
    // It returns true if the row is deselected or if a row is selected by clicking non-editable cells(not by selecting the row selector)
    return (!this.elementRowSelected && e.currentDeselectedRowKeys.length > 0) || e.selectedRowsData.length > 0;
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

  private onCellPrepared(e: any) {
    if (!!e.row && e.row.isExpanded && !this.ExpandedRowKeys.includes(e.row.key)) {
      this.ExpandedRowKeys.push(e.row.key);
      this.beginCustomLoading();
    }

    if (!!e.data?.[e.column.name]?.hasAnnotation || !!e.data?.[e.column.name]?.pendingAnnotation) {
      e.cellElement.classList.add('read-only-cell');
    }
  }

  private currentGridState(gridState: any) {
    if (this.validGridStateUpdate()) {
      this.currentGridStateInfo = gridState;
      this.sortActiveColumnsByGridState(this.activeColumnsList, gridState.columns);
      this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    }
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
        id: 'viewDivider',
        location: 'before',
        htmlTemplateRef: this.dividerTemplate,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'toggle3DViewButton',
        imageSrc: this.getViewToggleButtonImage(),
        location: 'before',
        templateCssClass: 'toggle-view-button',
        itemClicked: () => this.viewToggleButtonClicked(),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'publishTakeoffDataButton',
        imageSrc: 'assets/images/sync-pending.svg',
        disableItem$: this.isTakeoffItemsAvailable.asObservable().pipe(map((isAvailable) => !isAvailable)),
        tooltipText: this.translocoService.translate(featureScopeName + '.publishTakeoffData.tooltip'),
        itemClicked: () => this.publishTakeoffData(),
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'addTakeoffElementButton',
        imageSrc: 'assets/images/add_Takeoff_element_button.svg',
        // Disable when no selection OR when the selected row is an element (has a parentId)
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0 || !!rows[0]?.parentId)),
        tooltipText: this.translocoService.translate(
          featureScopeName + '.addTakeoff.addTakeoffElement.addTakeoffElementToolTipText'
        ),
        itemClicked: () => this.onAddTakeoffElementClick(),
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemButton',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteItem'),
        itemClicked: () => {
          this.deleteTakeoffItem();
        },
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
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
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'addTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.onAddTakeoffItemClick(),
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow !== AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'cancelAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.cancel'),
        itemClicked: (_) => this.onAddTakeoffCancel(),
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow === AddTakeoffWorkflow.None)
        ),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'commitAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.commit'),
        disableItem$: combineLatest([
          this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$,
          this.isAddRowInvalid$,
        ]).pipe(map(([workflow, isInvalid]) => workflow === AddTakeoffWorkflow.AddItem && isInvalid)),
        itemClicked: (_) => this.onAddTakeoffCommit(),
        hideItem$: this.quantityTakeoffGridsInteractionService.activeAddTakeoffWorkflow$.pipe(
          map((workflow) => workflow === AddTakeoffWorkflow.None)
        ),
      },
    ];
  }

  private buildPublishTakeoffDataRequest(): TakeoffDataPublishRequest {
    const requiredTakeoffProperties = ['id', 'jobModelId', 'estimateId'];
    return {
      estimateId: this.selectedEstimateId,
      activeColumns: [
        ...requiredTakeoffProperties,
        ...this.activeColumnsList
          .filter((col) => col.id !== 'documentName' && col.id !== 'origin' && col.id !== this.gridConfig.rowSelector)
          .map((col) => col.id),
      ],
    };
  }

  private handlePublishResponse(response: { isSuccess: boolean }) {
    if (response.isSuccess) {
      this.toastService.success(
        this.translocoService.translate(featureScopeName + '.publishTakeoffData.successMessage')
      );
    } else {
      this.toastService.error(this.translocoService.translate(featureScopeName + '.publishTakeoffData.failureMessage'));
    }
  }

  private addNewRowToGrid(): void {
    const gridInstance = this.mepGrid.dxGrid.instance;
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

    // Use Angular's zone.run to handle the timeout properly
    requestAnimationFrame(() => {
      gridInstance.addRow();
      gridInstance.repaint();
      this.isAddRowInvalidSubject.next(true);
    });
  }

  private extractInsertedRowData(): Partial<ConnectFileItem> | null {
    // Find the inserted row (DevExtreme keeps inserted rows in editData)
    const editingChanges = this.mepGrid.dxGrid.instance.option('editing')?.changes;
    const insertedRow = editingChanges?.find((e) => e.type === 'insert');
    return insertedRow?.data ? insertedRow.data : null;
  }

  private validateAddRow(newRowData: ConnectFileItem) {
    this.isAddRowInvalidSubject.next(!newRowData?.itemDescription || newRowData.itemDescription.trim().length === 0);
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
    this.quantityTakeoffManagerFacade.setGridEdited(true);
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
   * Adds columns from activeColumnsList that don't exist in grid options yet
   */
  private addNewlyActivatedColumns(): void {
    const newColumns = this.activeColumnsList
      .filter((activeColumn) => !this.gridOptions.columns.some((col) => col.name === activeColumn.id))
      .sort((a, b) => a.sortDate.getTime() - b.sortDate.getTime());

    if (newColumns.length > 0) {
      const columnConfigurations = newColumns.map((column) =>
        this.gridConfig.getPropertiesColumnConfiguration(column.id)
      );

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

    requestAnimationFrame(() => {
      this.mepGrid.dxGrid.instance.state(this.currentGridStateInfo);
    });
  }

  private validateIsGridEditEvent(event) {
    const eventName = event.fullName.includes('columns') ? event.fullName.split('.')[1] : event.fullName;

    if (!this.isGridLoaded || !this.gridConfig.validEditOperations.includes(eventName)) {
      return;
    } else if (!this.isGridEdited && eventName) {
      this.isGridEdited = this.gridConfig.validateGridEditEvent(event);
    }

    this.quantityTakeoffManagerFacade.setGridEdited(this.isGridEdited);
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

  private createDeleteDialogOptions() {
    const hasParent = Boolean(this.selectedRow?.parentId);
    const messageKey = !hasParent
      ? '.deleteTakeoff.deleteTakeoffMessage'
      : this.isOnlyRemainingElement
        ? '.deleteTakeoff.deleteOnlyRemainingElementMessage'
        : '.deleteTakeoff.deleteTakeoffElementMessage';

    return createDialogOptions({
      title: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteTakeoffHeader'),
      primaryButtonText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.delete'),
      secondaryButtonText: this.translocoService.translate(featureScopeName + '.cancel'),
      dialogWidth: '316px',
      useInnerHTML: true,
      message: this.translocoService.translate(featureScopeName + messageKey),
    });
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$
      .pipe(
        filter(
          (data) =>
            (data.isExternal === false || (data.isExternal === undefined && !!data.groupId)) &&
            this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.removeNewRowPendingAnnotationCellData();
      });
  }

  /**
   * Updates any UI elements that need to be refreshed after an annotation is removed
   * @param removedGroup The annotation group that was removed
   */
  private updateUIAfterAnnotationRemoval(quantityTakeoffId: string): void {
    if (this.hasValidGridInstance()) {
      const gridInstance = this.mepGrid.dxGrid.instance;

      // First check if there are any editing changes (newly added rows)
      const editingChanges = gridInstance.option('editing')?.changes;
      const insertedRow = editingChanges?.find((e) => e.type === 'insert');

      // Determine field to update based on active quantity
      const targetField = this.findFieldByQuantityTakeoffId(insertedRow.data, quantityTakeoffId);

      if (targetField) {
        // Reset the identified cell
        this.updateOrRemoveNewRowQuantityCellAnnotationInfo(targetField, 'remove');
      }
    }
  }

  private findFieldByQuantityTakeoffId(rowData: any, quantityTakeoffId: string): string | undefined {
    if (!rowData || !quantityTakeoffId) {
      return undefined;
    }

    return Object.keys(rowData).find((field) => {
      const cellData = rowData[field];
      return cellData && typeof cellData === 'object' && cellData.quantityTakeoffId === quantityTakeoffId;
    });
  }

  private hasValidGridInstance(): boolean {
    return !!this.mepGrid?.dxGrid?.instance;
  }

  private setTakeoffTool() {
    const annotationGroupType = this.getAnnotationGroupTypeFromQuantityAnnotationType(
      this.activeQuantity.annotationType
    );

    if (annotationGroupType) {
      this.sharedGraphicalTakeoffApi.startTakeoff({
        takeoffId: this.activeQuantityTakeoffId,
        itemDescription: undefined,
        annotationGroupType,
        isLinkToEstimatingStep: false,
        presentation: 'secondary',
      });
    }
  }

  private updateOrRemoveNewRowQuantityCellAnnotationInfo(
    fieldName,
    operation: 'update' | 'remove',
    annotationInfo: Partial<ActiveQuantityAnnotationInfo> = {}
  ): void {
    const gridInstance = this.mepGrid.dxGrid.instance;
    const newRowData = this.extractInsertedRowData();

    if (newRowData) {
      if (operation === 'remove') {
        delete newRowData[fieldName];
      } else {
        const activeQuantityCellData = newRowData[fieldName] || {};

        newRowData[fieldName] = {
          ...activeQuantityCellData,
          ...annotationInfo,
        };

        if (!!newRowData[fieldName].annotationId) {
          newRowData[fieldName].hasAnnotation = true;
        }
      }

      gridInstance.repaintRows([0]); // Repaint only the new row
    }
  }

  private removeNewRowPendingAnnotationCellData() {
    const gridInstance = this.mepGrid.dxGrid.instance;
    const newRowData = this.extractInsertedRowData();

    if (!!newRowData) {
      Object.keys(newRowData).forEach((fieldName) => {
        const cellData = newRowData[fieldName];

        if (!!cellData?.pendingAnnotation) {
          delete newRowData[fieldName];
        }
      });

      gridInstance.repaintRows([0]); // Repaint only the new row
    }
  }

  private getAnnotationGroupTypeFromQuantityAnnotationType(annotationType: QuantityAnnotationType) {
    switch (annotationType) {
      case 'count': {
        return AnnotationGroupType.manualCountTakeoff;
      }
      case 'length': {
        return AnnotationGroupType.lengthTakeoff;
      }
      case 'area': {
        return AnnotationGroupType.areaTakeoff;
      }
    }
  }

  private initializeAnnotationPersistence() {
    this.annotationsApi.linkedAnnotationGroupsPersistenceRequiresHandling$
      .pipe(
        filter(() => this.activeAddTakeoffWorkflow === AddTakeoffWorkflow.AddItem),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((data) => {
        const groupToSave = data.groupsToSave[0];

        // Add the annotation group to our array to accumulate all groups
        this.annotationGroups.push(groupToSave);
        this.annotationsApi.setPendingAnnotationGroups([groupToSave]);

        const annotationInfo = {
          annotationId: groupToSave.id,
          pendingAnnotation: false,
          drawingId: groupToSave.drawingId,
        } as ActiveQuantityAnnotationInfo;

        if (this.activeQuantity.annotationType === 'area') {
          annotationInfo.value = groupToSave.annotations[0][this.activeQuantity.annotationType];
        }

        this.updateOrRemoveNewRowQuantityCellAnnotationInfo(this.activeQuantity.name, 'update', annotationInfo);
        // Reset the current annotation group in the annotations API
        this.annotationsApi.resetCurrentAnnotationGroup();
        this.sharedGraphicalTakeoffApi.cancelRun(true);
        this.activeQuantity = null;
        this.activeQuantityTakeoffId = null;
      });
  }

  /**
   * Clears the row selection by immediately clearing local state and dispatching action to NgRx store
   */
  private clearRowSelection(): void {
    // Only dispatch if there's an active selection to clear
    if (this.selectedRow) {
      this.selectedRow = undefined;

      this.quantityTakeoffManagerFacade.clearRowSelection();
    }
  }

  ngOnDestroy() {
    this.clearRowSelection();
    this.unsubscribe$.next();
  }
}

function is3DProperty(property?: string): boolean {
  return property?.includes(',') ?? false;
}
