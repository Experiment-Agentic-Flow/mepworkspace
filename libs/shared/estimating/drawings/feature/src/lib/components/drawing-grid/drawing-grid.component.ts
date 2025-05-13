import { AfterViewInit, Component, Inject, OnDestroy, OnInit, Signal, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { SnackbarNames } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AIDetectionStatus } from '@hcworkspace/shared/estimating/autocount/model';
import { NOT_SET_SCALE_ID } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsDataAccessConfigService } from '@hcworkspace/shared/estimating/drawings/api';
import {
  DrawingsFacade,
  DrawingsTakeoffOrchestratorSignalRFacade,
  VersionDrawingsFacade,
} from '@hcworkspace/shared/estimating/drawings/data-access';
import {
  ConvertedDrawingStatus,
  Drawing,
  DrawingVersioningFailure,
  DrawingVersioningResults,
  StatusType,
  VersionDrawingRequest,
  VersionDrawingRequestStatus,
} from '@hcworkspace/shared/estimating/drawings/model';
import { SHARED_ESTIMATING_DRAWINGS_CONFIG } from '@hcworkspace/shared/estimating/drawings/tokens';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { DialogFnsType } from '@hcworkspace/shared/legacy/util';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { ProjectsApi } from '@hcworkspace/shared/platform/projects/api';
import { NO_PROJECT } from '@hcworkspace/shared/platform/projects/model';
import { MepDialogService } from '@hcworkspace/shared/user-interface/mep-dialog';
import { MEPGridComponent, MEPGridOptions } from '@hcworkspace/shared/user-interface/mep-grid';
import {
  MEPToolbarItem,
  defaultCreateToolbarItem,
  defaultCustomButtonToolbarItem,
  defaultCustomHtmlToolbarItem,
  defaultDeleteToolbarItem,
} from '@hcworkspace/shared/user-interface/mep-toolbar';
import { TranslocoService } from '@ngneat/transloco';
import { RowUpdatedEvent, RowUpdatingEvent } from 'devextreme/ui/data_grid';
import { custom } from 'devextreme/ui/dialog';
import ScrollView from 'devextreme/ui/scroll_view';
import { Guid } from 'guid-typescript';
import { BehaviorSubject, Observable, Subject, combineLatest, of } from 'rxjs';
import { distinctUntilChanged, map, take, takeUntil, tap } from 'rxjs/operators';
import { FeatureFlags } from '../../../../../drawings-flags';
import { ScalesService } from '../../services/scales.service';
import { featureScopeName } from '../../transloco.scope';
import { DrawingGridColumnDefinition } from './configuration/drawing-grid-column-definition';
import { DrawingGridConfig } from './configuration/drawing-grid.config';

export const AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS = 4000;

