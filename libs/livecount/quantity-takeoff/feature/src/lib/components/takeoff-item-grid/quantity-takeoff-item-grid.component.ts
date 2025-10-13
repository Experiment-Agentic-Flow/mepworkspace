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
} from '@hcworkspace/shared/user-interface/mep-grid';
import { TakeoffItemGridConfig } from './configuration/takeoff-item-grid-config';
import { TranslocoService } from '@jsverse/transloco';
import {
  QuantityTakeoffItem,
  ConnectFilePsetDefinition,
  PsetDefinition,
  OriginType,
  QuantityAnnotationType,
  PropertyDetail,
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
  QuantityTakeoffFacade,
  QuantityTakeoffItemQuantitiesFacade,
  QuantityTakeoffManagerFacade,
  QuantityTakeoffService,
} from '@hcworkspace/livecount/quantity-takeoff/data-access';
import { filter, map, switchMap, take, takeUntil, tap, withLatestFrom } from 'rxjs/operators';
import { BehaviorSubject, combineLatest, firstValueFrom, of, Subject, Subscription } from 'rxjs';
import { QuantityTakeoffGridExtensionMethods } from './configuration/quantity-takeoff-grid-extension-methods';
import DataSource from 'devextreme/data/data_source';
import $ from 'jquery';
import { StateService } from '../../application-services/state.service';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { CellClickEvent, DataChange, FocusedCellChangingEvent } from 'devextreme/ui/data_grid';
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
import { TakeoffDataPublishRequest } from 'libs/livecount/quantity-takeoff/data-access/src/lib/models/takeoff-publish-data-request';
import { Guid } from 'guid-typescript';
import { AnnotationGroup, AnnotationGroupSaveObject, AnnotationGroupType, AnnotationWith, AreaTakeoffAnnotation, CrudOperation } from '@hcworkspace/shared/estimating/annotations/model';
import { QuantityNames } from '../../assets/default-data/quantity-names';
import { QuantitiesUnitTypeMapping } from '../../assets/default-data/quantities-unit-type-mapping';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CanvasManager } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';

type fileSaverType = { saveAs: Function };
type excelExporterType = { exportDataGrid };

