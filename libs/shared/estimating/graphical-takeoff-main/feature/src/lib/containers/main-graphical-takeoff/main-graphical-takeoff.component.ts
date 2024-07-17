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
  effect,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import {
  AdderElevationPaneComponent,
  AnnotationFiltersService,
  CreateWorkspacePopupComponent,
  ScalesService,
} from '@hcworkspace/shared/estimating/annotations/feature';
import {
  AnnotationGroup,
  AnnotationGroupType,
  DetachedMessage,
  DrawingCompareConfig,
  MeasurementReportRequest,
  defaultKnownLength,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AnnotationSerializer } from '@hcworkspace/shared/estimating/annotations/util';
import { AutoRenameApi } from '@hcworkspace/shared/estimating/auto-rename/api';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountFacade } from '@hcworkspace/shared/estimating/autocount/data-access';
import {
  AutocountContextType,
  MatchSelection,
  PatternSearchArea,
} from '@hcworkspace/shared/estimating/autocount/model';
import { SavedOverlaysService } from '@hcworkspace/shared/estimating/drawing-compare/feature';
import { NOT_SET_SCALE_ID, Scale, ScaleType, UnitOfMeasure } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing, DrawingOverlay } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem, SubJob } from '@hcworkspace/shared/estimating/estimates/model';
import { flags } from '@hcworkspace/shared/estimating/graphical-takeoff-main/flags';
import { SharedGraphicalTakeoffApi } from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  ActiveCanvasService,
  CanvasManager,
  ObjectsSelectedCallbackData,
  SaveWorkspaceCallbackData,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasCallbackHandler,
  CanvasComponent,
  CanvasNavigationToolbarComponent,
  DataHandlerOptions,
  DrawingCanvasSnackbarService,
  ExportService,
  LinkedViewService,
  MainGraphicalTakeoffToolbarComponent,
  QuantityEventData,
  RenameDrawingComponent,
  ToolsProvider,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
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
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { LicenseApi } from '@hcworkspace/shared/platform/mep-license/api';
import { SnackbarConfig } from '@hcworkspace/shared/user-interface/mep-snackbar';
import { MepToastService } from '@hcworkspace/shared/user-interface/mep-toast';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import { MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, Observable, Subject, combineLatest, firstValueFrom } from 'rxjs';
import { distinctUntilChanged, filter, map, pairwise, take, takeUntil, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';

@Component({
  selector: 'mep-main-graphical-takeoff',
  templateUrl: './main-graphical-takeoff.component.html',
  styleUrls: ['./main-graphical-takeoff.component.scss'],
})
export class MainGraphicalTakeoffComponent implements OnInit, OnDestroy {
  @ViewChild('adderElevationPane') adderElevationPane: AdderElevationPaneComponent;
  @ViewChild('drawingTab') drawingTab: DrawingTabComponent;
  @ViewChild('mainToolbar') mainToolbar: MainGraphicalTakeoffToolbarComponent;
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(CanvasNavigationToolbarComponent) drawingViewToolbarComponent: CanvasNavigationToolbarComponent;
  @ViewChild(CreateWorkspacePopupComponent) createWorkspacePopupComponent: CreateWorkspacePopupComponent;
  @ViewChild(RenameDrawingComponent) renameDrawingComponent: RenameDrawingComponent;

  @ContentChild('actionBarTemplate') actionBarTemplate: TemplateRef<any>;

  @Input() customAnnotationPropertiesPanel: TemplateRef<any>;
  @Input() hasBottomPanel: boolean;
  @Input() isAnnotationPropertiesVisible: boolean = true;
  @Input() isCanvasToolbarDisabled: boolean = false; // TODO: not used atm, should be turned into an observable to be combined for graphicalTakeoffToolsDisabled$
  @Input() takeoffIdToSelect: BehaviorSubject<string>;

  @Output() activateDrawingCompareMode: EventEmitter<DrawingCompareConfig> = new EventEmitter<any>();
  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasAnnotationsDeleted: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasCallback = new EventEmitter<{ name: CANVAS_CALLBACK_NAME; data?: any }>();
  @Output() canvasLineItemAnnotationsUpdated = new EventEmitter<{
    annotationGroup: AnnotationGroup;
    countedCount: number;
    countedLength: number;
    idsToDelete?: string[];
  }>();
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();

  readonly unsubscribe = new Subject<void>();

  readonly activeDrawing$ = this.drawingsApi.selectedDrawing$;
  private readonly isDigitalDrawingLoaded$ = combineLatest([
    this.activeDrawing$,
    this.activeCanvasService.loadedDrawingId$,
  ]).pipe(
    map(([selectedDrawing, loadedDrawingId]) => {
      return selectedDrawing && selectedDrawing.isDigitalDrawing && selectedDrawing.id === loadedDrawingId;
    })
  );
  activeDrawing: Drawing = null;
  allDrawings: Drawing[];
  allActiveAndInactiveDrawings: Drawing[];
  showDrawingsPanel = false;

  canRotate$ = combineLatest([
    this.annotationsFacade.annotationGroups$,
    this.activeDrawing$,
    this.drawingViewsApi.allViews$,
  ]).pipe(
    map(([annotationGroups, activeDrawing, drawingViews]) => {
      return Boolean(
        !annotationGroups.length &&
          activeDrawing &&
          !activeDrawing.transformMatrix &&
          !drawingViews.some((view) => view.drawingId === this.activeDrawing.id)
      );
    })
  );

  isDrawingCompareListDialogVisible = false;
  revisedDrawingForCompare: Drawing;

  readonly multipleAnnotationGroupsSelectedConfig$: Observable<SnackbarConfig> =
    this.annotationsFacade.selectedAnnotationGroups$.pipe(
      map((selectedAnnotationGroups) => selectedAnnotationGroups.length),
      distinctUntilChanged(),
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
  readonly isAnnotationPropertiesOpen$ = this.annotationsFacade.isAnnotationDetailsPanelOpen$;
  annotationGroupIdToDelete: string = null;
  /**
   * All annotation groups on the current drawing and (if applicable) the current sub-job.
   */
  readonly annotationGroups$ = combineLatest([
    this.annotationsFacade.annotationGroups$,
    this.estimatesApi.selectedSubJob$,
  ]).pipe(
    map(([annotationGroups, selectedSubJob]) =>
      selectedSubJob
        ? annotationGroups.filter((annotationGroup) => annotationGroup.subJobId === selectedSubJob.id)
        : annotationGroups
    )
  );
  annotationGroups: AnnotationGroup[];
  readonly filteredAnnotationGroups$ = combineLatest([
    this.annotationGroups$,
    this.annotationFiltersService.baseFilters$, // baseFilters included in combine so that we call `filterAnnotationGroups` when it changes; TODO: filtering logic feels like it should be somewhere in the annotations data-access lib
    this.activeDrawing$,
    this.autocountFacade.activeContextRequiresCanvas$,
  ]).pipe(
    map(([annotationGroups, _baseFilters, activeDrawing, autocountContextRequiresCanvas]) => {
      let filteredAnnotationGroups = this.annotationFiltersService.filterAnnotationGroups(
        annotationGroups,
        this.linkedViewService.getTemporaryLinksForDrawing(activeDrawing?.id)
      );

      if (autocountContextRequiresCanvas) {
        filteredAnnotationGroups = annotationGroups.filter((group) => {
          const groupType = group.annotations[0].groupType;
          return (
            groupType === AnnotationGroupType.rectangularWorkspace || groupType === AnnotationGroupType.polygonWorkspace
          );
        });
      }

      return filteredAnnotationGroups;
    })
  );
  readonly activeAnnotations$ = this.filteredAnnotationGroups$.pipe(
    map((annotationGroups) => {
      return annotationGroups
        .map((group) => this.annotationSerializer.ungroup(group))
        .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019
    })
  );
  readonly hasVisibleAnnotations$ = this.activeAnnotations$.pipe(
    map((activeAnnotations) => activeAnnotations.some((annotation) => annotation.hidden !== true))
  );

  isDeleteTakeoffDialogVisible = false;
  takeoffIdToDelete: string = null;
  takeoffIdsToDelete: string[] = [];

  readonly activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  activeCommand: CanvasCommand = null;
  activeCanvasToolName: string;

  readonly isMultiPageRunInProgress$ = this.activeCanvasService.isMultiPageRunInProgress$;
  isMultiPageRunDrawingChanged = false;

  readonly scales$ = combineLatest([
    this.annotationsFacade.annotationGroups$,
    this.scalesService.scales$,
    this.activeDrawing$,
    this.activeCanvasService.isMultiPageRunInProgress$,
  ]).pipe(
    map(([annotations, scales, drawing, isMultiPageRun]) => {
      if ((annotations.length > 0 && drawing?.scale?.scaleType !== ScaleType.NoScale) || isMultiPageRun) {
        return scales.filter((x) => x.scaleType !== ScaleType.NoScale);
      }
      return scales;
    })
  );
  currentScale = null;
  scaleMultiplier = null;
  isScaleSet = false;
  showScaleChangeNotificationPopUp = false;
  knownLength = defaultKnownLength;
  isMetric = defaultKnownLength.uom.isMetric;
  isCalibratePaneVisible = false;
  pendingWorkspaceCalibration: SaveWorkspaceCallbackData = null;
  calculatedScale: any;

  layers: LayerNode[];
  annotationLayers: LayerNode[] = [];

  readonly isCreateStylePopupVisible$ = this.stylesFacade.activePopupType$.pipe(
    map((activePopupType) => activePopupType === PopupType.CreateStyleDialog)
  );
  readonly isStyleSaving$ = this.stylesFacade.isStyleSaving$;
  readonly isMigratingCompanyStylesInProgress$ = this.sharedGraphicalTakeoffApi.isMigratingCompanyStylesInProgress$;
  styleLevel: StyleLevel = StyleLevel.Job;

  selectedEstimateId: string = null;
  selectedEstimateName: string = null;
  private selectedSubJob: SubJob;

  userId: string = null;
  userName: string = null;
  defaultUserSettings;

  leftCanvasPanelTitleText: string;
  showViewsPanel = false;
  showFiltersPanel = false;

  isDebugToolsPanelOpen = false;

  isDrawingComparePanelOpen = false;
  currentDrawingOverlay: DrawingOverlay = null;

  readonly enableAddersElevation$ = this.licenseApi.getFeatureFlagStatus(flags.TruEst_LC_AddersElevation);
  readonly selectedAddersElevation$ =
    this.annotationsFacade.selectedAnnotationsAdderElevation$.pipe(distinctUntilChanged());
  adderCanvasValue = 0;
  adderElevationMode = '';
  adderOrElevationValue? = 0;
  canvasSettingsAdderValue = 0;
  isAddersAndElevationsEnabled = false;
  isInAdderMode = false;
  showAdderElevationPane = false;

  isIsometric = false;
  isIsoQuantityHandled = true;
  previousAnnotationQuantity = 0;
  quantityEventData: QuantityEventData;

  readonly renameCurrentDrawingToolId = this.toolsProvider.renameCurrentDrawing.id;
  showRenameCurrentDrawingForm = false;
  showManualRenameDrawing = false;
  showAutoRenameDrawingPanel = false;
  isRenameDrawingActive = false;

  readonly takeoffEditingDisabled$ = this.activeCanvasService.takeoffEditingDisabled$;
  readonly showPointText$ = this.annotationsFacade.selectedCircleAnnotations$.pipe(
    map((value) => value.length !== 0),
    distinctUntilChanged()
  );
  readonly navigationToolsDisabled$ = this.isDigitalDrawingLoaded$.pipe(map((loaded) => !loaded));
  readonly graphicalTakeoffToolsDisabled$ = combineLatest([
    this.isDigitalDrawingLoaded$,
    this.autocountFacade.activeContext$,
  ]).pipe(
    map(([isDigitalDrawingLoaded, autocountContext]) => {
      return (
        !isDigitalDrawingLoaded ||
        autocountContext.type === AutocountContextType.ReviewingOnDrawing ||
        autocountContext.type === AutocountContextType.AddingMissedSymbols
      );
    })
  );

  readonly AutocountContextType = AutocountContextType;
  readonly autocountContextType$ = this.autocountFacade.activeContext$.pipe(map((context) => context.type));

  displayHoverPanel = false;
  hoverInfo = null;
  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible',
  };

  readonly isMeasurementReportInProgress$ = this.annotationsFacade.isMeasurementReportInProgress$;

  isOpenAddImage = false;

  constructor(
    private activeCanvasService: ActiveCanvasService,
    private annotationFiltersService: AnnotationFiltersService,
    private annotationLayersApi: AnnotationLayersApi,
    private annotationsApi: AnnotationsApi,
    private annotationSerializer: AnnotationSerializer,
    private authenticateApi: AuthenticateApi,
    private autocountApi: AutocountApi,
    private autocountFacade: AutocountFacade, // TODO: AutocountApi
    private autoRenameApi: AutoRenameApi,
    private canvasCallbackHandler: CanvasCallbackHandler,
    private canvasManager: CanvasManager,
    private drawingsApi: DrawingsApi,
    private estimatesApi: EstimatesApi,
    private exportService: ExportService,
    private licenseApi: LicenseApi,
    private linkedViewService: LinkedViewService,
    private multiWindowService: MultiWindowService,
    private savedOverlaysService: SavedOverlaysService,
    private scalesService: ScalesService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private stateService: StateService,
    private stylesFacade: StylesFacade,
    private symbolPointsFacade: SymbolPointsFacade,
    private toastService: MepToastService,
    private toolsProvider: ToolsProvider,
    private translocoService: TranslocoService,
    public annotationsFacade: AnnotationsFacade,
    public snackbarService: DrawingCanvasSnackbarService,
    private drawingViewsApi: DrawingViewsApi
  ) {
    effect(() => {
      const context = this.symbolPointsFacade.activeContext();

      // making use of untracked because handler may dispatch ngrx actions, leading to "Writing to signals is not allowed" errors
      untracked(() => {
        this.handleSymbolPointContextChange(context);
      });
    });

    this.updateAnnotationFilterCategories();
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
    this.licenseApi
      .getFeatureFlagStatus(flags.TruEst_LC_AddersElevation)
      .pipe(take(1))
      .subscribe((featureFlag) => (this.isAddersAndElevationsEnabled = featureFlag));

    this.startSubscriptions();

    this.drawingsApi.allActiveDrawings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((allDrawings) => (this.allDrawings = allDrawings));

    this.drawingsApi.allActiveAndInactiveDrawings$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((allActiveAndInactiveDrawings) => {
        this.allActiveAndInactiveDrawings = allActiveAndInactiveDrawings;
      });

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
        filter((takeoffId) => Boolean(takeoffId))
      )
      .subscribe((takeoffId) => {
        this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds([takeoffId]);
      });

    this.defaultUserSettings = this.getDefaultUserSettings();
    this.prepareAutoRenameCancelled();
    this.prepareAutoRenameCompleted();
    this.sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm(false);

    this.drawingViewsApi.loadViewsForEstimate(this.selectedEstimateId);
  }

  ngAfterViewInit(): void {
    this.openScaleSelectMenu();
  }

  onLinkedViewNextBtnClicked() {
    this.canvasManager.resumeActiveTool();
  }

  onLinkedViewCancelled() {
    this.linkedViewService.resetTemporaryLinkedViews();
    this.cancelRun();
    this.snackbarService.toggleLinkedViewFirst(false);
    this.snackbarService.toggleLinkedViewSecond(false);
  }

  private startSubscriptions() {
    this.streamActiveCanvasCommand();
    this.streamActiveScale();

    this.annotationLayersApi.layers$.pipe(takeUntil(this.unsubscribe)).subscribe((layers) => {
      this.layers = layers;
    });

    this.activeDrawing$
      .pipe(
        takeUntil(this.unsubscribe),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        const previousDrawing = this.activeDrawing;
        this.activeDrawing = drawing;

        // selectedDrawing$ emits also if one or more properties changed for the same drawing
        const drawingChanged = previousDrawing?.id !== this.activeDrawing.id;

        let shouldCancelRun = false;

        if (!this.activeCanvasService.isMultiPageRunInProgress) {
          if (drawingChanged) {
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

        if (drawingChanged) {
          this.resetAnnotations(this.activeDrawing.id);
        }

        this.isScaleSet = !!this.activeDrawing.scaleId && this.activeDrawing.scaleId !== NOT_SET_SCALE_ID;
        this.isIsometric = !!this.activeDrawing.scaleId && this.activeDrawing.scale?.scaleType === ScaleType.NoScale;

        if (!this.activeDrawing.isDigitalDrawing) {
          this.closeLeftCanvasPanel();
        }
      });

    this.estimatesApi.selectedEstimateId$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.authenticateApi.userName$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((userName) => (this.userName = userName));
    this.authenticateApi.userId$?.pipe(takeUntil(this.unsubscribe)).subscribe((userId) => (this.userId = userId));

    //scale may be null for the first time.
    this.drawingsApi.activeDrawingScale$
      ?.pipe(takeUntil(this.unsubscribe))
      .subscribe((scale) => (this.currentScale = scale));

    this.estimatesApi.selectedSubJob$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((selectedSubJob) => (this.selectedSubJob = selectedSubJob));

    this.annotationGroups$.pipe(takeUntil(this.unsubscribe)).subscribe((annotationGroups) => {
      this.annotationGroups = annotationGroups;
    });

    this.activeAnnotations$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.cancelMerge();
      this.cancelSplit();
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

    combineLatest([this.stateService.canvasSettings$, this.annotationsApi.currentAdderOrElevationValue$])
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

    this.handleSymbolPointToolCancelled();

    combineLatest([this.activeDrawing$, this.activeCanvasService.currentMultiPageRunInfo$])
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

    this.linkedViewService.linkingProgress$?.pipe(takeUntil(this.unsubscribe)).subscribe((linkingProgress) => {
      this.snackbarService.toggleLinkedViewFirst(linkingProgress === LinkedViewStep.started);
      this.snackbarService.toggleLinkedViewSecond(linkingProgress === LinkedViewStep.firstLinkAdded);
    });

    this.sharedGraphicalTakeoffApi.showRenameCurrentDrawingForm$
      .pipe(takeUntil(this.unsubscribe))
      .subscribe((showRenameDrawingWindow) => {
        this.showRenameCurrentDrawingForm = showRenameDrawingWindow;
      });

    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.selectedEstimateName = selectedEstimate.name;
      this.isMetric = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
      this.knownLength = {
        ...this.knownLength,
        uom: this.getUnitOfMeasureForKnownLength(this.isMetric),
      };
    });

    combineLatest([this.estimatesApi.selectedEstimate$, this.stylesFacade.jobStyles$])
      .pipe(
        take(1),
        filter(([, jobStyles]) => jobStyles.length === 0)
      )
      .subscribe(([selectedEstimate]) => {
        this.stylesFacade.loadJobStyles(selectedEstimate.id, selectedEstimate.industry);
      });
  }

  private handleSymbolPointToolCancelled() {
    this.activeCanvasService.activeTool$
      .pipe(
        pairwise(),
        filter(
          ([previousCanvasTool, activeCanvasTool]) =>
            previousCanvasTool?.source === this.toolsProvider.customSymbolPoint.id &&
            activeCanvasTool?.source !== this.toolsProvider.customSymbolPoint.id
        ),
        takeUntil(this.unsubscribe)
      )
      .subscribe(() => {
        if (this.symbolPointsFacade.activeContext().type === SymbolPointContextType.drawing) {
          this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
        }
      });
  }

  private handleSymbolPointContextChange(context: SymbolPointContext) {
    this.canvasManager.cancelRun(false);
    this.snackbarService.toggleManageSymbolPoints(false);

    switch (context.type) {
      case SymbolPointContextType.drawing: {
        this.snackbarService.toggleManageSymbolPoints(true);
        this.processCommand(this.toolsProvider.customSymbolPoint);
        break;
      }
      case SymbolPointContextType.defining:
        break;
      case SymbolPointContextType.none:
        break;
    }
  }

  private updateAnnotationFilterCategories() {
    let lastDrawingId: string;
    combineLatest([this.annotationGroups$, this.annotationLayersApi.layers$])
      .pipe(takeUntilDestroyed())
      .subscribe(([annotationGroups, layers]) => {
        const currentDrawingId = annotationGroups?.[0]?.drawingId;
        const drawingChanged = lastDrawingId !== currentDrawingId;
        lastDrawingId = currentDrawingId;

        this.annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, drawingChanged);
      });

    //it is possible to not have transloco loaded and in this case annotation types are not translated.
    //call one more time updateAnnotationFilterCategories to be sure that annotation type filters are translated
    this.translocoService.events$
      .pipe(
        filter((event) => event.type === 'translationLoadSuccess' && event.payload.scope === 'sharedAnnotations'),
        take(1),
        withLatestFrom(this.annotationGroups$, this.annotationLayersApi.layers$)
      )
      .subscribe(([_, annotationGroups, layers]) => {
        this.annotationFiltersService.updateAnnotationFilterCategories(annotationGroups, layers, true);
      });
  }

  streamActiveScale() {
    this.drawingsApi.activeDrawingScale$.pipe(takeUntil(this.unsubscribe)).subscribe((activeScale) => {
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

    this.annotationsApi.updateCurrentAdderOrElevationValue(value);
  }

  /*Fires when the drawing is changed from the drawings tab.
    1. When the selected drawing is 'No Drawing' then the canvas toolbar is disabled and HCUI should enable the takeoff toolbar but not expand it
    2. When the scale is not set on the selected drawing and it isn't a 'No Drawing' then it should open the scale selector
  */
  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingsApi.selectDrawing(selectedDrawing.id);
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
  readonly isIsometricDrawingWithAnnotation$ = combineLatest([this.activeDrawing$, this.annotationGroups$]).pipe(
    map(([activeDrawing, annotationGroups]) => {
      const isIsometric = activeDrawing?.scale?.scaleType === ScaleType.NoScale;
      return isIsometric && annotationGroups.length > 0;
    })
  );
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
      this.autoRenameApi.cancelAutoRename();
      this.sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm(!this.showRenameCurrentDrawingForm);
      return;
    }

    if (command.command === COMMAND.manualRenameCurrentDrawing) {
      this.isRenameDrawingActive = !command.state;
      this.sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm(true);
      this.showManualRenameDrawing = true;

      /* Keyboard shortcut not selecting input test as selecting manual rename from menu by clicking rename icon.
         This is the workaround to select input text box. */
      setTimeout(() => {
        this.renameDrawingComponent.selectInputText();
      }, 550);
      return;
    }

    if (command.command === COMMAND.addImage) {
      this.isOpenAddImage = true;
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

    if (
      command.command === COMMAND.toggleAddersAndElevations &&
      this.activeCanvasToolName === 'connectedLine' &&
      this.isAddersAndElevationsEnabled &&
      !this.isIsometric
    ) {
      this.handleAddersAndElevations();
      return;
    }

    //TODO: this will go away when we refactor tools as described in HON-25756
    if (command.id === this.toolsProvider.autoCountSearch.id) {
      if (this.activeCanvasService.activeTool?.source === this.toolsProvider.autoCountSearch.id) {
        this.autocountFacade.closeContext();
      } else {
        // If a new primary search was initiated with the keyboard shortcut we still go via the autocount facade to set
        // the appropriate context. The actual tool will be activated as a result of the context change.
        this.autocountFacade.drawPrimarySearch();
      }
      return;
    }

    if (command.category === TOOL_CATEGORY.annotations) {
      this.cancelMerge();
      this.cancelSplit();
    }

    if (command.tool?.name === AnnotationGroupType.linkedView) {
      this.linkedViewService.beginLinkingViews();
    }

    this.processCommand(command);

    if (command.id === 'canvasDrawingCompare' && !command.state) {
      this.isDrawingComparePanelOpen = true;
    }
  }

  showDrawingCompareDrawingListDialog() {
    this.drawingsApi.getDrawingsWithAnnotations(this.selectedEstimateId);

    this.drawingsApi.isLoadDrawingsWithAnnotationsSuccess$
      .pipe(
        filter((isSuccess) => isSuccess),
        take(1)
      )
      .subscribe(() => {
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
        this.autoRenameApi.startAutoRename({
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

  onFilterSelected(show: boolean) {
    if (!show) {
      this.closeLeftCanvasPanel();
      return;
    }

    this.resetLeftCanvasPanel();

    this.showFiltersPanel = true;
    this.leftCanvasPanelTitleText = this.translocoService.translate('sharedAnnotations.filters.annotationFilters');
  }

  onViewsSelected(show: boolean) {
    if (!show) {
      this.closeLeftCanvasPanel();
      return;
    }

    this.resetLeftCanvasPanel();

    this.showViewsPanel = true;
    this.leftCanvasPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
  }

  onDrawingsSelected(show: boolean) {
    if (!show) {
      this.closeLeftCanvasPanel();
      return;
    }

    this.resetLeftCanvasPanel();

    this.showDrawingsPanel = true;
    this.leftCanvasPanelTitleText = this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings');
  }

  closeLeftCanvasPanel() {
    this.resetLeftCanvasPanel();
    this.drawingViewToolbarComponent?.deselectFiltersAndViews();
  }

  private resetLeftCanvasPanel() {
    this.showFiltersPanel = false;
    this.showViewsPanel = false;
    this.showDrawingsPanel = false;
    this.isDebugToolsPanelOpen = false;

    this.leftCanvasPanelTitleText = undefined;
  }

  //canvas toolbar related
  //Emits when the scale is changed on the canvas-toolbar.
  onScaleChanged = (scaleData) => {
    this.drawingsApi.setScaleOnDrawing(scaleData.newScale, this.activeDrawing);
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
    this.drawingsApi.saveCalibratedDrawingScale(this.calculatedScale);
    this.scaleMultiplier = this.calculateScaleMultiplierRatio(this.calculatedScale, this.currentScale);
    this.drawingsApi.setScaleOnDrawing(this.calculatedScale, this.activeDrawing);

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
        this.annotationsFacade.setSelectedAnnotations(data.selectedAnnotationIds, data.isExternal);
        break;
      }
      case CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback:
        this.autocountFacade.toggleListingResults();
        break;
      case CANVAS_CALLBACK_NAME.toggleDebugToolsCallback:
        this.toggleDebugToolsPanel();
        break;
      case CANVAS_CALLBACK_NAME.selectionClearedCallBack:
        this.annotationsFacade.clearSelectedAnnotations();
        break;
      case CANVAS_CALLBACK_NAME.patternSearchAreaCallBack:
        const patternSearchArea = event.data as PatternSearchArea;
        switch (event.data.source) {
          case this.toolsProvider.autoCountSearch.id: {
            if (patternSearchArea.secondarySearchArea) {
              this.autocountFacade.defineSecondarySearch(patternSearchArea);
            } else {
              this.autocountFacade.definePrimarySearch(patternSearchArea);
            }
            break;
          }
          case this.toolsProvider.autoRenameDrawing.id: {
            this.autoRenameApi.snapshotTaken(patternSearchArea);
            break;
          }
          case this.toolsProvider.customSymbolPoint.id: {
            this.setSymbolPointContextToDefining(patternSearchArea);
            break;
          }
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
      this.activeCanvasService.isMultiPageRunInProgress &&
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

    this.autocountApi.updateSelectedMatches(matchSelections);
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

  private getDefaultUserSettings() {
    return {
      userId: this.userId,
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

  onDrawingComparePanelCancelled(toolbarClicked: boolean = false): void {
    this.isDrawingComparePanelOpen = false;
    if (!toolbarClicked) {
      const command = { ...this.toolsProvider.drawingCompare };
      command.commandArgs = false;
      this.processCommand(command);
    }
  }

  private prepareAutoRenameCancelled(): void {
    this.autoRenameApi.autoRenameCancelled$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm(false);
    });
  }

  private prepareAutoRenameCompleted(): void {
    this.autoRenameApi.autoRenameCompleted$.pipe(takeUntil(this.unsubscribe)).subscribe(() => {
      this.sharedGraphicalTakeoffApi.toggleRenameCurrentDrawingForm(false);
      this.drawingsApi.loadAll(this.selectedEstimateId);
    });
  }

  private toggleDebugToolsPanel() {
    const show = !this.isDebugToolsPanelOpen;

    this.closeLeftCanvasPanel();

    if (show) {
      this.isDebugToolsPanelOpen = true;
      this.leftCanvasPanelTitleText = 'Debug';
    }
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

  private async downloadActiveDrawing() {
    const annotationsInActiveDrawing = this.activeCanvasService.hideAnnotations
      ? undefined
      : await firstValueFrom(this.filteredAnnotationGroups$);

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

  private setDefaultAddersValue(): void {
    this.adderOrElevationValue = this.canvasSettingsAdderValue;
    this.adderCanvasValue = this.canvasSettingsAdderValue;
  }

  private cancelRun(): void {
    if (!this.linkedViewService.isLinkingInProgress()) {
      this.canvasManager.cancelRun(null);
    }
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
        realignMode: false,
      };
      this.activateDrawingCompareMode.emit(drawingCompareConfig);
    }
  }

  realignDrawings(overlay: DrawingOverlay) {
    const initialDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === overlay.initialDrawingId);
    const revisedDrawing = this.allActiveAndInactiveDrawings.find((drawing) => drawing.id === overlay.revisedDrawingId);

    if (initialDrawing && revisedDrawing) {
      const drawingCompareConfig: DrawingCompareConfig = {
        originalDrawing: initialDrawing,
        revisedDrawing: revisedDrawing,
        realignMode: true,
      };
      this.activateDrawingCompareMode.emit(drawingCompareConfig);
    }
  }

  private toggleHoverPanel(event) {
    this.displayHoverPanel = false;
    this.hoverInfo = null;

    if (event.display) {
      this.drawingsApi.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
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
    this.drawingsApi.allActiveDrawings$.pipe(take(1)).subscribe((drawings) => {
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

  private setSymbolPointContextToDefining(patternSearchArea: PatternSearchArea) {
    const drawing = this.activeDrawing;
    if (!drawing.pngPath) {
      return;
    }

    const supportsPdf = drawing.pdfPath && !drawing.transformMatrix && !drawing.rotation;
    this.symbolPointsFacade.activeContext.set({
      type: SymbolPointContextType.defining,
      area: patternSearchArea,
      sourcePngUrl: drawing.pngPath,
      sourcePdfUrl: supportsPdf ? drawing.pdfPath : undefined,
    });
  }

  onManageSymbolPointsCancelled() {
    this.symbolPointsFacade.activeContext.set({ type: SymbolPointContextType.none });
  }
}