@Component({
  selector: 'mep-drawing-grid',
  templateUrl: './drawing-grid.component.html',
  styleUrls: ['./drawing-grid.component.scss'],
  providers: [DrawingGridConfig, DrawingGridColumnDefinition],
  standalone: false,
})
export class DrawingGridComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild(MEPGridComponent, { static: true }) mepGrid: MEPGridComponent;
  @ViewChild('connectFoldersDropdown', { static: true }) connectFoldersDropdown: any;
  @ViewChild('drawingsConvertedProgress', { static: true }) drawingsConvertedProgress: any;
  @ViewChild('drawingConversionSummary', { static: true }) drawingConversionSummary: any;
  @ViewChild('totalDrawings', { static: true }) totalDrawings: any;

  AddDrawingMode = AddDrawingsMode;
  private unsubscribe$ = new Subject<void>();
  gridOptions: MEPGridOptions;
  drawings$: Observable<Drawing[]>;
  drawings: GridRowDrawing[] = [];
  disableDeleteDrawing$ = new BehaviorSubject(true);
  newDrawingName: string;
  oldDrawingName: string;
  newDrawingNumberText: string;
  oldDrawingNumberText: string;
  newDrawingVersionText: string;
  oldDrawingVersionText: string;
  scalesMenuData;
  selectAll = false;
  userId: string = undefined;
  selectedEstimateId: string;
  selectedEstimateName: string;
  expandedRows = [];
  selectedDrawingsForLinking: Drawing[] = [];
  linkingDialogVisible = true;
  isProgressDialogVisible = false;
  failures: DrawingVersioningFailure[] = [];
  drawingVersioningSuccessSnackbarConfig = null;
  cancellingInProgress = false;
  cancelStarted$ = new Subject<void>();
  totalDrawingsBeingConverted = 0;
  drawingsConvertedCount = 0;
  drawingVersioningResults: DrawingVersioningResults;
  drawingsCount = 0;
  showDrawingConversionSummary = false;
  showDrawingConversionSummarySuccess = false;
  showConvertedDrawingsProgress = false;
  drawingConversionResults: ConvertedDrawingStatus[] = [];
  drawingRecentlyFailedConversionResults: ConvertedDrawingStatus[] = [];
  transactionId: string = Guid.create().toString();

  addDrawingsMode: AddDrawingsMode;
  enableTrimbleConnectProjects$: Observable<boolean> = this.config.enableTrimbleConnectProjects$;
  readonly addDrawingsMode$: Observable<AddDrawingsMode> = combineLatest([
    this.enableTrimbleConnectProjects$,
    this.estimatesApi.selectedEstimate$,
    this.projectsApi.selectedProject$,
  ]).pipe(
    map(([enableTrimbleConnectProjects, selectedEstimate, selectedProject]) => {
      if (!enableTrimbleConnectProjects) {
        return AddDrawingsMode.UploadDrawings;
      }
      if (!selectedEstimate?.projectId || selectedEstimate.projectId === NO_PROJECT) {
        return AddDrawingsMode.AddDrawingsWithoutConnect;
      }
      if (!selectedProject) {
        // known issue, project request popup does not appear for admins, they can get access via other means anyway
        return AddDrawingsMode.RequestProjectAccess;
      }
      return AddDrawingsMode.AddDrawings;
    })
  );

  private readonly uploadButtonId = 'new-drawing-list-upload-button';
  uploadButtonElement: HTMLElement;

  noDigitalDrawingsSelected$ = new BehaviorSubject(true);

  private isExportInProgress$ = new BehaviorSubject(false);
  isBusy$ = combineLatest([this.drawingsFacade.busy$, this.isExportInProgress$]).pipe(
    map(([drawingsBusy, isExportInProgress]) => drawingsBusy || isExportInProgress)
  );

  isDialogVisible = false;
  currentOrDefaultSortOrder: { sortBy: string; sortOrder: 'asc' | 'desc' } = undefined;
  isAddDrawingsModalVisible = false;
  isVersionDrawingsModalVisible = false;
  isVersionDrawingsLinkModalVisible = false;
  isConversionPopoverVisible = false;

  private readonly connectDropdownToolbarItemId = 'connect-folders-dropdown';
  private readonly totalDrawingsItemId = 'total-drawings';
  estimateHasProjectId = false;
  progressText = '';
  failuresDialogVisible = false;

  isRunAIForSelectedDrawingsShowPopup = false;
  private reloadAIDetectionsTimeoutId = -1;

  enableAutomateTakeoff: Signal<boolean> = this.featureFlagsApi.getFlagStatus(
    FeatureFlags.TruEst_LC_2DCanvas_AutomateTakeoff
  );

  constructor(
    private autocountApi: AutocountApi,
    private drawingsFacade: DrawingsFacade,
    private estimatesApi: EstimatesApi,
    private newDrawingsListGridConfig: DrawingGridConfig,
    private scalesService: ScalesService,
    private toastService: ToastService,
    private translocoService: TranslocoService,
    private dialogService: MepDialogService,
    private router: Router,
    private versionDrawingsFacade: VersionDrawingsFacade,
    private authenticateApi: AuthenticateApi,
    private featureFlagsApi: FeatureFlagsApi,
    private readonly projectsApi: ProjectsApi,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private drawingsTakeoffOrchestratorSignalRFacade: DrawingsTakeoffOrchestratorSignalRFacade,
    private drawingsDataAccessConfigService: DrawingsDataAccessConfigService,
    @Inject(SHARED_ESTIMATING_DRAWINGS_CONFIG) private config,
  ) {
    this.estimatesApi.selectedEstimate$.pipe(takeUntil(this.unsubscribe$)).subscribe((estimate) => {
      this.estimateHasProjectId = estimate?.projectId && estimate?.projectId !== NO_PROJECT ? true : false;
    });
    this.addDrawingsMode$.pipe(takeUntil(this.unsubscribe$)).subscribe((mode) => {
      this.addDrawingsMode = mode;
    });
  }

  dialogFns: DialogFnsType = { alert, custom };

  ngOnInit(): void {
    this.configureGridOptions();

    this.authenticateApi.userId$
      .pipe(
        take(1),
        tap((userId) => (this.userId = userId)),
        map((userId) => `new-drawing-grid-user-state-${userId}`)
      )
      .subscribe((gridStorageKey) => (this.gridOptions.stateStoring.storageKey = gridStorageKey));

    this.drawingsFacade.activeSort$
      .pipe(takeUntil(this.unsubscribe$), distinctUntilChanged())
      .subscribe((activeSort) => {
        if (!activeSort || this.currentOrDefaultSortOrder === activeSort) {
          return;
        }
        this.currentOrDefaultSortOrder = activeSort;

        const { columns } = this.gridOptions;
        columns.forEach((c) => {
          delete c.sortOrder;
        });
        const newCol = columns.find((c) => c.dataField === activeSort.sortBy);
        newCol.sortOrder = activeSort.sortOrder as any;
        setTimeout(() => {
          if (this.currentOrDefaultSortOrder.sortBy !== 'name') {
            this.mepGrid.dxGrid?.instance?.columnOption(this.currentOrDefaultSortOrder.sortBy, 'sortIndex', 0);
            this.mepGrid.dxGrid?.instance?.columnOption(
              this.currentOrDefaultSortOrder.sortBy,
              'sortOrder',
              this.currentOrDefaultSortOrder.sortOrder
            );

            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortIndex', 1);
            this.mepGrid.dxGrid?.instance?.columnOption('name', 'sortOrder', this.currentOrDefaultSortOrder.sortOrder);
          }
        }, 0);

        this.gridOptions = {
          ...this.gridOptions,
          columns: [...columns, newCol],
        };
        this.configureGridOptions();
      });

    this.drawings$ = combineLatest([
      this.drawingsFacade.currentActiveAndInactiveDrawings$,
      this.drawingsFacade.convertingDrawings$,
    ]).pipe(
      map(([all, converting]) => [
        ...all.filter((d) => d.isDigitalDrawing || (!d.imagePath && !d.pngPath)),
        ...(converting as Drawing[]),
      ])
    );

    combineLatest([
      this.drawings$,
      this.scalesService.scales$,
      this.autocountApi.doneAIDetections$,
      this.autocountApi.pendingAIDetections$,
    ])
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe(([allDrawings, allScales, doneAIDetections, pendingAIDetections]) => {
        const drawings = allDrawings.map((drawing) => {
          drawing = { ...drawing };

          if (!drawing.imagePath && !drawing.pngPath) {
            drawing.createdDate = null;
          }

          if (!drawing.scaleId || drawing.scaleId === NOT_SET_SCALE_ID) {
            drawing.scaleId = this.translocoService.translate(`${featureScopeName}.newDrawingList.noScaleSelected`);
          }

          return drawing;
        });

        // Dont update the grid If drawing versioning is in progress
        if (!this.isProgressDialogVisible) {
          this.drawings = this.createGridRowDrawings(drawings, doneAIDetections, pendingAIDetections);
          this.mepGrid.dxGrid?.instance?.option('dataSource', this.drawings);
          this.drawingsCount = this.drawings.length;
        }
      });

    this.scalesService.scales$.pipe(takeUntil(this.unsubscribe$)).subscribe((scaleData) => {
      this.scalesMenuData = scaleData.map((scale) => {
        return {
          id: scale.id,
          text: scale.name,
          scale,
        };
      });
    });

    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateId = selectedEstimate.id;
      this.selectedEstimateName = selectedEstimate.name;
    });

    this.versionDrawingsFacade.requestsInProgress$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((requestsInProgress) => {
        if (requestsInProgress.filter((r) => r.status === null).length === 0) {
          this.isProgressDialogVisible = false;
          if (requestsInProgress.length > 0) {
            this.showDrawingVersioningResults(requestsInProgress);
          }
        } else {
          const requestsCompleted = requestsInProgress.filter(
            (r) =>
              r.status === VersionDrawingRequestStatus.CompletedSuccessfully ||
              r.status === VersionDrawingRequestStatus.Failed
          ).length;
          const totalRequests = requestsInProgress.length;
          //If cancelling is in progress, don't update the requestsCompleted progress text
          //Just the cancelling text with the requestsCompleted at the time the cancel was started
          if (!this.cancellingInProgress) {
            this.progressText = this.translocoService.translate(
              'drawingsFeature.batchDrawingVersioning.progressDialogText',
              {
                requestsCompleted: requestsCompleted,
                totalRequests: totalRequests,
              }
            );
          } else {
            this.progressText = this.translocoService.translate(
              'drawingsFeature.batchDrawingVersioning.cancelDialogText',
              {
                requestsCompleted: requestsCompleted,
                totalRequests: totalRequests,
              }
            );
          }
        }
      });

    this.drawingsFacade.drawingsConverted$.pipe(takeUntil(this.unsubscribe$)).subscribe((convertedDrawings) => {
      this.drawingConversionResults = convertedDrawings;
      this.drawingsConvertedCount = convertedDrawings.length;

      this.drawingRecentlyFailedConversionResults = convertedDrawings.filter((d) => !d.completedSuccessfully);

      if (this.totalDrawingsBeingConverted > 0 && this.drawingsConvertedCount === this.totalDrawingsBeingConverted) {
        const drawingsSuccesfullyConvertedCount = convertedDrawings.filter((d) => d.completedSuccessfully).length;
        if (drawingsSuccesfullyConvertedCount === this.totalDrawingsBeingConverted) {
          this.toastService.success(
            `${drawingsSuccesfullyConvertedCount} ${this.translocoService.translate('drawingsFeature.drawings.drawingsSuccessfullyConverted')}`
          );
        } else {
          this.toastService.error(
            `${this.drawingRecentlyFailedConversionResults.length} ${this.translocoService.translate('drawingsFeature.drawings.drawingsFailedConversion')}`
          );
        }

        this.showConvertedDrawingsProgress = false;
        this.showDrawingConversionSummary = true;
        this.showDrawingConversionSummarySuccess = true;
        this.drawingsFacade.resetTotalDrawingsToConvert();
      }
    });

    this.drawingsFacade.totalDrawingsToConvert$
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((totalDrawingsToConvert) => {
        this.totalDrawingsBeingConverted = totalDrawingsToConvert;
        if (totalDrawingsToConvert === 0) {
          if (
            this.drawingRecentlyFailedConversionResults.length > 0 ||
            (this.showDrawingConversionSummarySuccess && this.drawingConversionResults.length > 0)
          ) {
            this.showDrawingConversionSummary = true;
          }
        } else {
          this.showDrawingConversionSummary = false;
        }
        this.showConvertedDrawingsProgress = totalDrawingsToConvert > 0;
      });

    if (this.drawingsDataAccessConfigService.onOrchestratorScaleChangeRequest()) {
      this.drawingsTakeoffOrchestratorSignalRFacade.createTakeoffHubConnection(
        this.selectedEstimateId,
        this.userId,
        this.transactionId
      );
    }
  }

  get selectedDrawingIds(): string[] {
    return this.mepGrid.dxGrid.instance.getSelectedRowKeys();
  }

  get selectedDrawings(): Drawing[] {
    return this.drawings.filter((d) => this.selectedDrawingIds.includes(d.id));
  }

  createGridRowDrawings(
    drawings: Drawing[],
    doneAIDetections: AIDetectionStatus[],
    pendingAIDetections: AIDetectionStatus[]
  ): GridRowDrawing[] {
    const gridRowDrawings = drawings.map((drawing) => {
      const gridRowDrawing = { ...drawing } as GridRowDrawing;
      gridRowDrawing.previousVersions = {
        expanded: this.expandedRows.includes(gridRowDrawing.id),
        hasPreviousDrawings: drawings.some((d) => d.activeVersionId === gridRowDrawing.id),
      };
      gridRowDrawing.hasPendingAIDetection = pendingAIDetections.some((x) => x.drawingUrl === gridRowDrawing.pngPath);
      gridRowDrawing.hasDoneAIDetection =
        !gridRowDrawing.hasPendingAIDetection && doneAIDetections.some((x) => x.drawingUrl === gridRowDrawing.pngPath);

      return gridRowDrawing;
    });

    if (pendingAIDetections.length > 0 && gridRowDrawings.length > 0) {
      this.reloadAIDetectionsStatus(gridRowDrawings[0].estimateId);
    }

    return gridRowDrawings.filter((d) => !d.activeVersionId);
  }

  private reloadAIDetectionsStatus(estimateId: string) {
    window.clearTimeout(this.reloadAIDetectionsTimeoutId);

    this.reloadAIDetectionsTimeoutId = window.setTimeout(() => {
      this.autocountApi.loadDoneAIDetectionsForEstimate(estimateId);
    }, AUTOCOUNT_AI_DETECTION_POLL_INTERVAL_MS);
  }

  private configureGridOptions() {
    this.gridOptions = this.newDrawingsListGridConfig.getGridOptions();
    this.gridOptions.masterDetail = {
      enabled: false,
      template: 'previousVersionsTemplate',
    };
    this.gridOptions.editing.mode = 'cell';
    this.gridOptions.scrolling.mode = 'infinite';
    this.gridOptions.scrolling.showScrollbar = 'onHover';
    this.gridOptions.sorting.mode = 'multiple';
    this.gridOptions.keyExpr = 'id';
    this.gridOptions.selection.mode = 'multiple';
    this.gridOptions.selection.selectAll = this.selectAll;
    this.gridOptions.selection.selectAllMode = 'allPages';
    this.gridOptions.selection.showRowSelector = true;
    this.gridOptions.selection.showCheckBoxesMode = 'always';
    this.gridOptions.noDataInfoGraphic = {
      imageSrc: 'assets/estimation/images/no-overlays.svg',
      title: this.translocoService.translate(`${featureScopeName}.noDrawingList.title`),
      message: this.getNoDrawingsMessage(),
      showOnlyOnInitialLoad: false,
    };
    this.gridOptions.selection.selectionValueChanged = (e) => this.onHeaderCheckboxSelectionValueChanged(e);
    this.gridOptions.selection.contextMenuItems = [
      {
        text: this.translocoService.translate(`${featureScopeName}.newDrawingList.selectContextMenu.all`),
        menuType: 'all',
      },
      {
        text: this.translocoService.translate(`${featureScopeName}.newDrawingList.selectContextMenu.hasAnnotations`),
        menuType: 'hasAnnotations',
      },
    ];
    this.gridOptions.selection.menuItemClick = (e) => this.onMenuItemClick(e);
    this.gridOptions.onSelectionChanged = (e) => this.onRowSelectionChanged(e);
    this.gridOptions.hoverStateEnabled = true;
    this.gridOptions.searchPanel = {
      visible: true,
      width: 240,
      placeholder: this.translocoService.translate(`${featureScopeName}.newDrawingList.search`),
    };
    this.gridOptions.toolbarOptions.visible = true;
    this.gridOptions.toolbarOptions.items = [
      {
        ...defaultCustomButtonToolbarItem,
        id: 'setScaleOnDrawingsMenuButton',
        dataProductId: 'setScaleOnDrawingsGridToolbarButton',
        disableItem$: this.noDigitalDrawingsSelected$,
        tooltipText: this.translocoService.translate(`${featureScopeName}.newDrawingList.setScale`),
        templateCssClass: 'ticons-scale',
      },
      {
        ...defaultCustomButtonToolbarItem,
        id: 'downloadDrawingsMenuButton',
        dataProductId: 'downloadDrawingsGridToolbarButton',
        disableItem$: this.noDigitalDrawingsSelected$,
        tooltipText: this.translocoService.translate(`${featureScopeName}.newDrawingList.download`),
        templateCssClass: 'ticons ticons-file_download',
        iconOnly: true,
        itemClicked: () => this.download(),
      },
      {
        ...defaultDeleteToolbarItem,
        id: 'new-drawing-list-delete-button',
        disableItem$: this.disableDeleteDrawing$,
        tooltipText: this.translocoService.translate('deleteButton'),
        itemClicked: (_) => this.deleteDrawings(),
      },
      this.getDrawingUploadToolbarItem(),
    ];

    this.gridOptions.toolbarOptions.items.push({
      ...defaultCustomHtmlToolbarItem,
      location: 'before',
      id: this.connectDropdownToolbarItemId,
      htmlTemplateRef: this.connectFoldersDropdown,
    });

    this.gridOptions.toolbarOptions.items.push({
      ...defaultCustomHtmlToolbarItem,
      location: 'before',
      id: this.totalDrawingsItemId,
      htmlTemplateRef: this.totalDrawings,
    });

    this.gridOptions.toolbarOptions.items.unshift({
      ...defaultCustomButtonToolbarItem,
      id: 'versionDrawingsMenuButton',
      dataProductId: 'versionDrawingsGridToolbarButton',
      disableItem$: of(this.drawings?.length > 0),
      tooltipText: this.translocoService.translate(`${featureScopeName}.newDrawingList.versionDrawings`),
      imageSrc: 'assets/estimation/images/version-drawings.svg',
      itemClicked: () => {
        this.isVersionDrawingsModalVisible = true;
      },
    });

    this.gridOptions.toolbarOptions.items.unshift({
      ...defaultCustomHtmlToolbarItem,
      id: 'drawings-being-converted-status',
      htmlTemplateRef: this.drawingsConvertedProgress,
    });

    this.gridOptions.toolbarOptions.items.unshift({
      ...defaultCustomHtmlToolbarItem,
      id: 'drawing-conversion-summary',
      htmlTemplateRef: this.drawingConversionSummary,
    });

    if (this.enableAutomateTakeoff()) {
      this.gridOptions.toolbarOptions.items.splice(
        this.gridOptions.toolbarOptions.items.filter((x) => x.location !== 'before').length - 1,
        0,
        {
          ...defaultCustomButtonToolbarItem,
          id: 'runAIForDrawingsMenuButton',
          dataProductId: 'runAiForDrawingsGridToolbarButton',
          disableItem$: this.noDigitalDrawingsSelected$,
          imageSrc: 'assets/shared/images/stars.svg',
          tooltipText$: this.noDigitalDrawingsSelected$.pipe(
            takeUntil(this.unsubscribe$),
            map((noDigitalDrawingsSelected) =>
              noDigitalDrawingsSelected
                ? this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.selectFirstDrawing`)
                : ''
            )
          ),
          text: this.translocoService.translate(`${featureScopeName}.runAIOnDrawings.runAI`),
          itemClicked: () => {
            this.isRunAIForSelectedDrawingsShowPopup = !this.isRunAIForSelectedDrawingsShowPopup;
          },
        }
      );
    }

    this.gridOptions.onRowUpdating = this.onRowUpdating;
    this.gridOptions.onRowUpdated = this.onRowUpdated;
    this.gridOptions.onEditorPreparing = (event) => this.onEditorPreparing(event);
    this.gridOptions.onCellClick = (event) => this.onCellClick(event);
    this.gridOptions.onCellPrepared = (e) => this.onCellPrepared(e);
    this.gridOptions.onContentReady = ({ component }) => this.setSortingOrderInState(component);
    this.gridOptions.onOptionChanged = (event) => this.onOptionChanged(event);
  }

  onCellPrepared(e: any) {
    if (!!e.row && e.row.data.previousVersions.expanded === true) {
      const selectedRow = e.component.getRowElement(e.row.rowIndex)[0];
      selectedRow.classList.add('row-expanded');
    }
  }

  ngAfterViewInit(): void {
    // we can only reference the upload button after mep-grid has registered
    // its toolbar buttons in the AfterViewInit hook (see HON-22687)
    setTimeout(() => {
      this.uploadButtonElement = document.getElementById(this.uploadButtonId);
    });
  }
  setSortingOrderInState(component) {
    const state = component.state();
    const col = state.columns.find((c) => c.sortOrder);
    const { sortBy, sortOrder } = this.currentOrDefaultSortOrder;
    if (sortBy !== col.name || sortOrder !== col.sortOrder) {
      this.currentOrDefaultSortOrder = {
        sortBy: col.name,
        sortOrder: col.sortOrder,
      };
      if (col.sortIndex === 0) {
        this.drawingsFacade.sortDrawings(col.name, col.sortOrder);
      }
    }
  }

  onOptionChanged(e) {
    if (e?.name === 'editing') {
      if (e.value?.length === 1 && Object.values(StatusType).includes(e.value[0].data?.status as StatusType)) {
        this.drawingsFacade.editDrawingStatus(e.value[0].key, e.value[0].data.status, e.previousValue[0]?.data.status);
      }
    }
  }

  onRowUpdating = (event: RowUpdatingEvent<Drawing, string>) => {
    const updatePropertyName = Object.keys(event.newData)[0];
    if (updatePropertyName === 'name') {
      this.newDrawingName = event.newData[updatePropertyName];
      this.oldDrawingName = event.oldData[updatePropertyName];
    } else if (updatePropertyName === 'numberText') {
      this.newDrawingNumberText = event.newData[updatePropertyName];
      this.oldDrawingNumberText = event.oldData[updatePropertyName];
    } else if (updatePropertyName === 'versionText') {
      this.newDrawingVersionText = event.newData[updatePropertyName];
      this.oldDrawingVersionText = event.oldData[updatePropertyName];
    }
  };

  onRowUpdated = (event: RowUpdatedEvent<Drawing, string>) => {
    if (this.newDrawingName) {
      this.drawingsFacade.editDrawingName(event.data.id, this.newDrawingName, this.oldDrawingName);
      this.newDrawingName = undefined;
      this.oldDrawingName = undefined;
    } else if (this.newDrawingNumberText != this.oldDrawingNumberText) {
      this.drawingsFacade.editDrawingNumberText(event.data.id, this.newDrawingNumberText, this.oldDrawingNumberText);
      this.newDrawingNumberText = undefined;
      this.oldDrawingNumberText = undefined;
    } else if (this.newDrawingVersionText != this.oldDrawingVersionText) {
      this.drawingsFacade.editDrawingVersionText(event.data.id, this.newDrawingVersionText, this.oldDrawingVersionText);
      this.newDrawingVersionText = undefined;
      this.oldDrawingVersionText = undefined;
    }
  };

  private onEditorPreparing({ parentType, editorOptions, row, dataField, disabled }: any) {
    if (parentType === 'dataRow' && row.data?.isConverting) {
      editorOptions.disabled = true;
    }
    if (parentType === 'dataRow' && dataField === 'status') {
      editorOptions.searchEnabled = false;
      editorOptions.placeholder = this.translocoService.translate(
        `${featureScopeName}.newDrawingList.drawingStatus.none`
      );
    } else if (parentType === 'dataRow' && dataField === 'name') {
      editorOptions.maxLength = 250;
    }
  }

  onCellClick(e: any) {
    if (e.rowType === 'data' && e.row.data?.isConverting) return;
    if (e.rowType === 'data' && e.column.dataField === 'thumbnailPath') {
      this.drawingsFacade.selectDrawing(e.key);
      this.router.navigate(['/graphical-takeoff']);
    } else if (e.rowType === 'data' && e.column.dataField === 'previousVersions') {
      if (e.row.data.previousVersions.expanded) {
        e.row.data.previousVersions.expanded = false;
        this.expandedRows = this.expandedRows.filter((x) => x !== e.row.data.id);
        e.component.collapseRow(e.component.getKeyByRowIndex(e.row.rowIndex));
      } else if (e.row.data.previousVersions.hasPreviousDrawings) {
        e.row.data.previousVersions.expanded = true;
        e.component.expandRow(e.component.getKeyByRowIndex(e.row.rowIndex));
        const selectedRow = e.component.getRowElement(e.row.rowIndex)[0];
        this.expandedRows.push(e.row.data.id);
        selectedRow.classList.add('row-expanded');
      }
    }
  }

  //Emits when a context menu item next to the header checkbox is selected
  onMenuItemClick({ itemData: { menuType } }: any): void {
    if (this.mepGrid === undefined || this.mepGrid.dxGrid === undefined) {
      return;
    }

    const grid = this.mepGrid.dxGrid.instance;

    switch (menuType) {
      case 'all': {
        this.selectAll = true;
        grid.selectAll();
        break;
      }
      case 'hasAnnotations': {
        grid
          .getDataSource()
          .store()
          .load()
          .then((result) => {
            const keys = (result as Drawing[]).filter((x) => x.hasAnnotations).map((data) => data.id);
            grid.selectRows(keys, false);
          });
        break;
      }
    }
    //Doing this just to kick off the change detection.
    this.gridOptions = { ...this.gridOptions, selection: { ...this.gridOptions.selection, selectAll: this.selectAll } };
  }

  //Emits when the header checkbox's value is changed.
  onHeaderCheckboxSelectionValueChanged({ value: selectAllChecked }: any) {
    const grid = this.mepGrid?.dxGrid?.instance;

    if (selectAllChecked === true) {
      grid.selectAll();
    } else if (selectAllChecked === false) {
      grid.deselectAll();
    }
  }

  //Emits when a checkbox on a row is checked/unchecked
  onRowSelectionChanged({ selectedRowKeys, component, selectedRowsData }: any) {
    if (selectedRowsData.some((x) => x.isConverting)) {
      return;
    }

    if (selectedRowKeys.length === component.totalCount()) {
      this.selectAll = true; //sets the header checkbox in a checked mode
      this.noDigitalDrawingsSelected$.next(false);
      this.disableDeleteDrawing$.next(false);
    } else if (selectedRowKeys.length === 0) {
      this.selectAll = false; //sets the header checkbox in a unchecked mode
      this.noDigitalDrawingsSelected$.next(true);
      this.disableDeleteDrawing$.next(true);
    } else {
      this.selectAll = undefined; //sets the header checkbox in a 'mixed' mode.
      this.noDigitalDrawingsSelected$.next(false);
      this.disableDeleteDrawing$.next(false);
    }
    this.noDigitalDrawingsSelected$.next(this.selectAll === false);
    this.disableDeleteDrawing$.next(this.selectAll === false);

    if (selectedRowsData.every((x) => !x.isDigitalDrawing)) {
      this.noDigitalDrawingsSelected$.next(true);
    }
    // Angular change detection does not kick in when you simply change a property of a complex object bound to the grid's 'gridOptions' property.
    this.gridOptions = {
      ...this.gridOptions,
      selection: {
        ...this.gridOptions.selection,
        selectAll: this.selectAll,
      },
    };
  }

  deleteDrawings() {
    const drawingContainsAnnotations = this.drawings
      .filter((x) => this.selectedDrawingIds.includes(x.id))
      .some((x) => x.hasAnnotations);
    if (drawingContainsAnnotations) {
      const confirmDelete: Promise<boolean> = this.dialogFns
        .custom({
          messageHtml: this.translocoService.translate(
            `${featureScopeName}.newDrawingList.deleteDrawing.cannotDeleteDrawing`
          ),
          buttons: [
            {
              text: this.translocoService.translate(`${featureScopeName}.newDrawingList.deleteDrawing.ok`),
              elementAttr: { id: 'okButton', class: 'modal-blue-button' },
              onClick: () => true,
            },
          ],
          showTitle: false,
        })
        .show();
    } else {
      const deleteDialog = this.dialogService.deleteConfirmation();
      deleteDialog.afterClosed$.subscribe((deleteConfirmed) => {
        if (deleteConfirmed) {
          this.drawingsFacade.deleteDrawings(this.selectedDrawingIds);
          this.mepGrid.dxGrid?.instance?.deselectAll();
        }
      });
    }
  }

  setScaleOnSelectedDrawings({ itemData: { scale } }, selectedDrawingIds = []) {
    const selectedDrawings = this.drawings.filter(
      (x) => selectedDrawingIds.includes(x.id) && (x.imagePath || x.pngPath)
    );
    const filteredDrawingIds = selectedDrawings.map((f) => f.id);

    if (!filteredDrawingIds.length || !scale) {
      return;
    }

    const drawingContainsAnnotations = selectedDrawings.some((x) => x.hasAnnotations);

    if (drawingContainsAnnotations) {
      this.toggleDialog(true);
      return;
    }

    this.drawingsFacade.editMultipleDrawingsScale(filteredDrawingIds, scale);
  }

  public toggleDialog(visible: boolean) {
    this.isDialogVisible = visible;
  }

  onItemRendered(e) {
    //Ref: https://supportcenter.devexpress.com/ticket/details/t964992/contextmenu-unable-to-add-scrollbar-for-a-long-context-menu
    const el = e.itemElement.closest('.dx-submenu');

    // check if instance already exists
    if (!((ScrollView.getInstance(el) as ScrollView) === undefined)) {
      return;
    }
    // define height
    el.style.height = '250px';
    // create scroll view
    return new ScrollView(el, {});
  }

  ngOnDestroy() {
    this.unsubscribe$.next();
    if (this.drawingsDataAccessConfigService.onOrchestratorScaleChangeRequest()) {
      this.drawingsTakeoffOrchestratorSignalRFacade.disconnectTakeoffHub(
        this.selectedEstimateId,
        this.userId,
        this.transactionId
      );
    }
    this.drawingsFacade.resetTotalDrawingsToConvert();
  }

  uploadChunk = (file: File) => {
    return this.drawingsFacade.uploadDrawings(
      [{ blob: file, fileName: file.name, connectFileId: null }],
      this.selectedEstimateId
    );
  };

  onChunkUploaded(e) {
    this.resetDxFileUploaderIfAllLoaded(e.component);
  }

  private resetDxFileUploaderIfAllLoaded(dxFileUploaderComponent: {
    _files: { _isLoaded: boolean }[];
    reset: () => void;
  }) {
    if (dxFileUploaderComponent._files.every((file) => file._isLoaded)) {
      dxFileUploaderComponent.reset();
    }
  }

  download() {
    const selectedDigitalDrawings = this.drawings.filter(
      (drawing) => drawing.isDigitalDrawing && this.selectedDrawingIds.includes(drawing.id)
    );
    const selectedDigitalDrawingIds = selectedDigitalDrawings.map((drawing) => drawing.id);

    this.isExportInProgress$.next(true);
    this.sharedGraphicalTakeoffApi
      .exportDrawings(selectedDigitalDrawingIds, this.selectedEstimateName)
      .catch((err) => {
        console.error(err);
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      })
      .then(() => {
        this.isExportInProgress$.next(false);
      });
  }

  private getDrawingUploadToolbarItem(): MEPToolbarItem {
    return this.addDrawingsMode !== AddDrawingsMode.UploadDrawings
      ? {
          ...defaultCreateToolbarItem,
          id: 'add-drawings-button',
          text: this.translocoService.translate(`${featureScopeName}.newDrawingList.addDrawings`),
          itemClicked: () => this.toggleAddDrawingModal(),
        }
      : {
          ...defaultCreateToolbarItem,
          id: this.uploadButtonId,
          text: this.translocoService.translate(`${featureScopeName}.newDrawingList.uploadDrawing`),
        };
  }

  private getNoDrawingsMessage(): string {
    return this.addDrawingsMode !== AddDrawingsMode.UploadDrawings
      ? this.translocoService.translate(`${featureScopeName}.noDrawingList.messageAddDrawings`)
      : this.translocoService.translate(`${featureScopeName}.noDrawingList.messageUploadDrawings`);
  }

  onRetryFailedVersions() {
    const versionDrawingRequests: VersionDrawingRequest[] = this.drawingVersioningResults.failures.map((result) => {
      return {
        correlationId: Guid.create().toString(),
        originalDrawingId: result.originalDrawingId,
        originalDrawingName: result.originalDrawingName,
        revisedDrawingId: result.revisedDrawingId,
        transformMatrix: null,
        estimateId: result.estimateId,
        status: null,
      };
    });

    this.versionDrawingsFacade.orchestrateCopyAnnotations(versionDrawingRequests);
    this.failuresDialogVisible = false;

    this.drawingVersioningSuccessSnackbarConfig = null;
    this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText', {
      requestsCompleted: 0,
      totalRequests: versionDrawingRequests.length,
    });
    this.cancellingInProgress = false;
    this.isProgressDialogVisible = true;
  }

  showDrawingVersioningResults(results: VersionDrawingRequest[]) {
    this.drawingVersioningResults = {
      totalSuccesses: results.filter((r) => r.status === VersionDrawingRequestStatus.CompletedSuccessfully).length,
      totalFailures: results.filter(
        (r) => r.status === VersionDrawingRequestStatus.Failed || r.status === VersionDrawingRequestStatus.Cancelled
      ).length,
      failures: [],
    };
    results.forEach((result) => {
      if (result.status !== VersionDrawingRequestStatus.CompletedSuccessfully) {
        this.drawingVersioningResults.failures.push({
          correlationId: result.correlationId,
          originalDrawingId: result.originalDrawingId,
          originalDrawingName: result.originalDrawingName,
          revisedDrawingId: result.revisedDrawingId,
          estimateId: result.estimateId,
        });
      }
    });

    if (results.length > 0) {
      if (this.drawingVersioningResults.totalSuccesses === results.length) {
        this.drawingVersioningSuccessSnackbarConfig = {
          id: SnackbarNames.DrawingVersioningSuccess,
          content: this.translocoService.translate('drawingsFeature.batchDrawingVersioning.drawingVersioningSuccess', {
            totalDrawings: this.drawingVersioningResults.totalSuccesses,
          }),
          type: 'snack-success',
          icon: '',
          showCloseBtn: true,
        };
      } else {
        this.isProgressDialogVisible = false;
        this.failuresDialogVisible = true;
      }
      //reload the drawings
      this.drawingsFacade.refreshDrawings(this.selectedEstimateId);
      //will need to be moved to only clear down the requests on success when retry functionality is implemented
      this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCompleted();
    }
  }

  onCloseFailuresDialog() {
    this.failuresDialogVisible = false;
  }

  toggleAddDrawingModal() {
    this.isAddDrawingsModalVisible = !this.isAddDrawingsModalVisible;
  }

  closeVersionDrawingsModal() {
    this.isVersionDrawingsModalVisible = false;
  }

  closeVersionDrawingsLinkModal() {
    this.isVersionDrawingsLinkModalVisible = false;
  }

  continueToVersionDrawingsLinkModal(e: Drawing[]) {
    this.selectedDrawingsForLinking = e;
    this.isVersionDrawingsModalVisible = false;
    this.isVersionDrawingsLinkModalVisible = true;
  }

  onCopyAnnotationsToNewVersions(totalRequests) {
    this.isVersionDrawingsLinkModalVisible = false;

    this.drawingVersioningSuccessSnackbarConfig = null;
    this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.progressDialogText', {
      requestsCompleted: 0,
      totalRequests: totalRequests,
    });
    this.cancellingInProgress = false;
    this.isProgressDialogVisible = true;
  }

  drawingVersioningSuccessCloseClicked() {
    this.drawingVersioningSuccessSnackbarConfig = null;
  }

  onCancelDrawingVersioning() {
    this.versionDrawingsFacade.requestsInProgress$
      .pipe(takeUntil(this.cancelStarted$))
      .subscribe((requestsInProgress) => {
        const requestsCompleted = requestsInProgress.filter((r) => r.status !== null).length;
        const totalRequests = requestsInProgress.length;

        const correlationIds = [];
        requestsInProgress.forEach((request) => {
          if (request.status === null) {
            correlationIds.push(request.correlationId);
          }
        });

        this.progressText = this.translocoService.translate('drawingsFeature.batchDrawingVersioning.cancelDialogText', {
          requestsCompleted: requestsCompleted,
          totalRequests: totalRequests,
        });
        this.cancellingInProgress = true;

        //Only call the server if there are items to cancel
        if (correlationIds.length > 0) {
          this.versionDrawingsFacade.orchestrateCopyAnnotationsToNewDrawingsCancelled(
            correlationIds,
            this.selectedEstimateId
          );
        }

        //Close the subscription only after the requests are in state, this is to stop errors when clicking cancel straight after starting versioning and the requests werent yet in state
        if (requestsInProgress.length > 0) {
          this.cancelStarted$.next();
        }
      });
  }

  onTogglePopover(hideEvent?: boolean) {
    if (this.drawingRecentlyFailedConversionResults.length !== 0) {
      hideEvent
        ? (this.isConversionPopoverVisible = false)
        : (this.isConversionPopoverVisible = !this.isConversionPopoverVisible);
    }
  }

  dismissFailedConversionSummary() {
    this.drawingsFacade.dismissFailedConversionSummary();
    this.isConversionPopoverVisible = false;
  }
}

export enum AddDrawingsMode {
  UploadDrawings,
  AddDrawingsWithoutConnect,
  AddDrawings,
  RequestProjectAccess,
}

export interface GridRowDrawing extends Drawing {
  previousVersions: {
    hasPreviousDrawings: boolean;
    expanded: boolean;
  };
  hasPendingAIDetection: boolean;
  hasDoneAIDetection: boolean;
}