@Component({
  selector: 'mep-quantity-takeoff-item-grid',
  templateUrl: './quantity-takeoff-item-grid.component.html',
  styleUrls: ['./quantity-takeoff-item-grid.component.scss'],
  standalone: false,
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
  defaultView: View = {
    id: 'QUANTITY_TAKEOFF_DEFAULT_VIEW',
    name: this.translocoService.translate('quantityTakeoffFeature.views.defaultView'),
    gridConfig: {},
    isDefaultView: true,
  };
  isGridEdited: boolean;
  isGridLoaded: boolean;
  currentGridStateInfo: any;
  activeColumnsList: PropertyInfo[] = [];
  visibleActiveColumnIds: string[] = [];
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
  private isAddNewTakeoffItemRowVisibleSubject = new BehaviorSubject<boolean>(false);
  isAddNewTakeoffItemRowVisible$ = this.isAddNewTakeoffItemRowVisibleSubject.asObservable();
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
  isNewTakeoffInProgress: boolean = false;
  // Store all annotation groups in an array to accumulate them
  annotationGroups: AnnotationGroup<any>[] = [];
  selectedDrawing = null;
  quantitiesResolvedWithAnnotation: boolean = false;
  selectedDrawingId: string;

  constructor(
    private gridConfig: TakeoffItemGridConfig,
    private translocoService: TranslocoService,
    private quantityTakeoffManagerFacade: QuantityTakeoffManagerFacade,
    private stateService: StateService,
    private quantityTakeoffFacade: QuantityTakeoffFacade,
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
    private quantitiesUnitTypeMapping: QuantitiesUnitTypeMapping,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private annotationsApi: AnnotationsApi,
    private canvasManager: CanvasManager
  ) {
    this.initializeAnnotationPersistence();
    this.handleCancelRunSuccess();

    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();
      if (
        qty?.countedCount &&
        this.activeQuantity &&
        this.quantitiesUnitTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])
      ) {
        if (this.quantitiesUnitTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
          // Directly update UI without going through state
          this.updateCellValueInGrid(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedCount,
          });
        }
      }
    });

    effect(() => {
      const qty = this.sharedGraphicalTakeoffApi.takeoffInProgressQty();
      if (
        qty?.countedLength &&
        this.activeQuantity
      ) {
        if (this.activeQuantity.annotationType === 'length') {
          // Directly update UI without going through state
          this.updateCellValueInGrid(this.activeQuantity.name, {
            quantityTakeoffId: this.activeQuantityTakeoffId,
            value: qty.countedLength,
          });
        }
      }
    });
  }

  ngOnInit(): void {
    this.quantityTakeoffManagerFacade.setGridEdited(false);
    this.initializeAnnotationWorkflowSubscriptions();
    this.initializeGridWithEstimateData();
  }

  private initializeAnnotationWorkflowSubscriptions() {
    this.onTakeoffStarted();
    this.resetOnTakeoffFinished();
    this.resetOnQuantityCleared();
    this.stateService.activeDrawingId$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((drawingId) => (this.selectedDrawingId = drawingId));
    this.stateService.activeDrawing$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((drawing) => (this.selectedDrawing = drawing));
  }

  private async initializeGridWithEstimateData(): Promise<void> {
    const selectedEstimate = await firstValueFrom(this.estimatesApi.selectedEstimate$);
    this.selectedEstimateId = selectedEstimate.id;
    await this.gridConfig.initializeConfigurations();
    await this.initializeDataSourceAfterModelProcessing();
    this.setUpGridOptions();
    this.defaultView = {
      ...this.defaultView,
      gridConfig: {
        ...this.defaultView.gridConfig,
        columns: this.getDefaultViewColumns(),
      },
    };
    this.mepGridViewsApiService.setDefaultView(this.defaultView);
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
       
    this.quantityTakeoffFacade.quantityTakeoffCommitted$
      .pipe(
        filter((item) => item != undefined),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(() => {
        this.takeoffItems.reload();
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
        filter(
          ([isTakeoffItemDeleted, quantityTakeoffIds]) =>
            isTakeoffItemDeleted === true && quantityTakeoffIds != undefined
        ),
        takeUntil(this.unsubscribe$)
      )
      .subscribe(([isTakeoffItemDeleted, quantityTakeoffIds]) => {
        this.hasQuantityTakeoffIds = quantityTakeoffIds.length > 0;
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

    this.mepGridViewsApiService.isApplicationSettingsGroupExists$
      .pipe(
        filter((exists) => exists !== undefined),
        take(1)
      )
      .subscribe((exists) => {
        if (exists) {
          this.mepGridViewsApiService.getAllMepGridViews();
        } else {
          this.mepGridViewsApiService.setSelectedView(this.defaultView);
        }
      });

    this.stateService.selectedView$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((selectedView) => !!selectedView)
      )
      .subscribe((selectedView) => {
        this.sessionStorage.set(USER_SELECTED_VIEW, selectedView.name);
        this.selectedView = selectedView;
        this.updateGridState();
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

    this.quantityTakeoffManagerFacade.getPropertyCellDataToReset$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((cellData) => !!cellData) // Only proceed if cellData is truthy
      )
      .subscribe((cellData) => {
        this.beginCustomLoading();
      });

    this.quantityTakeoffManagerFacade.isPropertyChangesetRemoved$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((isPropertyChangesetRemoved) => isPropertyChangesetRemoved !== undefined)
      )
      .subscribe(() => {
        setTimeout(() => {
          this.endCustomLoading();
          this.takeoffItems.reload().then(() => {
            this.mepGrid.dxGrid?.instance.refresh(); // Ensures UI is updated
          });
        }, 100);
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
          this.updatePreviousActiveColumnsList(this.activeColumnsList);
          this.updatePreviousInactiveColumnsList(this.inactiveColumnsList);
        }
      });

    this.quantityTakeoffManagerFacade.addTakeoffEntryResponse$
      .pipe(
        takeUntil(this.unsubscribe$),
        filter((response) => response !== undefined)
      )
      .subscribe((response) => {
        if (response.isSuccess) {
          this.mepGrid.dxGrid.instance.cancelEditData();
          this.isAddNewTakeoffItemRowVisibleSubject.next(false);
          this.takeoffItems.reload().then(() => {
            this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
            this.toastService.success(
              this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffEntrySuccessMessage')
            );
          });
        } else {
          this.handleAddTakeoffEntryFailure();
        }
        this.endCustomLoading();
      });

    // Removed subscription to updateTakeoffQuantity$ as we now update the UI directly
    // instead of going through the state management

    // Listen for grid actions from the manager facade
    this.quantityTakeoffItemQuantitiesFacade.clearIconClicked$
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
        this.activeQuantity = activeQuantity;
        this.activeQuantityTakeoffId = Guid.create().toString();

        this.setTakeoffTool();

        // this.updateTakeoffLengthOnAnnotationDrawn();
        // this.updateTakeoffCountOnAnnotationDrawn();
      });
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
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
          this.loaderEnabled = false;
        } else {
          // rowselector column needs to be fixed in order to show up as a first column
          this.mepGrid.dxGrid?.instance.columnOption(this.gridConfig.rowSelector, 'fixed', true);
          //on grid setup, all collumns are not available so do this after populating columns
          this.mepGrid.dxGrid?._setOption('filterRow.visible', true);
          this.hasQuantityTakeoffIds = false;
          this.quantityTakeoffManagerFacade.resetIsTakeoffManagerLoaded();
          this.isGridLoaded = true;
          this.isTakeoffItemsAvailable.next(this.takeoffItems.items().length > 0);
        }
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

    return { activeColumns, inactiveColumns };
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
    this.visibleActiveColumnIds = activeColumns.map((col) => col.id);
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
            propertyInfo.isHidden = true;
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
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.remoteOperations = false;
    this.gridOptions.dataSource = this.takeoffItems;
    this.gridOptions.editing.trimValues = true;
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.stateStoring.customLoad = this.stateService.loadSelectedViewGridConfig;
    this.gridOptions.stateStoring.customSave = (e) => this.currentGridState(e);

    this.gridOptions.extensionMethods = createExtensionMethods(<QuantityTakeoffGridExtensionMethods>{
      loadCellLookupData: this.gridConfig.loadItemTypeCellLookupData,
      customCellDisplayValue: this.gridConfig.getCustomCellDisplayValue,
      shouldDisplayAnnotationLinkIcon: this.gridConfig.shouldDisplayAnnotationLinkIcon,
    });
    this.gridOptions.onSelectionChanged = (e) => this.onSelectionChanged(e);
    this.gridOptions.onContentReady = this.onContentReady;
    this.gridOptions.onOptionChanged = this.onOptionChanged;
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onInitNewRow = (e) => {
      e.data.itemType = 'other';
      e.data.origin = OriginType.manual;
    };
    this.gridOptions.onFocusedCellChanging = (e) => {
      if (this.isAddNewTakeoffItemRowVisibleSubject.getValue()) {
        this.validateAddRow(e);
      }
    };

    this.setUpToolbarOptions();
  }

  private onSelectionChanged(e) {
    if (this.isRowSelected || this.isValidSelectionChangeEvent(e)) {
      this.isOnlyRemainingElement = false;
      this.quantityTakeoffManagerFacade.rowSelected(e.selectedRowsData[0]);
      this.selectedRows.next(e.selectedRowsData || []);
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
    if (this.ExpandedRowKeys.length > 0) {
      this.updatedCurrentGridStateInfo();
    }
    if (this.isColumnFilterActive) {
      this.addNoDataText(event);
    }
  };

  private onOptionChanged = (event) => {
    if (this.isGridLoaded) this.validateIsGridEditEvent(event);
    if (event.fullName.match(/columns\[\d+].filterValue/)) {
      this.isColumnFilterActive = event.value !== null;
    }
    //this logic is to handle the case when the user drags and drops the column to change the order of the columns
    //Must reimplment based on new requirements
    //else if (event.fullName.includes(ValidEditOperations.orderChange)) {
    //this.getDefaultActiveColumnsList();
    //}
  };

  private onCellPrepared(e: any) {
    if (!!e.row && e.row.isExpanded && !this.ExpandedRowKeys.includes(e.row.key)) {
      this.ExpandedRowKeys.push(e.row.key);
      this.beginCustomLoading();
      this.loaderEnabled = true;
      setTimeout(() => {
        this.updatedCurrentGridStateInfo();
      }, 2000);
    }
  }

  onElementGridUpdating(e: string) {
    this.beginCustomLoading();
  }

  onElementUpdated(e: string) {
    this.endCustomLoading();
    (this.mepGrid.dxGrid.dataSource as DataSource).reload();
  }

  private currentGridState(gridState: any) {
    if (this.validGridStateUpdate()) {
      this.currentGridStateInfo = gridState;
      this.currentGridStateInfo.columns.forEach((col) => {
        const visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField).visibleWidth;
        if (visibleWidth !== undefined) {
          col.visibleWidth = visibleWidth;
        }
      });
      this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    }
  }

  private updatedCurrentGridStateInfo() {
    if (this.validGridStateUpdate()) {
      //update the visible width of the columns in the current grid state Info
      let girdState = { ...this.currentGridStateInfo } as any;
      let modifiedColumns = girdState.columns?.map((col) => {
        let colCopy = { ...col };
        const visibleWidth = this.mepGrid.dxGrid.instance.columnOption(col.dataField, 'visibleWidth');
        if (visibleWidth !== undefined) {
          colCopy.visibleWidth = visibleWidth;
        }
        return colCopy;
      });
      girdState.columns = modifiedColumns;
      this.currentGridStateInfo = girdState;
    }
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
        hideItem$: this.isAddNewTakeoffItemRowVisible$,
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'addTakeoffElementButton',
        imageSrc: 'assets/images/add_Takeoff_element_button.svg',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText: this.translocoService.translate(
          featureScopeName + '.addTakeoff.addTakeoffElement.addTakeoffElementToolTipText'
        ),
        itemClicked: (_) => this.onAddTakeoffItemOrElementClick(true),
        hideItem$: this.isAddNewTakeoffItemRowVisible$,
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'deleteItemButton',
        disableItem$: this.selectedRows.asObservable().pipe(map((rows) => rows.length <= 0)),
        tooltipText: this.translocoService.translate(featureScopeName + '.deleteTakeoff.deleteItem'),
        itemClicked: () => {
          this.deleteTakeoffItem();
        },
        hideItem$: this.isAddNewTakeoffItemRowVisible$,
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
        hideItem$: this.isAddNewTakeoffItemRowVisible$,
      },
      {
        ...defaultCreateToolbarItem,
        id: 'addTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.addTakeoffButtonText'),
        itemClicked: (_) => this.onAddTakeoffItemOrElementClick(),
        hideItem$: this.isAddNewTakeoffItemRowVisible$,
      },
      {
        ...defaultSecondaryButtonToolbarItem,
        id: 'cancelAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.cancel'),
        itemClicked: (_) => this.onAddTakeoffItemCancel(),
        hideItem$: this.isAddNewTakeoffItemRowVisible$.pipe(map((visible) => !visible)),
      },
      {
        ...defaultCreateToolbarItem,
        id: 'commitAddTakeoffButton',
        text: this.translocoService.translate(featureScopeName + '.addTakeoff.commit'),
        disableItem$: combineLatest([this.isAddNewTakeoffItemRowVisible$, this.isAddRowInvalid$]).pipe(
          map(([isVisible, isInvalid]) => isVisible && isInvalid)
        ),
        itemClicked: (_) => this.onAddTakeoffItemCommit(),
        hideItem$: this.isAddNewTakeoffItemRowVisible$.pipe(map((visible) => !visible)),
      },
    ];
  }

  async publishTakeoffData() {
    this.beginCustomLoading();

    const publishTakeoffDataRequest: TakeoffDataPublishRequest = this.buildPublishTakeoffDataRequest();

    this.quantityTakeoffManagerFacade.publishTakeoffData(publishTakeoffDataRequest);

    const response = await firstValueFrom(this.quantityTakeoffManagerFacade.publishTakeoffDataResponse$);

    this.endCustomLoading();

    this.handlePublishResponse(response);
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

  onAddTakeoffItemOrElementClick(isTakeoffElementButtonClick?: boolean) {
    //on Add Item Click, deselect the annotation selected
    this.selectedTakeoffId.emit(clearSelectedAnnotation);
    if (isTakeoffElementButtonClick) {
      //this.addTakeoff.emit({ isTakeoffElementButtonClick: true });
    } else {
      this.addNewRowToGrid();
      this.isAddNewTakeoffItemRowVisibleSubject.next(true);
    }
  }

  private addNewRowToGrid(): void {
    if (!this.hasValidGridInstance()) return;

    const gridInstance = this.mepGrid.dxGrid.instance;
    const scrollable = gridInstance.getScrollable();

    // Scroll to top of grid
    if (scrollable) {
      scrollable.scrollTo({ top: 0, left: 0 });
    }

    // Repaint grid to ensure proper rendering
    gridInstance.repaint();

    // Use Angular's zone.run to handle the timeout properly
    setTimeout(() => {
      gridInstance.addRow();
      gridInstance.refresh();
      this.isAddRowInvalidSubject.next(true);
    }, 100);
  }

  onAddTakeoffItemCancel() {
    // Cancel the editing state in the grid
    this.mepGrid?.dxGrid?.instance?.cancelEditData();
    this.isAddNewTakeoffItemRowVisibleSubject.next(false);

    // Hide all annotations by gathering all takeoff IDs from annotation groups
    if (this.annotationGroups.length > 0) {
      const takeoffIds = this.annotationGroups.map((group) => group.estimateLineItemId).filter(Boolean);

      if (takeoffIds.length > 0) {
        this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas(takeoffIds);
      }

      // Reload annotations for drawing to remove the unsaved annotations
      this.stateService.loadAnnotationsForDrawing(this.selectedDrawingId);
      // Clear the annotation groups array since we're canceling
      this.annotationGroups = [];
    }
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);
  }

  onAddTakeoffItemCommit() {
    // Save the editing state in the grid
    if (this.hasValidGridInstance()) {
      this.beginCustomLoading();
      // Get the grid instance
      const insertedRow = this.extractInsertedRowData();
      if (!insertedRow) {
        this.handleAddTakeoffEntryFailure();
        this.endCustomLoading();
        return;
      }
      this.saveAnnotationGroups();
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);

      const manualTakeoffData = this.buildTakeoffItemWithElements(insertedRow);
      this.quantityTakeoffManagerFacade.addTakeoffEntry(manualTakeoffData);
    }
  }

  saveAnnotationGroups(): void {
    if (this.annotationGroups.length > 0) {
      const saveObjects: AnnotationGroupSaveObject[] = this.annotationGroups.map((group) => ({
        annotationGroup: { ...group, user: undefined },
        crudOperation: CrudOperation.save,
        actionType: null,
      }));

      // this.addTakeoffInProgress = true;
      this.stateService.saveAnnotationGroups(saveObjects);
    }
  }

  private extractInsertedRowData(): Partial<ConnectFileItem> | null {
    // Find the inserted row (DevExtreme keeps inserted rows in editData)
    const editingChanges = this.mepGrid.dxGrid.instance.option('editing')?.changes;
    const insertedRow = editingChanges?.find((e) => e.type === 'insert');
    return insertedRow?.data ? insertedRow.data : null;
  }

  handleAddTakeoffEntryFailure() {
    this.mepGrid?.dxGrid?.instance?.cancelEditData();
    this.toastService.error(
      this.translocoService.translate('quantityTakeoffFeature.addTakeoff.addTakeoffEntryFailureMessage')
    );
  }

  private validateAddRow(event: FocusedCellChangingEvent<any, any>) {
    if (!event) return;
    const focusedOutColumn = event.columns[event.prevColumnIndex] as any;
    const isItemDescriptionCell = focusedOutColumn?.dataField === 'itemDescription';
    if (isItemDescriptionCell) {
      setTimeout(() => {
        const data = this.extractInsertedRowData();
        const hasError = !data || !data.itemDescription || data.itemDescription.trim() === '';
        this.isAddRowInvalidSubject.next(hasError);
      }, 100);
    }
  }

  private buildTakeoffItemWithElements(rowData: any): ConnectFileItem[] {
    // Create the item with only necessary properties
    const takeoffItem: ConnectFileItem = {
      // Preserve specific properties from rowData
      ...rowData,
      // Override with new values
      id: Guid.create().toString(),
      estimateId: this.selectedEstimateId,
      referenceId: this.selectedDrawing.connectFileId,
      jobModelId: this.selectedDrawing.id,
    };

    // Create the element with relation to the parent
    const takeoffElement: ConnectFileItem = {
      // Preserve specific properties from rowData, except itemDescription
      ...rowData,
      // Override with new values
      id: Guid.create().toString(),
      parentId: takeoffItem.id,
      estimateId: this.selectedEstimateId,
      itemDescription: rowData.itemDescription ? `${rowData.itemDescription} (1)` : '',
    };

    return [takeoffItem, takeoffElement];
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
    const gridState = this.selectedView.gridConfig;
    this.currentGridStateInfo = gridState;
    this.quantityTakeoffManagerFacade.setCurrentGridState(gridState);
    this.mepGrid?.dxGrid?.instance.state(gridState);
    this.loadActiveColumnsDetails();
    this.viewInactiveColumnInfo.emit({
      inactiveColumnInfo: this.selectedView.inactiveColumnsInfo,
    });
  }

  saveCurrentGridState() {
    this.mepGridViewsApiService.updateMepGridView(this.selectedView.id, 'Value', {
      gridConfig: this.currentGridStateInfo,
      inactiveColumnsInfo: this.inactiveColumnsList?.map((col) => col.id),
    });
    this.quantityTakeoffManagerFacade.setGridEdited(false);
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

  onColumnConfigurationApplied(updatedActiveColumns: PropertyInfo[]) {
    // Update the active columns list with the new active columns
    this.activeColumnsList = updatedActiveColumns.slice();

    // Update the visible active column IDs based on the updated active columns
    this.visibleActiveColumnIds = this.activeColumnsList.filter((col) => !col.isHidden).map((col) => col.id);

    // Get the list of active 3D properties from the updated active columns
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

    if (this.isManagePropertyChangesValid()) {
      this.updatePreviousActiveColumnsList(this.activeColumnsList);
      this.updatePreviousInactiveColumnsList(this.inactiveColumnsList);
      this.areManagePropertyChangesPending = true;
      this.activeColumnsListChange$.next(this.activeColumnsList);
    }
  }

  private getCurrentApplicableVisibleGridColumnNames(): string[] {
    return this.getCurrentApplicableVisibleGridColumns().map((col) => col.name);
  }

  private isManagePropertyChangesValid(): boolean {
    const currentVisibleColumns = this.getCurrentApplicableVisibleGridColumnNames();

    return !(
      currentVisibleColumns.length === this.visibleActiveColumnIds.length &&
      currentVisibleColumns.every((column, index) => column === this.visibleActiveColumnIds[index])
    );
  }

  onManagePropertiesDialogClosed() {
    // Restore previous active columns list
    this.activeColumnsList = JSON.parse(JSON.stringify(this.previousActiveColumnsList));

    // Restore previous inactive columns list
    this.inactiveColumnsList = JSON.parse(JSON.stringify(this.previousInactiveColumnsList));
  }

  private updatePreviousActiveColumnsList(activeColumnsList: PropertyInfo[]) {
    this.previousActiveColumnsList = JSON.parse(JSON.stringify(activeColumnsList));
  }

  private updatePreviousInactiveColumnsList(inactiveColumnsList: PropertyInfo[]) {
    this.previousInactiveColumnsList = JSON.parse(JSON.stringify(inactiveColumnsList));
  }

  private handleManagePropertiesChanges() {
    const currentVisibleGridColumns = this.getCurrentApplicableVisibleGridColumnNames();
    this.handlePropertiesColumnConfigurations(currentVisibleGridColumns, this.visibleActiveColumnIds);
    this.handleColumnVisibilityAndOrder(this.visibleActiveColumnIds);
    this.mepGrid.dxGrid.instance.repaint();
    this.quantityTakeoffManagerFacade.setGridEdited(true);
    this.areManagePropertyChangesPending = false;
  }

  getDefaultViewColumns(): MEPColumnOptions[] {
    const currentVisibleColumns = [...this.gridConfig.quantityTakeoffItemDetailColumns];

    let visibilityStartIndex = 1;
    return this.gridOptions.columns.map((column) => {
      const newColumn: MEPColumnOptions = {
        dataField: column.dataField,
        name: column.name,
        dataType: column.dataType,
        width: column.width,
        fixed: column.fixed,
        visible: currentVisibleColumns.includes(column.name),
      };
      if (newColumn.visible) {
        newColumn.visibleIndex = visibilityStartIndex;
        visibilityStartIndex++;
      }
      return newColumn;
    });
  }

  private handlePropertiesColumnConfigurations(
    currentVisibleColumnsInTheGrid: string[],
    visibleActiveColumnsList: string[]
  ) {
    const propertiesToRemove = currentVisibleColumnsInTheGrid.filter(
      (columnName) => !visibleActiveColumnsList.includes(columnName) && is3DProperty(columnName)
    );
    if (propertiesToRemove.length > 0) {
      this.removeColumnConfiguration(propertiesToRemove);
    }

    const propertiesToAdd = visibleActiveColumnsList.filter(
      (columnName) => !currentVisibleColumnsInTheGrid.includes(columnName) && is3DProperty(columnName)
    );
    if (propertiesToAdd.length > 0) {
      this.addColumnConfiguration(propertiesToAdd);
    }
  }

  private handleColumnVisibilityAndOrder(visibleActiveColumnList: string[]) {
    // set the column visibility as per the visible list
    const allActiveColumns = [...this.activeColumnsList.map((col) => col.id)];

    // Once HON-32052 is completed, we can fetch the active columns from the grid config's getAllApplicableColumns method
    // instead of using the activeColumnsList property.
    allActiveColumns?.forEach((columnName) => {
      this.mepGrid.dxGrid.instance.columnOption(
        columnName,
        'visible',
        visibleActiveColumnList.findIndex((col) => col === columnName) > -1
      );
    });

    // set the visible index of the column as per the visible list
    let visibleGridColumns = this.mepGrid.dxGrid?.instance
      .getVisibleColumns()
      .filter((column) => column.groupIndex === undefined)
      .map((col) => col.name);
    visibleGridColumns.forEach((columnName) => {
      this.mepGrid.dxGrid.instance.columnOption(
        columnName,
        'visibleIndex',
        visibleActiveColumnList.findIndex((col) => col === columnName) + 1
      );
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

  private removeColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      this.mepGrid.dxGrid?.instance.deleteColumn(columnName);
    });
  }

  private addColumnConfiguration(columnNames: string[]) {
    columnNames.forEach((columnName) => {
      // No need to calculate unitSuffix here; handled in gridConfig
      const column = this.gridConfig.getPropertiesColumnConfiguration(columnName);
      if (this.mepGrid.dxGrid?.instance?.addColumn) {
        this.mepGrid.dxGrid.instance.addColumn(column);
      }
    });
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

  private loadActiveColumnsDetails() {
    if (!this.selectedView.isDefaultView) {
      let activeColumnsInView = this.selectedView.gridConfig?.columns
        .filter((col) => col.visible)
        .map((column) => {
          return { text: is3DProperty(column.name) ? column.name : column.caption, id: column.name };
        });
      this.activeColumnsListChange$.next(activeColumnsInView);
    }
  }

  private createPropertyInfo(name: string, id: string, type?: PropertyType): PropertyInfo {
    return { name, id, type };
  }

  getCurrentApplicableVisibleGridColumns() {
    //filter row selector
    return this.mepGrid.dxGrid?.instance
      .getVisibleColumns()
      .filter((column) => column.name !== this.gridConfig.rowSelector && column.type !== this.gridConfig.detailExpand);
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

  convertModelPSetDefinitionsToPropertyInfos(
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

  createPropertyInfoFromDefinition(definition: PsetDefinition, model?: Model3D): PropertyInfo {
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

  getViewToggleButtonImage(): string {
    return this.show3DView ? 'assets/images/SegmentedSwitch_3D.svg' : 'assets/images/SegmentedSwitch_2D.svg';
  }

  viewToggleButtonClicked() {
    this.show3DView = !this.show3DView;
    this.quantityTakeoffManagerFacade.set3DView(this.show3DView);
    this.setUpdtatedImageinToolbar();
  }

  setViewToggleButtonImage() {
    this.quantityTakeoffManagerFacade.isDrawingSelected$.pipe(take(1)).subscribe((isDrawingSelected) => {
      this.quantityTakeoffManagerFacade.set3DView(!isDrawingSelected);
      this.show3DView = !isDrawingSelected;
      this.setUpdtatedImageinToolbar();
    });
  }

  setUpdtatedImageinToolbar() {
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
    if (groupToRemove.estimateLineItemId) {
      this.canvasManager.hideAnnotationsByTakeoffIdsOnCanvas([groupToRemove.estimateLineItemId]);
    }

    // If needed, update any UI elements or refresh affected components
    this.updateUIAfterAnnotationRemoval(groupToRemove);

    // Return true if something was removed
    return this.annotationGroups.length < initialLength;
  }

  private handleCancelRunSuccess() {
    this.sharedGraphicalTakeoffApi.cancelRunSuccess$.pipe(takeUntil(this.unsubscribe$)).subscribe((data) => {
      const runCancelledFromCanvas = data.isExternal === false || (data.isExternal === undefined && !!data.groupId);

      if (runCancelledFromCanvas && this.isNewTakeoffInProgress) {
        // Reset the current cell's value when cancel is clicked
        if (this.hasValidGridInstance() && this.activeQuantity) {
          const gridInstance = this.mepGrid.dxGrid.instance;
          const editingChanges = gridInstance.option('editing')?.changes;
          const insertedRow = editingChanges?.find((e) => e.type === 'insert');

          if (insertedRow?.data && this.activeQuantity?.name) {
            // Reset the active cell's value
            insertedRow.data[this.activeQuantity.name] = {
              value: null,
              hasAnnotation: false,
              quantityTakeoffId: null,
            };

            // Refresh grid to show updates
            gridInstance.refresh();
            this.changeDetectorRef.detectChanges();
          }
        }

        // Reset the current state
        this.canvasManager.cancelRun(true);
      }
    });
  }
  /**
   * Updates any UI elements that need to be refreshed after an annotation is removed
   * @param removedGroup The annotation group that was removed
   */
  private updateUIAfterAnnotationRemoval(removedGroup: AnnotationGroup<any>): void {
    if (this.hasValidGridInstance()) {
      const gridInstance = this.mepGrid.dxGrid.instance;

      // First check if there are any editing changes (newly added rows)
      const editingChanges = gridInstance.option('editing')?.changes;
      const insertedRow = editingChanges?.find((e) => e.type === 'insert');

      // Determine field to update based on active quantity
      const targetField = this.findFieldByQuantityTakeoffId(insertedRow.data, removedGroup.estimateLineItemId);

      if (targetField) {
        // Reset the identified cell
        insertedRow.data[targetField] = {
          value: null,
          hasAnnotation: false,
          quantityTakeoffId: null,
          annotationId: null,
        };

        // Refresh grid to show updates
        gridInstance.refresh();
        this.changeDetectorRef.detectChanges();
      }
    }
    this.canvasManager.cancelRun(true);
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

  resetGridRowSelectionData() {
    this.selectedRow = null;
    this.selectedRows.next([]);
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
        canDraw: true,
        presentation: 'primary',
      });
    }
  }

  updateTakeoffWithAreaAnnotation(annotationGroup: AnnotationGroup<AnnotationWith<'area'>>) {
    if (this.activeQuantity.annotationType === 'area') {
      // Directly update UI without going through state
      this.updateCellValueInGrid(this.activeQuantity.name, {
        quantityTakeoffId: this.activeQuantityTakeoffId,
        value: annotationGroup.annotations[0].area,
        annotationId: annotationGroup.id,
      });
    }
  }

  // updateTakeoffLengthOnAnnotationDrawn() {
  //   this.stateService.currentAnnotationLinkedQty$
  //     .pipe(
  //       filter((qty) =>
  //         Boolean(qty?.countedLength && this.activeQuantity && this.activeQuantity.annotationType === 'length')
  //       ),
  //       takeUntil(this.unsubscribe$)
  //     )
  //     .subscribe((qty) => {
  //       // Skip state update if it's only needed for this component
  //       // Directly update UI
  //       this.updateCellValueInGrid(this.activeQuantity.name, {
  //         quantityTakeoffId: this.activeQuantityTakeoffId,
  //         value: qty.countedLength,
  //       });
  //     });
  // }

  // updateTakeoffCountOnAnnotationDrawn() {
  //   this.stateService.currentAnnotationLinkedQty$
  //     .pipe(
  //       filter((qty) =>
  //         Boolean(qty?.countedCount && this.activeQuantity && this.activeQuantity.annotationType === 'count')
  //       ),
  //       takeUntil(this.unsubscribe$)
  //     )
  //     .subscribe((qty) => {
  //       if (this.quantitiesUnitTypeMapping.countTypeQuantities.includes(QuantityNames[this.activeQuantity.name])) {
  //         // Directly update UI without going through state
  //         this.updateCellValueInGrid(this.activeQuantity.name, {
  //           quantityTakeoffId: this.activeQuantityTakeoffId,
  //           value: qty.countedCount,
  //         });
  //       }
  //     });
  // }

  private onTakeoffStarted() {
    this.quantityTakeoffFacade.quantityTakeoffStarted$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((quantityTakeoff) => {
        this.isNewTakeoffInProgress = true;
        this.canvasManager.cancelRun(true);
      });
  }

  private resetOnQuantityCleared() {
    this.quantityTakeoffItemQuantitiesFacade.quantityValueCleared$
      .pipe(
        filter((quantity) => !!quantity),
        takeUntil(this.unsubscribe$)
      )
      .subscribe((quantity) => {
        if (this.activeQuantity.name === quantity.quantityName) {
          this.activeQuantityTakeoffId = Guid.create().toString();
          this.setTakeoffTool();
        }
      });
  }

  resetOnTakeoffFinished() {
    this.quantityTakeoffFacade.quantityTakeoffCommitted$.pipe(takeUntil(this.unsubscribe$)).subscribe(() => {
      this.isNewTakeoffInProgress = false;
      this.canvasManager.cancelRun(true);
    });
  }

  private updateCellValueInGrid(fieldName: string, valueInfo: PropertyDetail): void {
    if (!this.hasValidGridInstance() || !fieldName || !valueInfo) {
      return;
    }

    const gridInstance = this.mepGrid.dxGrid.instance;

    // First check if there are any editing changes (newly added rows)
    const editingChanges = gridInstance.option('editing')?.changes;
    const insertedRow = editingChanges?.find((e) => e.type === 'insert');

    if (insertedRow?.data) {
      // Update the cell in the editing data
      insertedRow.data[fieldName] = {
        value: valueInfo.value,
        hasAnnotation: true,
        quantityTakeoffId: valueInfo.quantityTakeoffId,
      };

      // Refresh grid to show updates
      gridInstance.refresh();
      this.changeDetectorRef.detectChanges();
      return;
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
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((data) => {
        if (this.isNewTakeoffInProgress) {
          const groupToSave = data.groupsToSave[0];

          // Add the annotation group to our array to accumulate all groups
          this.annotationGroups.push(groupToSave);

          if (this.hasValidGridInstance()) {
            const gridInstance = this.mepGrid.dxGrid.instance;
            const editingChanges = gridInstance.option('editing')?.changes;
            const insertedRow = editingChanges?.find((e) => e.type === 'insert');

            if (insertedRow?.data && this.activeQuantity) {
              // Get the current cell data to preserve existing properties
              const currentCellData = insertedRow.data[this.activeQuantity.name] || {};
              insertedRow.data[this.activeQuantity.name] = {
                ...currentCellData,
                annotationId: groupToSave.id,
              };
            }
          }
          // Update area annotation quantity takeoff state directly in UI
          this.updateTakeoffWithAreaAnnotation(groupToSave as AnnotationGroup<AreaTakeoffAnnotation>);

          // No need to save annotation group to state since it's only needed in this component
          // Directly notify that the quantity is resolved
          this.quantitiesResolvedWithAnnotation = true;
          this.annotationsApi.resetCurrentAnnotationGroup();
        } else {
          this.annotationsApi.persistGroups(data);
        }
      });
  }
}

function is3DProperty(property?: string): boolean {
  return property?.includes(',') ?? false;
}
