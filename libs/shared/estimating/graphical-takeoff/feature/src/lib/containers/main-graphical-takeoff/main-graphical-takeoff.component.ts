import {
  Component,
  ContentChild,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AdderElevationPaneComponent,
  AnnotationFiltersService,
  CreateWorkspacePopupComponent,
  ScalesService,
} from '@hcworkspace/shared/estimating/annotations/feature';
import {
  Annotation,
  AnnotationGroup,
  AnnotationGroupType,
  CountTakeoffAnnotation,
  DetachedMessage,
  DrawingCompareConfig,
  MeasurementReportRequest,
  UngroupedAnnotation,
  defaultKnownLength,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationObjectInfo, AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameFacade } from '@hcworkspace/shared/estimating/auto-rename/data-access';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutoCountSearchPopupComponent,
  AutoCountSearchResultComponent,
  AutocountReviewOnDrawingBottomPanelComponent,
} from '@hcworkspace/shared/estimating/autocount/feature';
import {
  MatchSelection,
  PatternSearchArea,
  ResultsToDraw,
  SearchResult,
  SecondarySearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { NOT_SET_SCALE_ID, Scale, ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsFacade } from '@hcworkspace/shared/estimating/drawings/data-access';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimating/estimates/data-access';
import { MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import {
  ActiveCanvasService,
  CanvasManager,
  ObjectsSelectedCallbackData,
  SaveWorkspaceCallbackData,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CANVAS_CALLBACK_NAME,
  COMMAND,
  CanvasCallback,
  CanvasCommand,
  LinkType,
  MultiPageRunInfo,
  RenameMenuOptions,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { SnackbarConfig, FeatureSnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, Observable, Subject, combineLatest } from 'rxjs';
import { distinctUntilChanged, filter, map, pairwise, skip, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CanvasNavigationToolbarComponent } from '../../components/canvas-navigation-toolbar/canvas-navigation-toolbar.component';
import { CanvasComponent } from '../../components/canvas/canvas.component';
import { MainGraphicalTakeoffToolbarComponent } from '../../components/main-graphical-takeoff-toolbar/main-graphical-takeoff-toolbar.component';
import { RenameDrawingComponent } from '../../components/rename-drawing/rename-drawing.component';
import { CanvasCallbackHandler, DataHandlerOptions, QuantityEventData } from '../../services/canvas-callback.handler';
import { DrawingCanvasSnackbarService } from '../../services/drawing-canvas-snackbar-service';
import { ExportService } from '../../services/export.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { SavedOverlaysService } from '../../services/saved-overlays.service';
import { ToolsProvider } from '../../services/tools.provider';

@Component({
  selector: 'mep-main-graphical-takeoff',
  templateUrl: './main-graphical-takeoff.component.html',
  styleUrls: ['./main-graphical-takeoff.component.scss'],
})
export class MainGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(CreateWorkspacePopupComponent) createWorkspacePopupComponent: CreateWorkspacePopupComponent;
  @ViewChild(AutoCountSearchPopupComponent) autoCountSearchPopupComponent: AutoCountSearchPopupComponent;
  @ViewChild(AutoCountSearchResultComponent) autoCountSearchResultComponent: AutoCountSearchResultComponent;
  @ViewChild(AutocountReviewOnDrawingBottomPanelComponent)
  autoCountReviewOnDrawingPanelComponent: AutocountReviewOnDrawingBottomPanelComponent;
  @ViewChild(CanvasNavigationToolbarComponent) drawingViewToolbarComponent: CanvasNavigationToolbarComponent;
  @ViewChild('drawingTab') drawingTab: DrawingTabComponent;
  @ViewChild('adderElevationPane') adderElevationPane: AdderElevationPaneComponent;
  @ViewChild('mainToolbar') mainToolbar: MainGraphicalTakeoffToolbarComponent;
  @ViewChild(RenameDrawingComponent) renameDrawingComponent: RenameDrawingComponent;

  @Input() customAnnotationPropertiesPanel: TemplateRef<any>;
  @ContentChild('actionBarTemplate') public actionBarTemplate: TemplateRef<any>;

  readonly unsubscribe = new Subject<void>();
  allDrawings: Drawing[];
  activeDrawing$ = this.stateService.selectedDrawing$;
  drawingToDelete = null;
  scales$: Observable<Scale[]>;
  layers: LayerNode[];
  styleLevel: StyleLevel = StyleLevel.Job;

  isMigratingCompanyStylesInProgress$ = this.sharedGraphicalTakeoffFacade.isMigratingCompanyStylesInProgress$;
  drawingChanged = false;
  selectedEstimateId = null;
  selectedEstimateName = null;
  userId = null;
  userName: string = null;
  activeAnnotations: { objects: UngroupedAnnotation[] } = null;
  filteredAnnotationGroups: AnnotationGroup[];
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  isScaleSet = false;
  activeCommandId: string;
  knownLength = defaultKnownLength;
  isMetric = defaultKnownLength.uom.isMetric;
  activeDrawing: Drawing = null;
  currentRotation = 0;
  activeCommand: CanvasCommand = null;
  activeCommand$: Observable<CanvasCommand>;
  activeScale = null;
  isCalibratePaneVisible = false;
  pendingWorkspaceCalibration: SaveWorkspaceCallbackData = null;
  currentScale = null;
  scaleMultiplier = null;
  isFilterAndViewsPanelOpen = false;
  showViewsPanel = false;
  showFiltersPanel = false;
  showDrawingsPanel = false;
  isAutoCountPanelOpen = false;
  reviewOnDrawingPanelBottomVisibleSubject$ = new BehaviorSubject<boolean>(false);
  isDrawingComparePanelOpen = false;
  currentDrawingOverlay: DrawingOverlay = null;
  isDebugToolsPanelOpen = false;
  isInAdderMode = false;
  isAddersAndElevationsEnabled = false;
  annotationFiltersInUse = false;
  showAdderElevationPane = false;
  adderCanvasValue = 0;
  adderOrElevationValue? = 0;
  canvasSettingsAdderValue = 0;
  selectedEstimateAdderValue = null;
  activeCanvasToolName: string;
  SPACE_BAR = 'Space';
  readonly autoCountSearchResultPopupId = 'autoCountSearchResultPopup';
  readonly autoCountSearchPatternPopupId = 'autoCountSearchPatternPopup';
  readonly autoCountRepeatSearchPopupId = 'autoCountRepeatSearchPopup';
  isIsoQuantityHandled = true;
  previousAnnotationQuantity = 0;
  isIsometric = false;
  quantityEventData: QuantityEventData;
  canRotate = true;
  showRenameCurrentDrawingForm = false;
  filterAndViewsPanelTitleText: string;
  isReviewOnDrawing = false;
  showManualRenameDrawing = false;
  showAutoRenameDrawingPanel = false;
  closedAutoTakeOffReviewSnackbarForDrawing: BehaviorSubject<string> = new BehaviorSubject('');
  closedAutoTakeOffReviewSnackbarForDrawing$ = this.closedAutoTakeOffReviewSnackbarForDrawing.asObservable();

  takeoffEditingDisabled$ = this.activeCanvasService.takeoffEditingDisabled$;
  selectedAddersElevation$ = this.annotationsFacade.selectedAnnotationsAdderElevation$.pipe(distinctUntilChanged());
  enableAddersElevation$ = this.stateService.enableAddersElevation$;
  showPointText$ = this.annotationsFacade.selectedCircleAnnotations$.pipe(
    map((value) => value.length !== 0),
    distinctUntilChanged()
  );

  private isDigitalDrawingLoaded$ = combineLatest([
    this.stateService.selectedDrawing$,
    this.activeCanvasService.loadedDrawingId$,
  ]).pipe(
    map(([selectedDrawing, loadedDrawingId]) => {
      return selectedDrawing && selectedDrawing.isDigitalDrawing && selectedDrawing.id === loadedDrawingId;
    })
  );

  navigationToolsDisabled$ = this.isDigitalDrawingLoaded$.pipe(map((loaded) => !loaded));

  graphicalTakeoffToolsDisabled$ = combineLatest([
    this.isDigitalDrawingLoaded$,
    this.autocountFacade.inReviewOnDrawing$,
  ]).pipe(
    map(([isDigitalDrawingLoaded, inReviewOnDrawing]) => {
      return !isDigitalDrawingLoaded || inReviewOnDrawing;
    })
  );

  isMultiPageRunInProgress$ = this.activeCanvasService.multiPageRunInprogress$;
  isMultiPageRunDrawingChanged = false;

  private selectedSearchId: string;
  private activeDrawingSearches: SearchResult[];
  private selectedSubJob: SubJob;
  public calculatedScale: any;

  @Output() afterCalibrationComplete: EventEmitter<any> = new EventEmitter<any>();
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasCallback = new EventEmitter<{ name: CANVAS_CALLBACK_NAME; data?: any }>();
  @Output() canvasLineItemAnnotationsUpdated = new EventEmitter<{
    annotationGroup: AnnotationGroup;
    countedCount: number;
    countedLength: number;
    idsToDelete?: string[];
  }>();
  @Output() canvasAnnotationsDeleted: EventEmitter<any> = new EventEmitter<any>();
  @Input() selectedItemId: any; // Defines the item id to associate the annotation with.
  @Input() hasBottomPanel: boolean;
  @Input() takeoffIdToSelect: BehaviorSubject<string>;
  @Input() isAnnotationPropertiesVisible: boolean = true;
  @Input() isCanvasToolbarDisabled: boolean = false;
  @Input() drawingViewToolbarPosition = 'center';
  @Input() disableGraphicalTakeoff = false;

  public isDeleteTakeoffDialogVisible = false;
  public takeoffIdToDelete: string = null;
  public takeoffIdsToDelete: string[] = [];
  public annotationGroupIdToDelete: string = null;
  public annotationGroups: AnnotationGroup[];
  public annotationLayers: LayerNode[] = [];
  public adderElevationMode = '';
  isAutoCountReviewInGridSubject: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAutoCountSearchPatternVisibleSubject: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAutoCountReviewInGrid$ = this.isAutoCountReviewInGridSubject.asObservable();
  isAutoCountSearchPatternVisible$ = this.isAutoCountSearchPatternVisibleSubject.asObservable();
  isAutoCountRepeatSearchVisible = false;
  allCountableAnnotations: Annotation[] = [];

  isAnnotationPanelEnabled$: Observable<boolean>;
  isAnnotationPropertiesOpen$: Observable<boolean>;

  isCreateStylePopupVisible$ = this.stylesFacade.activePopupType$.pipe(
    map((activePopupType) => activePopupType === PopupType.CreateStyleDialog)
  );
  isStyleSaving$: Observable<boolean> = this.stylesFacade.isStyleSaving$;

  @Output() activateDrawingCompareMode: EventEmitter<DrawingCompareConfig> = new EventEmitter<any>();
  isDrawingCompareListDialogVisible = false;
  drawingCompareList: Drawing[];
  revisedDrawingForCompare: Drawing;
  showScaleChangeNotificationPopUp = false;

  displayHoverPanel = false;
  hoverInfo = null;
  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible',
  };

  private readonly selectedAnnotationGroupsCount$ = this.annotationsFacade.selectedAnnotationGroups$.pipe(
    map((selectedAnnotationGroups) => selectedAnnotationGroups.length),
    distinctUntilChanged()
  );

  readonly multipleAnnotationGroupsSelectedConfig$: Observable<SnackbarConfig> =
    this.selectedAnnotationGroupsCount$.pipe(
      map((count) => {
        if (count < 2) {
          return undefined;
        }

        return {
          id: 'multipleAnnotationGroupsSelectedSnackbar',
          content: `${count} ${this.translocoService.translate(
            'sharedGraphicalTakeoffFeature.annotationGroupsSelected'
          )}`,
          type: 'snack-info',
        };
      })
    );

  readonly autoTakeoffSearchResultsCount$ = combineLatest([
    this.stateService.activeDrawingSearches$,
    //this.activeCanvasService.loadedDrawingId$,
    //this.annotationsFacade.annotationGroups$,
    // this.closedAutoTakeOffReviewSnackbarForDrawing$,
  ]).pipe(
    map(
      ([activeDrawingSearches/*, loadedDrawingId, annotationGroups, closedAutoTakeOffReviewSnackbarForDrawing*/]) => {
        //const isActiveDrawingLoaded = this.activeDrawing && this.activeDrawing.id === loadedDrawingId;
        if (
          //isActiveDrawingLoaded &&
          // closedAutoTakeOffReviewSnackbarForDrawing !== loadedDrawingId &&
          //annotationGroups.length === 0 &&
          activeDrawingSearches?.some((x) => x.isAutomated === true)
        ) {
          return activeDrawingSearches.filter((x) => x.isAutomated === true).length;
        }
        return 0;
      }
    ),
    distinctUntilChanged()
  );

  readonly autoTakeoffReviewConfig$: Observable<FeatureSnackbarConfig> = combineLatest([
    this.autoTakeoffSearchResultsCount$,
    this.closedAutoTakeOffReviewSnackbarForDrawing$,
    this.annotationsFacade.annotationGroups$,
    this.activeCanvasService.loadedDrawingId$
  ]).pipe(
    map(([count, closedAutoTakeOffReviewSnackbarForDrawing, annotationGroups, loadedDrawingId]) => {
      const isActiveDrawingLoaded = this.activeDrawing && this.activeDrawing.id === loadedDrawingId;
      if (
        count < 1 ||
        closedAutoTakeOffReviewSnackbarForDrawing === loadedDrawingId ||
        annotationGroups.length > 0
        || !isActiveDrawingLoaded
      ) {
        return undefined;
      }

      // this.closedAutoTakeOffReviewSnackbarForDrawing.next(this.activeDrawing.id);
      return {
        id: 'featureSnackbar',
        type: 'snack-feature',
        okBtnText: this.translocoService.translate('automateTakeoff.toast.reviewBtn'),
        icon: 'stars',
        label: this.translocoService.translate('automateTakeoff.toast.label'),
      };
    })
  );

  defaultUserSettings;
  isMeasurementReportInProgress$ = this.annotationsFacade.isMeasurementReportInProgress$;
  component: { objects: any; options: { runEnded: boolean; isNew: boolean } };

  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.objects?.filter((annotation) => annotation.hidden !== true).length > 0;
  }

  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();

  isAutoCountSearchPopupShown: boolean;
  isRenameDrawingActive = false;
  renameCurrentDrawingToolId: string;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationFiltersService: AnnotationFiltersService,
    private annotationObjectInfo: AnnotationObjectInfo,
    private annotationSerializer: AnnotationSerializer,
    private autocountFacade: AutocountFacade,
    private autoRenameFacade: AutoRenameFacade,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private canvasManager: CanvasManager,
    private drawingsFacade: DrawingsFacade,
    private estimateFacade: EstimatesFacade,
    private exportService: ExportService,
    private linkedViewService: LinkedViewService,
    private multiWindowService: MultiWindowService,
    private savedOverlaysService: SavedOverlaysService,
    private scalesService: ScalesService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stylesFacade: StylesFacade,
    private toastService: MepToastService,
    private toolsProvider: ToolsProvider,
    private translocoService: TranslocoService,
    public annotationsFacade: AnnotationsFacade,
    public snackbarService: DrawingCanvasSnackbarService,
    public stateService: StateService
  ) {
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
    this.renameCurrentDrawingToolId = this.toolsProvider.renameCurrentDrawing.id;
  }

  private getUnitOfMeasureForKnownLength(isMetric: boolean): UnitOfMeasure {
    if (isMetric)
      return {
        id: '5786afa0abcf3357ba547074',
        name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.meters'),
        abbreviation: 'm',
        isMetric: true,
      };

    return {
      id: '57868145abcf3357ba547073',
      name: this.translocoService.translate('drawingsFeature.takeoff.drawingScale.feet'),
      abbreviation: 'ft',
      isMetric: false,
    };
  }

  private handleAddersAndElevations() {
    this.toggleAdderElevationPane(!this.showAdderElevationPane);
    if (this.adderElevationMode === 'Adder') {
      this.toggleAdderMode(!this.isInAdderMode);
    }
    if (this.adderElevationMode === 'Elevation') {
      this.toggleAdderMode(false);
    }
  }

  ngOnInit(): void {
    this.stateService.enableAddersElevation$.pipe(take(1)).subscribe((enableAddersElevation) => {
      this.isAddersAndElevationsEnabled = enableAddersElevation;
    });

    this.startSubscriptions();
    this.defineObservables();

    (this.multiWindowService.onMessage() as Observable<DetachedMessage>)
      .pipe(distinctUntilChanged())
      .subscribe((detachedMessage) => {
        switch (detachedMessage.event) {
          case 'annotationsUpdated': {
            const activeDrawingId = this.activeDrawing?.id;
            if (detachedMessage.data.drawingId === activeDrawingId) {
              this.resetAnnotations(activeDrawingId);
            }
            break;
          }
        }
      });

    this.snackbarService.hideAllSnackbars();

    this.takeoffIdToSelect
      ?.pipe(
        takeUntil(this.unsubscribe),
        filter((takeoffId) => takeoffId != null)
      )
      .subscribe((takeoffId) => {
        this.selectAnnotationsByTakeoffId(takeoffId);
      });

    this.defaultUserSettings = this.getDefaultUserSettings();
    this.prepareAutoRenameCancelled();
    this.prepareAutoRenameCompleted();
    this.prepareAutoRenameSnapshotAreaSelected();
    this.prepareAutoRenameSnapshotSelectionCancelled();
    this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(false);
  }

  ngAfterViewInit(): void {
    this.openScaleSelectMenu();
  }

  getScalesData() {
    this.scales$ = combineLatest([
      this.annotationsFacade.annotationGroups$,
      this.scalesService.scales$,
      this.stateService.selectedDrawing$,
      this.activeCanvasService.multiPageRunInprogress$,
    ]).pipe(
      takeUntil(this.unsubscribe),
      map(([annotations, scales, drawing, isMultiPageRun]) => {
        if ((annotations.length > 0 && drawing?.scale?.scaleType !== ScaleType.NoScale) || isMultiPageRun) {
          return scales.filter((x) => x.scaleType !== ScaleType.NoScale);
        }
        return scales;
      })
    );
  }

  defineObservables() {
    this.stateService.allDrawings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((allDrawings) => (this.allDrawings = allDrawings));
    this.getScalesData();

    this.isAnnotationPropertiesOpen$ = this.annotationsFacade.isAnnotationDetailsPanelOpen$;
  }

  onLinkedViewNextBtnClicked() {
    this.canvasManager.resumeActiveTool();
  }

  onLinkedViewCancelled() {
    this.linkedViewService.resetTemporaryLinkedViews();
    this.cancelRun();
    this.snackbarService.toggleLinkedViewNext(false);
  }

  startSubscriptions() {
    this.streamActiveCanvasCommand();
    this.streamActiveScale();

    this.stateService.allLayers$.pipe(takeUntil(this.unsubscribe)).subscribe((layers) => {
      this.layers = layers;
      this.annotationFiltersService.updateAnnotationFilterCategories(
        this.annotationGroups,
        this.layers,
        this.drawingChanged
      );
    });

    this.stateService.selectedDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        const previousDrawing = this.activeDrawing;
        this.activeDrawing = drawing;

        // selectedDrawing$ emits also if one or more properties changed for the same drawing
        this.drawingChanged = previousDrawing?.id !== this.activeDrawing.id;

        let shouldCancelRun = false;

        if (!this.activeCanvasService.isMultiPageRunInprogress) {
          if (this.drawingChanged) {
            shouldCancelRun = true;
          } else if (previousDrawing) {
            const isPreviousScaleSet = previousDrawing.scale || previousDrawing.scaleId !== NOT_SET_SCALE_ID;
            const scaleChanged =
              previousDrawing?.scale !== this.activeDrawing.scale ||
              previousDrawing?.scaleId !== this.activeDrawing.scaleId;
            shouldCancelRun = isPreviousScaleSet && scaleChanged;
          }
        }

        if (shouldCancelRun) {
          this.cancelRun();
        }

        if (this.drawingChanged) {
          this.resetAnnotations(this.activeDrawing.id);
          this.autocountFacade.closeBottomPanel();
        }

        this.isScaleSet = !!this.activeDrawing.scaleId && this.activeDrawing.scaleId !== NOT_SET_SCALE_ID;
        this.isIsometric = !!this.activeDrawing.scaleId && this.activeDrawing.scale?.scaleType === ScaleType.NoScale;

        if (this.isFilterAndViewsPanelOpen && !this.activeDrawing.isDigitalDrawing) {
          this.closeFilterAndViewsPanel();
        }

        this.canvasDrawingChanged.emit({
          drawingId: this.activeDrawing.id,
          isScaleSet: this.isScaleSet,
          isDigitalDrawing: this.activeDrawing.isDigitalDrawing,
          drawingName: this.activeDrawing.name,
        });
      });

    this.stateService.selectedEstimateId$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.stateService.userName$?.pipe(takeUntil(this.unsubscribe)).subscribe((userName) => (this.userName = userName));
    this.stateService.userId$?.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => (this.userId = userId));

    //scale may be null for the first time.
    this.stateService.currentDrawingScale$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((scale) => (this.currentScale = scale));

    combineLatest([this.annotationsFacade.annotationGroups$, this.estimateFacade.selectedSubJob$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([annotationGroups, selectedSubJob]) => {
        this.selectedSubJob = selectedSubJob;
        this.annotationGroups = this.selectedSubJob
          ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === this.selectedSubJob.id)
          : annotationGroups;
        this.snackbarService.toggleAnnotationMerge(false);
        this.snackbarService.toggleAnnotationSplit(false);

        //remove annotation groups from a different drawing this is needed to handle linked views created across drawings
        this.annotationGroups = this.annotationGroups.filter((group) => group.drawingId === this.activeDrawing.id);

        this.annotationFiltersService.updateAnnotationFilterCategories(
          this.annotationGroups,
          this.layers,
          this.drawingChanged
        );
      });

    this.annotationFiltersService.baseFilters$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.annotationFilterChange();
    });

    //it is possible to not have transloco loaded and in this case annotation types are not translated.
    //call one more time updateAnnotationFilterCategories to be sure that annotation type filters are translated
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === 'sharedAnnotations'),
        take(1)
      )
      .subscribe(() => {
        this.annotationFiltersService.updateAnnotationFilterCategories(this.annotationGroups, this.layers, true);
      });

    this.annotationsFacade.isAnnotationScaleUpdated$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((updateStatus) => !!updateStatus)
      )
      .subscribe(() => {
        if (this.scaleMultiplier != null && this.activeDrawing?.id !== null) {
          this.scaleChanged.emit({
            activeDrawing: this.activeDrawing,
            scaleMultiplier: this.scaleMultiplier,
          });
        }
      });

    combineLatest([this.stateService.canvasSettings$, this.stateService.currentAdderOrElevationValue$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([settings, currentAdderOrElevationValue]) => {
        this.adderElevationMode = settings.verticalLength;
        if (this.adderElevationMode === 'Adder') {
          this.canvasSettingsAdderValue = currentAdderOrElevationValue ?? settings.adderValue;
        } else if (this.adderElevationMode === 'Elevation') {
          this.canvasSettingsAdderValue = currentAdderOrElevationValue;
        }
        this.setDefaultAddersValue();
      });

    this.activeCanvasService.activeTool$
      .pipe(
        filter((activeCanvasTool) => !!activeCanvasTool),
        takeUntil(this.unsubscribe)
      )
      .subscribe((activeCanvasTool) => {
        this.activeCanvasToolName = activeCanvasTool.name;
        if (
          this.activeCanvasToolName == 'connectedLine' &&
          this.adderElevationMode === 'Elevation' &&
          this.adderOrElevationValue !== null &&
          this.adderOrElevationValue !== 0
        ) {
          this.adderElevationPane?.enableCommitButton();
        }

        if (this.activeCanvasToolName !== 'connectedLine') {
          this.toggleAdderElevationPane(false);
          this.toggleAdderMode(false);
        }
      });

    this.handleAutoCountSearchInProgressChange();
    this.handleAutoCountDrawingReviewInProgressChange();

    combineLatest([
      this.isAutoCountSearchPatternVisible$,
      this.isAutoCountReviewInGrid$,
      this.autocountFacade.inReviewOnDrawing$,
    ])
      .pipe(takeUntil(this.unsubscribe), skip(1))
      .subscribe(([isAutoCountSearchPatternVisible, isAutoCountReviewInGrid, inReviewOnDrawing]) => {
        this.isAutoCountPanelOpen = !(isAutoCountSearchPatternVisible || isAutoCountReviewInGrid || inReviewOnDrawing);
      });

    this.stateService.selectedSearchId$.pipe(takeUntil(this.unsubscribe)).subscribe((selectedSearchId) => {
      this.selectedSearchId = selectedSearchId;
    });

    combineLatest([
      this.stateService.activeDrawingSearches$,
      this.stateService.isCountedUpdated$,
      this.activeCanvasService.loadedDrawingId$,
      this.annotationsFacade.annotationGroups$,
    ])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([activeDrawingSearches, isCountedUpdated, loadedDrawingId, annotationGroups]) => {
        this.activeDrawingSearches = activeDrawingSearches;

        const isActiveDrawingLoaded = this.activeDrawing && this.activeDrawing.id === loadedDrawingId;

        if (isActiveDrawingLoaded) {
          const allCountableAnnotations = this.annotationObjectInfo.getCountableAnnotationsForGroups(annotationGroups);
          if (isCountedUpdated) {
            const differences = this.getDifferenceBetweenOldAndNewAnnotationsByPosition(
              this.allCountableAnnotations,
              allCountableAnnotations
            );
            if (differences.length > 0) {
              this.updateCounted(allCountableAnnotations);
            }
          } else {
            this.updateCounted(allCountableAnnotations);
          }
          this.allCountableAnnotations = allCountableAnnotations;
        } else {
          this.allCountableAnnotations = [];
        }
      });

    combineLatest([this.stateService.selectedDrawing$, this.activeCanvasService.currentMultiPageRunInfo$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([selectedDrawing, previousRunInfo]) => {
        this.isMultiPageRunDrawingChanged = selectedDrawing?.id !== previousRunInfo?.revisionId;

        this.snackbarService.toggleMultiPageRunSelect(false);
        this.snackbarService.toggleMultiPageRunInProgress(false);
        this.snackbarService.toggleMultiPageRunNoScale(false);

        if (!!previousRunInfo) {
          if (this.isMultiPageRunDrawingChanged) {
            if (this.isScaleSet) {
              this.snackbarService.toggleMultiPageRunInProgress(true);
            } else {
              this.snackbarService.toggleMultiPageRunNoScale(true);
            }
          } else {
            this.snackbarService.toggleMultiPageRunSelect(true);
          }
        }
      });

    this.linkedViewService.linkingInProgress$?.pipe(takeUntil(this.unsubscribe)).subscribe((showSnackbar) => {
      this.snackbarService.toggleLinkedViewNext(showSnackbar);
    });

    this.sharedGraphicalTakeoffFacade.showRenameCurrentDrawingForm$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((showRenameDrawingWindow) => {
        this.showRenameCurrentDrawingForm = showRenameDrawingWindow;
      });

    this.stateService.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.isMetric = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
      this.knownLength = {
        ...this.knownLength,
        uom: this.getUnitOfMeasureForKnownLength(this.isMetric),
      };
    });

    combineLatest([this.stateService.selectedEstimate$, this.stylesFacade.jobStyles$])
      .pipe(
        take(1),
        filter(([, jobStyles]) => jobStyles.length === 0)
      )
      .subscribe(([selectedEstimate]) => {
        this.stylesFacade.loadJobStyles(selectedEstimate.id, selectedEstimate.industry);
      });

    this.autocountFacade.reviewOnDrawing$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.isAutoCountReviewInGridSubject.next(false);
    });

    this.autocountFacade.drawResults$.pipe(takeUntil(this.unsubscribe)).subscribe((action) => {
      this.onDrawAutoCountResults(action.resultsToDraw);
    });

    this.autocountFacade.reviewSymbolsInGrid$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.reviewOnDrawingPanelBottomVisibleSubject$.next(false);
      this.isAutoCountReviewInGridSubject.next(true);
    });
  }

  private selectAnnotationsByTakeoffId(takeoffId: string) {
    this.canvasManager.selectObjectsByTakeoffId(takeoffId, false);
  }

  private getDifferenceBetweenOldAndNewAnnotationsByPosition(
    oldAnnotations: Annotation[],
    newAnnotations: Annotation[]
  ): Annotation[] {
    // A comparer annotation by position.
    const isSame = (a, b) => a.left === b.left && a.top === b.top;
    // Get items that only occur in the left array,
    // using the compareFunction to determine equality.
    const onlyInLeft = (left, right, compareFunction) =>
      left.filter((leftValue) => !right.some((rightValue) => compareFunction(leftValue, rightValue)));

    const onlyInOld = onlyInLeft(oldAnnotations, newAnnotations, isSame);
    const onlyInNew = onlyInLeft(newAnnotations, oldAnnotations, isSame);

    return [...onlyInOld, ...onlyInNew];
  }

  handleAutoCountSearchInProgressChange() {
    this.activeCanvasService.activeTool$
      .pipe(
        pairwise(),
        filter(
          ([previousCanvasTool, activeCanvasTool]) =>
            previousCanvasTool?.source === this.toolsProvider.autoCountSearch.id ||
            activeCanvasTool.source === this.toolsProvider.autoCountSearch.id
        ),
        map(([_, activeCanvasTool]) => activeCanvasTool.source === this.toolsProvider.autoCountSearch.id),
        takeUntil(this.unsubscribe)
      )
      .subscribe((isAutoCountPatternSearchActive) => {
        if (isAutoCountPatternSearchActive) {
          this.isAutoCountPanelOpen = false;
        }

        if (this.activeCanvasService.isSecondarySearchAreaInProgress) {
          this.snackbarService.toggleAutoCountDrawSecondary(isAutoCountPatternSearchActive);
        } else {
          this.snackbarService.toggleAutoCountDraw(isAutoCountPatternSearchActive);
        }
      });
  }

  handleAutoCountDrawingReviewInProgressChange() {
    this.autocountFacade.inReviewOnDrawing$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((isReviewOnDrawingInProgress) => {
        this.isReviewOnDrawing = isReviewOnDrawingInProgress;
        if (isReviewOnDrawingInProgress) {
          this.reviewOnDrawingPanelBottomVisibleSubject$.next(true);
        } else {
          this.reviewOnDrawingPanelBottomVisibleSubject$.next(false);
        }
      });
  }

  onCloseReviewOnDrawing() {
    this.reviewOnDrawingPanelBottomVisibleSubject$.next(false);
    this.isAutoCountReviewInGridSubject.next(false);
    this.isAutoCountPanelOpen = true;
  }

  streamActiveScale() {
    this.stateService.activeDrawingScale$.pipe(takeUntil(this.unsubscribe)).subscribe((activeScale) => {
      this.cancelMerge();
      this.cancelSplit();
      this.isScaleSet = !!activeScale;
    });
  }

  streamActiveCanvasCommand() {
    this.activeCommand$.pipe(takeUntil(this.unsubscribe)).subscribe((command) => {
      if (command?.category === TOOL_CATEGORY.annotations) {
        this.cancelMerge();
        this.cancelSplit();
      }

      if (command?.executeImmediately) {
        this.activeCommandId = command?.id;
        this.activeCommand = command;
      }
    });
  }

  onAdderOrElevationValueSubmitted(value) {
    this.adderOrElevationValue = value;
    if (this.adderElevationMode === 'Adder') {
      this.adderCanvasValue = value;
    }
    if (this.adderElevationMode === 'Elevation') {
      this.setElevation(this.adderOrElevationValue);
    }

    this.stateService.updateCurrentAdderOrElevationValue(value);
  }

  /*Fires when the drawing is changed from the drawings tab.
    1. When the selected drawing is 'No Drawing' then the canvas toolbar is disabled and HCUI should enable the takeoff toolbar but not expand it
    2. When the scale is not set on the selected drawing and it isn't a 'No Drawing' then it should open the scale selector
  */
  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingChanged = true;
    this.stateService.selectDrawing(selectedDrawing.id);
    this.scaleMultiplier = null;

    this.isScaleSet = !!selectedDrawing.scaleId && selectedDrawing.scaleId !== NOT_SET_SCALE_ID;
    this.isIsometric = !!selectedDrawing?.scaleId && selectedDrawing.scale?.scaleType === ScaleType.NoScale;
    //If the scale is not set on the drawing you have selected, then open the scale selector dropdown.
    this.openScaleSelectMenu();

    this.cancelMerge();
    this.cancelSplit();
  };

  private resetAnnotations(drawingId: string) {
    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }
  get isPhysicalDrawing() {
    return !this.activeDrawing?.imagePath && !this.activeDrawing?.pngPath;
  }
  get isIsometricDrawingWithAnnotation() {
    return this.isIsometric && this.activeAnnotations?.objects?.length > 0;
  }
  get showRenameMenu() {
    const result = this.isRenameDrawingActive && !this.showManualRenameDrawing && !this.showAutoRenameDrawingPanel;
    return result;
  }
  get showManualRename() {
    return this.isRenameDrawingActive && this.showManualRenameDrawing;
  }

  processCommand(command: CanvasCommand) {
    if (!command) {
      return;
    }

    //It is possible to not have canvasComponent when a physical drawing is selected, or there is no drawing
    this.canvasComponent?.processCommand(command);
  }

  onToolSelected(command: CanvasCommand) {
    if (command.callback) {
      command.callback();
      return;
    }

    if (command.command === COMMAND.openStyleSelector) {
      this.openStyleSelector();
      return;
    }

    if (command.command === COMMAND.openLayerSelector) {
      this.openLayerSelector();
      return;
    }

    if (command.command === COMMAND.renameCurrentDrawing) {
      this.isRenameDrawingActive = !command.state;
      this.showManualRenameDrawing = false;
      this.showAutoRenameDrawingPanel = false;
      this.cancelAutoRename();
      this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(!this.showRenameCurrentDrawingForm);
      return;
    }

    if (command.command === COMMAND.manualRenameCurrentDrawing) {
      this.isRenameDrawingActive = !command.state;
      this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(true);
      this.showManualRenameDrawing = true;

      /* Keyboard shortcut not selecting input test as selecting manual rename from menu by clicking rename icon.
         This is the workaround to select input text box. */
      setTimeout(() => {
        this.renameDrawingComponent.selectInputText();
      }, 550);
      return;
    }

    if (command.command === COMMAND.downloadActiveDrawing) {
      this.downloadActiveDrawing();
      return;
    }

    if (command.command === COMMAND.measurementSummary) {
      const measurementReportRequestObject: MeasurementReportRequest = this.buildMeasurementReportRequestObject();
      this.annotationsFacade.getMeasurementReportData(measurementReportRequestObject, this.selectedEstimateName);
      return;
    }

    //cancel merge and split if another annotation tool is selected
    if (command.category === TOOL_CATEGORY.annotations) {
      this.cancelMerge();
      this.cancelSplit();
    }

    if (command.tool?.name === AnnotationGroupType.linkedView) {
      this.linkedViewService.resetTemporaryLinkedViews();
    }

    if (
      command.command === COMMAND.toggleAddersAndElevations &&
      this.activeCanvasToolName === 'connectedLine' &&
      this.isAddersAndElevationsEnabled &&
      !this.isIsometric
    ) {
      this.handleAddersAndElevations();
      return;
    }

    this.processCommand(command);

    if (command.id === 'canvasDrawingCompare' && !command.state) {
      this.isDrawingComparePanelOpen = true;
    }
  }

  showDrawingCompareDrawingListDialog() {
    this.drawingsFacade.getDrawingsWithAnnotations(this.selectedEstimateId);

    this.drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$
      .pipe(
        filter((isSuccess) => isSuccess),
        withLatestFrom(this.drawingsFacade.allDrawings$),
        take(1)
      )
      .subscribe(([_, allDrawings]) => {
        this.drawingCompareList =
          allDrawings?.filter((d) => d.isDigitalDrawing && d.id !== this.activeDrawing.id) ?? [];

        this.isDrawingComparePanelOpen = false;
        this.isDrawingCompareListDialogVisible = true;
      });
  }

  onCompareDrawingClicked() {
    this.showDrawingCompareDrawingListDialog();
  }

  currentOverlayChanged(currentOverlay: DrawingOverlay) {
    this.currentDrawingOverlay = currentOverlay;
  }

  onCloseCurrentOverlay() {
    this.currentDrawingOverlay = null;
    this.savedOverlaysService.closeOverlayClicked();
  }

  onSelectRenameMenuOption(renameMenuOptionSelected: RenameMenuOptions) {
    switch (renameMenuOptionSelected) {
      case RenameMenuOptions.ManualRename:
        this.showManualRenameDrawing = true;
        break;
      case RenameMenuOptions.AutoRename:
        this.autoRenameFacade.autoRenameStarted({
          id: this.activeDrawing.id,
          name: this.activeDrawing.name,
          imageUrl: this.activeDrawing.pngPath,
        });
        this.showAutoRenameDrawingPanel = true;
        break;
      default:
        break;
    }
  }

  onFilterSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.filters.annotationFilters');

    this.showFiltersPanel = event;
    this.showViewsPanel = false;
    this.showDrawingsPanel = false;
  }

  onViewsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');

    this.showViewsPanel = event;
    this.showFiltersPanel = false;
    this.showDrawingsPanel = false;
  }

  onDrawingsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings');

    this.showDrawingsPanel = event;
    this.showFiltersPanel = false;
    this.showViewsPanel = false;
  }

  onFilterAndViewsPanelClose() {
    this.closeFilterAndViewsPanel();
  }

  closeFilterAndViewsPanel() {
    this.isFilterAndViewsPanelOpen = false;
    this.drawingViewToolbarComponent.deselectFiltersAndViews();
  }

  onRotationChangedEvent = (event) => (this.currentRotation = this.activeDrawing.rotation);

  //canvas toolbar related
  //Emits when the scale is changed on the canvas-toolbar.
  onScaleChanged = (scaleData) => {
    this.stateService.setScaleOnDrawing(scaleData.newScale, this.activeDrawing);
    if (
      scaleData.newScale?.scaleType !== ScaleType.NoScale &&
      scaleData.previousScale?.scaleType !== ScaleType.NoScale
    ) {
      const scaleMultiplier = this.calculateScaleMultiplierRatio(scaleData.newScale, scaleData.previousScale);
      this.updateAnnotationsForScaleChange(this.activeDrawing?.id, scaleMultiplier);
    }
    this.isScaleSet = true;
  };

  updateAnnotationsForScaleChange(drawingId, scaleMultiplier) {
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.scaleMultiplier = scaleMultiplier;
      this.annotationsFacade.updateAnnotationsScale(drawingId, scaleMultiplier);
    }
  }

  calculateScaleMultiplierRatio = (newScale: Scale, oldScale: Scale) =>
    this.getScaleMultiplier(newScale) / this.getScaleMultiplier(oldScale);

  getScaleMultiplier(scale: Scale) {
    if (!scale) {
      return null;
    }
    const imageDpiValue = 96;
    const inchToCmFactorValue = 2.54;

    const scaleMultiplier = scale.drawingLength / scale.screenLength / imageDpiValue;
    return scale.drawingUoM?.isMetric ? scaleMultiplier * inchToCmFactorValue : scaleMultiplier;
  }

  private openScaleSelectMenu() {
    this.graphicalTakeoffToolsDisabled$
      .pipe(
        filter((disabled) => !disabled && !this.isScaleSet),
        take(1)
      )
      .subscribe(() => {
        setTimeout(() => {
          this.mainToolbar.openScaleSelector();
        }, 5);
      });
  }

  private focusCalibratePaneInput() {
    setTimeout(() => {
      const inputElement = document.getElementById('paneInput');
      inputElement?.focus();
    }, 5);
  }

  private enableCalibrateCanvasCss() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.add('canvas-calibrate');
  }

  private disableCalibrateCanvasCss() {
    const canvas = document.getElementsByClassName('upper-canvas')[0];
    canvas.classList.remove('canvas-calibrate');
  }

  startCalibration() {
    this.enableCalibrateCanvasCss();
    this.isCalibratePaneVisible = true;
    this.enableCalibrateScaleMode();
  }

  onCalibrateCancel() {
    if (this.pendingWorkspaceCalibration) {
      this.pendingWorkspaceCalibration.cancelCallback();
      this.pendingWorkspaceCalibration = null;
    } else {
      setTimeout(() => {
        this.mainToolbar.openScaleSelector();
      }, 5);
    }

    this.disableCalibrateScaleMode();
  }

  onCalibrateInputChanged = (knownLengthValue) => {
    this.knownLength.value = knownLengthValue;
    this.canvasManager.setCalibrateKnownLength(this.knownLength);
  };

  onCalibrateComplete() {
    if (!this.calculatedScale) {
      return;
    }

    this.setCalculatedScaleProperties();

    if (this.pendingWorkspaceCalibration) {
      this.applyCalculatedScaleToPendingWorkspace();
    } else {
      this.applyCalculatedScaleToActiveDrawing();
    }

    this.disableCalibrateScaleMode();
  }

  private applyCalculatedScaleToPendingWorkspace() {
    this.pendingWorkspaceCalibration.workspace.detailScale = this.calculatedScale;
    this.pendingWorkspaceCalibration.saveCallback();
    this.pendingWorkspaceCalibration = null;
  }

  private applyCalculatedScaleToActiveDrawing() {
    this.stateService.saveCalibratedDrawingScale(this.calculatedScale);
    this.scaleMultiplier = this.calculateScaleMultiplierRatio(this.calculatedScale, this.currentScale);
    this.stateService.setScaleOnDrawing(this.calculatedScale, this.activeDrawing);

    this.updateAnnotationsForScaleChange(this.activeDrawing.id, this.scaleMultiplier);
  }

  private setCalculatedScaleProperties() {
    this.calculatedScale.name = this.generateScaleName(this.calculatedScale);
    this.calculatedScale.id = Guid.create().toString();
    this.calculatedScale.drawingId = this.activeDrawing.id;
  }

  private generateScaleName(calibratedScale: Scale) {
    if (calibratedScale.drawingUoM.isMetric) {
      return `${(calibratedScale.screenLength / 1.0).toFixed(2)}cm = ${(calibratedScale.drawingLength / 1.0).toFixed(
        2
      )}m`;
    }

    return `1" = ` + calibratedScale.drawingLength + `'`;
  }

  private enableCalibrateScaleMode() {
    this.canvasManager.calibrateScaleMode();
  }

  private disableCalibrateScaleMode() {
    this.isCalibratePaneVisible = false;
    this.disableCalibrateCanvasCss();
    this.calculatedScale = null;

    this.canvasManager.cleanupCalibration();
  }

  onNotifyUser(event: CanvasCallback) {
    switch (event?.name) {
      case CANVAS_CALLBACK_NAME.presentCalibratedScaleCallBack:
        this.calculatedScale = event.data.calculatedScale;
        this.focusCalibratePaneInput();
        break;
      case CANVAS_CALLBACK_NAME.continueRunCallBack:
        this.activateMultiPageRun(event.data.runInfo);
        this.canvasCallback.emit(event);
        break;
      case CANVAS_CALLBACK_NAME.runContinuedSuccessfullyCallBack:
        this.onMultiPageRunEnded();
        this.canvasCallback.emit(event);
        break;
      case CANVAS_CALLBACK_NAME.endRunCallBack:
        this.canvasCallback.emit(event);
        break;
      case CANVAS_CALLBACK_NAME.cancelRunCallBack: {
        this.canvasCallback.emit(event);
        this.annotationsFacade.resetCurrentAnnotationGroup();
        break;
      }
      case CANVAS_CALLBACK_NAME.getCurrentRunCallBack: {
        if (!event.data.currentRun?.length) {
          // current run is empty when undoing last point, but not yet cancelling the run
          this.annotationsFacade.resetCurrentAnnotationGroup();
        } else {
          const currentAnnotationGroup = this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
            event.data.currentRun,
            this.activeDrawing.id,
            this.selectedEstimateId,
            this.selectedSubJob?.id
          );
          this.annotationsFacade.setCurrentAnnotationGroup(currentAnnotationGroup);
        }
        break;
      }
      case CANVAS_CALLBACK_NAME.objectsSelectedCallBack: {
        const data = event.data as ObjectsSelectedCallbackData;
        this.annotationsFacade.setSelectedAnnotations(data.selectedAnnotationIds);
        break;
      }
      case CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback:
        this.toggleAutoCountPanel();
        break;
      case CANVAS_CALLBACK_NAME.toggleDebugToolsCallback:
        this.toggleDebugToolsPanel();
        break;
      case CANVAS_CALLBACK_NAME.selectionClearedCallBack:
        this.annotationsFacade.clearSelectedAnnotations();
        break;
      case CANVAS_CALLBACK_NAME.patternSearchAreaCallBack:
        switch (event.data.source) {
          case this.toolsProvider.autoCountSearch.id:
            const url = this.activeDrawing?.pngPath;
            this.autoCountSearchPopupComponent.init(url, event.data, this.activeDrawing?.rotation);
            this.isAutoCountSearchPatternVisibleSubject.next(true);
            break;
          case this.toolsProvider.autoRenameDrawing.id:
            this.autoRenameFacade.snapshotTaken(event.data);
            break;
        }
        break;
      case CANVAS_CALLBACK_NAME.addersOrElevationsModeCallback:
        this.handleAddersAndElevations();
        break;
      case CANVAS_CALLBACK_NAME.activateMergeModeCallback:
        this.onMergeModeActivated();
        break;
      case CANVAS_CALLBACK_NAME.activateSplitModeCallback:
        this.onSplitModeActivated();
        break;
      case CANVAS_CALLBACK_NAME.updateAnnotationReviewCallback:
        this.updateAnnotationReview(event.data.target);
        break;
      case CANVAS_CALLBACK_NAME.displayTooltipCallBack:
        this.toggleHoverPanel(event.data.tooltipInfo);
        break;
      case CANVAS_CALLBACK_NAME.linkedViewPointPlaced:
        const existingGroup = this.annotationGroups.find((g) => g.id === event.data.linkData[0].groupId);
        this.linkedViewService.linkAdded(
          this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
            event.data.linkData,
            this.activeDrawing.id,
            this.selectedEstimateId,
            this.selectedSubJob?.id,
            existingGroup
          ),
          {
            a: event.data.viewport.zoomValue,
            b: 0,
            c: 0,
            d: event.data.viewport.zoomValue,
            tx: event.data.viewport.absolutePanX,
            ty: event.data.viewport.absolutePanY,
          }
        );
        break;
      case CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds: {
        this.annotationFiltersService.setOrClearFilterTakeoffIds(event.data.filterTakeoffIds);
        break;
      }
      case CANVAS_CALLBACK_NAME.changeDrawingCallBack:
        this.changeDrawing(event.data);
        break;
      case CANVAS_CALLBACK_NAME.drawingLoadedCallback:
        this.tryContinueMultiPageRun(this.activeDrawing);
        break;
      case CANVAS_CALLBACK_NAME.cancelDrawingCompareCallBack:
        this.onDrawingComparePanelCancelled(true);
        break;
      default: {
        this.canvasCallbackHandler.handleNotifyCallback(event, {
          cannotDeleteMultiDrawingLinkCallback: () => {
            this.showToastMultiRunDeleteWarning();
          },
          deleteLinkedAnnotationGroupCallback: (args) => {
            this.deleteLinkedAnnotationGroup(args);
          },
        });
        break;
      }
    }
  }

  private tryContinueMultiPageRun(selectedDrawing: Drawing) {
    if (
      this.activeCanvasService.isMultiPageRunInprogress &&
      selectedDrawing?.id !== this.activeCanvasService.currentMultiPageRunInfo?.revisionId
    ) {
      switch (this.activeCanvasService.currentMultiPageRunInfo?.groupType) {
        case AnnotationGroupType.manualCountTakeoff: {
          this.processCommand(this.toolsProvider.manualCountTakeoffAnnotation);
          break;
        }
        case AnnotationGroupType.lengthTakeoff: {
          this.processCommand(this.toolsProvider.lengthTakeoffAnnotation);
          break;
        }
      }
    }
  }

  private updateAnnotationReview(annotation: any) {
    this.canvasManager.updateAnnotationReviewStyle(annotation);
    const matchSelections: MatchSelection[] = [
      {
        searchId: annotation.searchId,
        className: annotation.className,
        selected: annotation.selected,
      },
    ];

    this.stateService.updateSelectedMatches(matchSelections);
  }

  private deleteLinkedAnnotationGroup(args: { takeoffId?: string; groupId: string }) {
    let annotationsList = [];
    annotationsList = this.annotationGroups?.find((annotationGroup) => {
      return annotationGroup.id === args.groupId;
    })?.annotations;

    //get all the takeoff ids from an annotation, including fittings and line item ids
    let takeoffIds = [...new Set(annotationsList?.map((annotation) => annotation.takeoffId))] as string[];

    if (this.stateService.canDeleteLinkedAnnotations()) {
      this.takeoffIdToDelete = args.takeoffId;
      this.takeoffIdsToDelete = takeoffIds;
      this.annotationGroupIdToDelete = args.groupId;
      this.isDeleteTakeoffDialogVisible = true;
    } else {
      this.toastService.warning(this.translocoService.translate('cannotDeleteTakeoffToast'));
    }
  }

  private toggleQuantityPopup(state: boolean): void {
    this.isIsoQuantityHandled = !state;
  }

  private showToastMultiRunDeleteWarning() {
    this.toastService.warning(this.translocoService.translate('sharedAnnotations.multiPageRun.toast.deleteWarning'));
  }

  onDataChanged(event: any) {
    this.canvasCallbackHandler.handleDataCallback(event, this.dataHandlerOptions, this.activeDrawing.id);
  }

  private dataHandlerOptions: DataHandlerOptions = {
    saveNewIsometricCallback: (data) => {
      this.quantityEventData = data;
      if (this.quantityEventData.options.isNew) {
        this.previousAnnotationQuantity = 0;
      } else {
        this.previousAnnotationQuantity = data.objects[1].totalIsoLength;
      }
      this.toggleQuantityPopup(true);
    },
    saveLinkedAnnotationGroupsCallBack: (data) => {
      this.canvasCallback.emit({
        name: CANVAS_CALLBACK_NAME.saveLinkedAnnotationGroupsCallBack,
        data,
      });
    },
    updateLinkedAnnotationsCallback: (args) => {
      const { annotationGroup, countedCount, countedLength, takeoffIdsToDelete } = args;
      if (takeoffIdsToDelete && takeoffIdsToDelete.length > 0) {
        const idsToDelete = takeoffIdsToDelete.filter((takeoffId) => takeoffId !== annotationGroup.estimateLineItemId);
        this.canvasLineItemAnnotationsUpdated.emit({ annotationGroup, countedCount, countedLength, idsToDelete });
      } else {
        this.canvasLineItemAnnotationsUpdated.emit({ annotationGroup, countedCount, countedLength });
      }
    },
    endRunCallBack: (annotationGroup) => {
      this.canvasCallback.emit({
        name: CANVAS_CALLBACK_NAME.endRunCallBack,
        data: annotationGroup,
      });
    },
  };

  onQuantityCanceled() {
    if (!this.isIsoQuantityHandled) {
      this.annotationsFacade.loadAnnotationsForDrawing(this.activeDrawing.id);
      this.toggleQuantityPopup(false);
    }
  }

  onQuantitySubmitted(quantity) {
    //updating isoLength and isIsometric to first segment of rawShape here
    const line = this.quantityEventData.objects[1];
    const shape = JSON.parse(line.rawShape);
    shape.totalIsoLength = quantity;
    shape.isIsometric = true;
    line.rawShape = JSON.stringify(shape);

    const group = this.annotationSerializer.getAnnotationObjectsAsAnnotationGroup(
      this.quantityEventData.objects,
      this.activeDrawing.id,
      this.selectedEstimateId,
      this.selectedSubJob?.id
    );
    this.quantityEventData.groupCount.countedLength = quantity;
    this.annotationsFacade.setCurrentAnnotationGroup(group);
    setTimeout(() => {
      // Delay to allow to update current annotation group.
      this.canvasCallbackHandler.saveAnnotationObjects(
        this.quantityEventData.objects,
        this.quantityEventData.groupCount,
        this.quantityEventData.options,
        this.dataHandlerOptions,
        this.activeDrawing.id
      );
    });
    this.toggleQuantityPopup(false);
  }

  onCanvasInputRequiredEvent(event: CanvasCallback) {
    switch (event?.name) {
      case CANVAS_CALLBACK_NAME.createWorkspaceCallback:
        this.createWorkspacePopupComponent.display(event.data);
        break;
      case CANVAS_CALLBACK_NAME.calibrateWorkspaceCallback:
        this.pendingWorkspaceCalibration = event.data;
        this.startCalibration();
        break;
    }
  }

  //Feed these values in from the settings management epic
  private getDefaultUserSettings() {
    return {
      userId: this.userId,
      activeIndustry: 0,
      activeJobid: '',
      activeDrawingid: this.activeDrawing?.id,
      activeLayerId: '',
      activeStyleId: '',
      drawingPosition: '',
      shadowsEnabled: false,
      adderValue: 10,
      showOnDrawing: true,
      subJobId: this.selectedSubJob?.id,
      userName: this.userName,
    };
  }

  hideDeleteTakeoffDialog() {
    this.takeoffIdToDelete = null;
    this.isDeleteTakeoffDialogVisible = false;
  }

  deleteTakeoff() {
    const deleteTakeoff = <any>{
      itemId: this.takeoffIdToDelete,
      itemDescription: null,
      annotationGroupIdToDelete: this.annotationGroupIdToDelete,
    };

    if (this.takeoffIdsToDelete != null && this.takeoffIdsToDelete.length > 0) {
      deleteTakeoff.takeoffIdsToDelete = this.takeoffIdsToDelete;
    }

    this.canvasAnnotationsDeleted.emit(deleteTakeoff);
    this.takeoffIdToDelete = null;
    this.takeoffIdsToDelete = [];
    this.annotationGroupIdToDelete = null;

    this.hideDeleteTakeoffDialog();
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.cancelMerge();
    this.cancelSplit();
  }

  onAutoTakeoffReviewCancelled(): void {
    this.closedAutoTakeOffReviewSnackbarForDrawing.next(this.activeDrawing.id);
  }

  onAutoTakeoffReviewOpened(): void {
    this.isAutoCountPanelOpen = true;
    this.closedAutoTakeOffReviewSnackbarForDrawing.next(this.activeDrawing.id);
  }

  onAutoCountPanelCancelled(): void {
    this.isAutoCountPanelOpen = false;
  }

  onDrawingComparePanelCancelled(toolbarClicked: boolean = false): void {
    this.isDrawingComparePanelOpen = false;
    if (!toolbarClicked) {
      const command = { ...this.toolsProvider.drawingCompare };
      command.commandArgs = false;
      this.processCommand(command);
    }
  }

  private prepareAutoRenameCancelled(): void {
    this.autoRenameFacade.autoRenameCancelled$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.resetActiveTool();
      this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(false);
    });
  }

  private prepareAutoRenameCompleted(): void {
    this.autoRenameFacade.autoRenameCompleted$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.sharedGraphicalTakeoffFacade.toggleRenameCurrentDrawingForm(false);
      this.drawingsFacade.loadAll(this.selectedEstimateId);
    });
  }

  private prepareAutoRenameSnapshotAreaSelected(): void {
    this.autoRenameFacade.snapshotAreaSelected$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.activateAutoRenameDrawingTool();
    });
  }

  private prepareAutoRenameSnapshotSelectionCancelled(): void {
    this.autoRenameFacade.snapshotSelectionCancelled$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.resetActiveTool();
    });
  }

  private cancelAutoRename(): void {
    this.resetActiveTool();
    this.autoRenameFacade.autoRenameCancelled();
  }

  private toggleAutoCountPanel() {
    this.isAutoCountPanelOpen = !this.isAutoCountPanelOpen;
  }

  private toggleDebugToolsPanel() {
    this.isDebugToolsPanelOpen = !this.isDebugToolsPanelOpen;
  }

  activateAutoCountTool(secondarySearchArea?: SecondarySearchArea): void {
    const autoCountSearchTool = this.toolsProvider.autoCountSearch;
    if (secondarySearchArea) {
      autoCountSearchTool.tool.secondarySearchArea = secondarySearchArea;
    }
    this.processCommand(autoCountSearchTool);
  }

  activateAutoRenameDrawingTool(): void {
    const autoRenameDrawingTool = this.toolsProvider.autoRenameDrawing;
    this.processCommand(autoRenameDrawingTool);
  }

  activateMultiPageRun(runInfo: MultiPageRunInfo): void {
    this.activeCanvasService.setMultiPageRunInfo(runInfo);
    if (!this.showDrawingsPanel) {
      this.drawingTab.toggleMenu();
    }
  }

  onMultiPageRunCancelled(): void {
    this.canvasManager.cancelRun(false);
  }

  private onMultiPageRunEnded(): void {
    this.activeCanvasService.clearMultiPageRunInfo();
  }

  onAutoCountSnackbarCancelled(): void {
    if (this.activeCanvasService.isSecondarySearchAreaInProgress) {
      this.snackbarService.autoCountDrawSecondaryConfig = null;
      this.showAutoCountSearchResultPopup(this.selectedSearchId);
    } else {
      this.snackbarService.autoCountDrawConfig = null;
      this.isAutoCountPanelOpen = true;
      this.resetActiveTool();
    }
  }

  private resetActiveTool() {
    this.canvasManager.resetActiveTool();
  }

  onMergeModeActivated(): void {
    this.snackbarService.toggleAnnotationMerge(true);
  }

  onMergeModeCancelled(): void {
    this.cancelMerge();
  }

  cancelMerge() {
    this.snackbarService.toggleAnnotationMerge(false);
    this.canvasManager.cancelMerge();
  }

  onSplitModeActivated(): void {
    this.snackbarService.toggleAnnotationSplit(true);
  }

  onSplitModeCancelled(): void {
    this.cancelSplit();
  }

  cancelSplit() {
    this.snackbarService.toggleAnnotationSplit(false);
    this.canvasManager.cancelSplit();
  }

  private openStyleSelector() {
    this.mainToolbar.openStyleSelector();
  }

  private openLayerSelector() {
    this.mainToolbar.openLayerSelector();
  }

  private downloadActiveDrawing() {
    const annotationsInActiveDrawing = this.activeCanvasService.hideAnnotations
      ? undefined
      : this.filteredAnnotationGroups;

    this.exportService
      .exportDrawingWithAnnotations(this.activeDrawing.id, annotationsInActiveDrawing)
      .then(() => {
        this.toastService.success(this.translocoService.translate('drawings.drawingExportSuccess'));
      })
      .catch((err) => {
        this.toastService.error(this.translocoService.translate('drawings.drawingExportError'));
      });
  }

  toggleAdderMode(state: boolean): void {
    this.isInAdderMode = state;
  }

  toggleAdderElevationPane(state: boolean): void {
    this.showAdderElevationPane = state;
  }

  setElevation(elevation: number): void {
    this.canvasManager.setElevation(elevation);
  }

  checkFiltersInUse() {
    return this.hasVisibleAnnotations ? this.annotationFiltersService.annotationFiltersInUse : false;
  }

  private annotationFilterChange() {
    this.autocountFacade.inReviewOnDrawing$.pipe(take(1)).subscribe((inReviewOnDrawing) => {
      if (inReviewOnDrawing) {
        return;
      }

      this.cancelMerge();
      this.cancelSplit();

      this.filteredAnnotationGroups = this.annotationFiltersService.filterAnnotationGroups(
        this.annotationGroups,
        this.linkedViewService.getTemporaryLinksForDrawing(this.activeDrawing.id)
      );

      const objects = this.filteredAnnotationGroups
        .map((group) => this.annotationSerializer.ungroup(group))
        .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019

      this.activeAnnotations = { objects };
      this.drawingChanged = false;
      this.annotationFiltersInUse = this.checkFiltersInUse();
      this.setCanRotate();
    });
  }

  setCanRotate() {
    this.canRotate = !this.hasVisibleAnnotations && !this.annotationFiltersInUse && !this.activeDrawing.transformMatrix;
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //Unable to remove padding without use of ng-deep (without :host)
    //so I have to set it here to keep change local to component
    const contentElement = e.component.content();
    if (e.element.id === this.autoCountSearchResultPopupId || e.element.id === this.autoCountRepeatSearchPopupId) {
      contentElement.style.padding = '0 16px';

      // see: https://supportcenter.devexpress.com/ticket/details/t228438/it-is-not-possible-to-scroll-the-content-inside-dxpopup-drop-down-window-using-mouse-wheel
      contentElement.onmousewheel = function (e) {
        // only stop propagation on ng option, otherwise scroll view
        // would not be scrollable.
        if (e.target.classList.contains('ng-option')) {
          e.stopPropagation();
        }
      };
    } else if (e.element.id === this.autoCountSearchPatternPopupId) {
      contentElement.style.padding = '0';
      contentElement.parentElement.style.overflow = 'visible';
      // by removing the 'dx-popup-normal' class we remove padding=16px on dx-popup container
      contentElement.parentElement.classList.remove('dx-popup-normal');
      // by removing the 'dx-popup-content-scrollable' class the native scrolling is disabled
      // see HON-23300
      contentElement.classList.remove('dx-popup-content-scrollable');
    }
  }

  onShowAutoCountSearchResult(args: { searchId: string; subSearchId?: string }): void {
    this.showAutoCountSearchResultPopup(args.searchId, args.subSearchId);
  }

  private showAutoCountSearchResultPopup(searchId: string, subSearchId?: string) {
    this.resetActiveTool();
    this.stateService.setSelectedSearchId(subSearchId || searchId);
    this.autoCountSearchResultComponent.init(searchId, subSearchId, this.activeDrawing.rotation);
    this.autoCountReviewOnDrawingPanelComponent.init(searchId, subSearchId, this.activeDrawing.rotation);

    this.autocountFacade.selectedSearch$.pipe(take(1)).subscribe((selectedSearch) => {
      if (selectedSearch.isAutomated) {
        this.autocountFacade.reviewOnDrawing();
      } else {
        this.isAutoCountReviewInGridSubject.next(true);
      }
    });
  }

  onCloseAutoCountSearchResult(): void {
    this.isAutoCountReviewInGridSubject.next(false);
  }

  onCloseAutoCountSearchPattern(searchId: string): void {
    this.isAutoCountSearchPopupShown = false;
    this.isAutoCountSearchPatternVisibleSubject.next(false);

    if (searchId) {
      this.showAutoCountSearchResultPopup(searchId);
    }
  }

  onEditPrimarySearch(): void {
    this.isAutoCountReviewInGridSubject.next(false);
    const searchIdex = this.activeDrawingSearches.findIndex((item) => item.searchId === this.selectedSearchId);
    const searchResult = this.activeDrawingSearches[searchIdex];
    const matches = searchResult.matches.map((match) => ({ ...match }));
    const match = matches.sort((a, b) => (a.confidence < b.confidence ? 1 : a.confidence > b.confidence ? -1 : 0))[0];
    const area: PatternSearchArea = {
      patternHeight: match.height,
      patternWidth: match.width,
      patternX: match.centerX,
      patternY: match.centerY,
    };
    this.autoCountSearchPopupComponent.init(
      this.activeDrawing?.pngPath,
      area,
      this.activeDrawing?.rotation,
      searchResult
    );
    this.isAutoCountSearchPatternVisibleSubject.next(true);
  }

  private setDefaultAddersValue(): void {
    this.adderOrElevationValue = this.canvasSettingsAdderValue;
    this.adderCanvasValue = this.canvasSettingsAdderValue;
  }

  private cancelRun(): void {
    if (!this.linkedViewService.isLinkingInProgress()) {
      this.canvasManager.cancelRun(null);
    }
  }

  onDrawAutoCountResults(e: ResultsToDraw): void {
    this.canvasManager.drawSearchResults(e);
  }

  private updateCounted(countableAnnotations: CountTakeoffAnnotation[]) {
    if (!this.activeDrawingSearches?.some((search) => search.isDone)) {
      return;
    }
    //check if search results belong to the active drawing. It is enough to check the first one
    if (this.activeDrawing?.pngPath !== this.activeDrawingSearches[0].url) {
      return;
    }

    this.stateService.updateCounts(
      this.activeDrawing?.pngPath,
      this.canvasManager.getExistingCounts(countableAnnotations)
    );
  }

  onDrawingSelectedToCompare(e: Drawing) {
    if (e.id) {
      this.revisedDrawingForCompare = e;
    }
  }

  cancelDrawingCompareDialog() {
    this.isDrawingCompareListDialogVisible = false;
    this.revisedDrawingForCompare = undefined;
    this.canvasManager.setDrawingCompareMode(false);
  }

  compareDrawings() {
    if (this.activeDrawing?.scaleId !== this.revisedDrawingForCompare?.scaleId) {
      this.showScaleChangeNotificationPopUp = true;
      return;
    }

    this.startDrawingCompare();
  }

  onScaleChangeNotificationOk(): void {
    this.showScaleChangeNotificationPopUp = false;
    this.startDrawingCompare();
  }

  onScaleChangeNotificationCancelled(): void {
    this.showScaleChangeNotificationPopUp = false;
  }

  startDrawingCompare(): void {
    if (this.activeDrawing && this.revisedDrawingForCompare) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: this.activeDrawing,
        revisedDrawing: this.revisedDrawingForCompare,
      };
      this.activateDrawingCompareMode.emit(drawingCompareConfig);
    }
  }

  onShowRepeatSearch(): void {
    this.resetActiveTool();
    this.setVisibilityForRepeatSearch(true);
  }

  onCloseAutoCountRepeatSearch(): void {
    this.setVisibilityForRepeatSearch(false);
  }

  private setVisibilityForRepeatSearch(isAutoCountRepeatSearchVisible: boolean) {
    this.isAutoCountRepeatSearchVisible = isAutoCountRepeatSearchVisible;
    this.isAutoCountPanelOpen = !isAutoCountRepeatSearchVisible;
  }

  private toggleHoverPanel(event) {
    this.displayHoverPanel = false;
    this.hoverInfo = null;

    if (event.display) {
      this.drawingsFacade.allDrawings$.pipe(take(1)).subscribe((drawings) => {
        let hoverInfo;
        if (event.object.groupType === AnnotationGroupType.linkedView) {
          if (!event.object.linkedView?.linkedViewPartnerDrawingId) {
            return;
          }

          hoverInfo = { linkedView: { ...event.object.linkedView } };
          const drawing = drawings.find((drawing) => drawing.id === hoverInfo.linkedView.linkedViewPartnerDrawingId);
          hoverInfo.linkedView.linkDrawingName = drawing?.name;
        } else {
          hoverInfo = { multiDrawingLink: { ...event.object.multiDrawingLink } };
          const drawing = drawings.find((drawing) => drawing.id === hoverInfo.multiDrawingLink.linkRevisionId);
          hoverInfo.multiDrawingLink.linkDrawingName = drawing?.name;
        }

        this.displayHoverPanel = true;
        this.hoverInfo = hoverInfo;
        this.hoverPanelPosition.left = event.coords.x + 'px';
        this.hoverPanelPosition.top = event.coords.y + 'px';
      });
    }
  }

  onHoverPanelEvent(data) {
    switch (data.linkType) {
      case LinkType.MultiDrawingLink:
        this.changeDrawing(data.drawingId);
        break;

      case LinkType.LinkedViewLink:
        this.onNavigateToLinkedView(data);
        break;
    }
  }

  onNavigateToLinkedView(link) {
    this.canvasManager.setDrawingView(link.drawingId, link.viewport);
  }

  changeDrawing(drawingId) {
    this.drawingsFacade.allDrawings$.pipe(take(1)).subscribe((drawings) => {
      const drawing = drawings.find((drawing) => drawing.id === drawingId);
      if (drawing) {
        this.displayHoverPanel = false;
        this.hoverInfo = null;
        this.onSelectedDrawingChanged(drawing);
      }
    });
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog();
  }

  onCancelCurrentTakeoff() {
    this.cancelCurrentTakeoff.emit();
  }

  private buildMeasurementReportRequestObject() {
    let layersIdsNames = Object.assign({}, ...this.layers.map((x) => ({ [x.id]: x.nodeName })));
    let drawingsInfo = Object.assign(
      {},
      ...this.allDrawings.map((x) => ({ [x.id]: { name: x.name, unitOfMeasure: x.scale?.drawingUoM?.name } }))
    );

    const measurementReportRequestObject: MeasurementReportRequest = {
      estimateId: this.selectedEstimateId,
      drawings: drawingsInfo,
      layers: layersIdsNames,
    };
    return measurementReportRequestObject;
  }

  onShown() {
    this.isAutoCountSearchPopupShown = true;
  }
}
