import { Component, EventEmitter, HostListener, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { Scale, ScaleType } from '@hcworkspace/data-models/estimate-models';
import { AnnotationsFacade } from '@hcworkspace/shared/annotations/data-access';
import {
  ActionType,
  Annotation,
  AnnotationFilterChangeEvent,
  AnnotationFilterState,
  AnnotationGroup,
  AnnotationGroupSaveObject,
  AnnotationUser,
  defaultKnownLength,
  DEFAULT_LAYER,
  DrawingCompareConfig,
  UNKNOWN_USER,
} from '@hcworkspace/shared/annotations/model';
import { AnnotationObjectInfo, AnnotationsConstants, AnnotationSerializer } from '@hcworkspace/shared/annotations/util';
import { AutoCountSearchPopupComponent, AutoCountSearchResultComponent } from '@hcworkspace/shared/estimating/autocount/feature';
import { ResultsToDraw, SearchResult, SecondarySearchArea, SelectedMatch } from '@hcworkspace/shared/estimating/autocount/model';
import { CanvasComponent, ToolsProvider, ToolsService } from '@hcworkspace/shared/canvas-framework/feature';
import {
  CanvasCallback,
  CanvasCommand,
  CANVAS_CALLBACK_NAME,
  COMMAND,
  LinkType,
  MultiPageRunInfo,
  TOOL_CATEGORY,
} from '@hcworkspace/shared/canvas-framework/model';
import {
  ActiveCanvasService,
  CanvasManager,
  DeletePreventedCallbackData,
  SaveWorkspaceCallbackData,
  TOOLS,
} from '@hcworkspace/shared/canvas-framework/util';
import { DrawingsFacade } from '@hcworkspace/shared/drawings/data-access';
import { DrawingTabComponent } from '@hcworkspace/shared/drawings/feature';
import { Drawing } from '@hcworkspace/shared/drawings/model';
import { EstimatesFacade } from '@hcworkspace/shared/estimates/data-access';
import { SubJob } from '@hcworkspace/shared/estimates/model';
import { LayerNode } from '@hcworkspace/shared/layers/data-access';
import { StylesFacade } from '@hcworkspace/shared/styles/data-access';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { Guid } from 'guid-typescript';
import cloneDeep from 'lodash/cloneDeep';
import { BehaviorSubject, combineLatest, Observable, Subject } from 'rxjs';
import { distinctUntilChanged, filter, map, skip, take, takeUntil, takeWhile, withLatestFrom } from 'rxjs/operators';
import { StateService } from '../../application-services/state.service';
import { CanvasToolbarComponent } from '../../components/canvas-toolbar/canvas-toolbar.component';
import { CreateWorkspacePopupComponent } from '../../components/create-workspace-popup/create-workspace-popup.component';
import { DrawingViewToolbarComponent } from '../../components/drawing-view-toolbar/drawing-view-toolbar.component';
import { DrawingFiltersService } from '../../services/drawing-filters.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { NotifyDetachedWindowService } from '../../services/notify-detached-window.service';
import { ScalesService } from '../../services/scales.service';
import { getDefaultScale } from '../../utils/constants/default-scale.model';
import { DrawingCanvasSnackbarService } from '../../services/drawing-canvas-snackbar-service';

@Component({
  selector: 'mep-drawings-canvas-base',
  templateUrl: './drawings-canvas-base.component.html',
  styleUrls: ['./drawings-canvas-base.component.scss'],
})
export class DrawingsCanvasBaseComponent implements OnInit, OnDestroy {
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(CreateWorkspacePopupComponent) createWorkspacePopupComponent: CreateWorkspacePopupComponent;
  @ViewChild(AutoCountSearchPopupComponent) autoCountSearchPopupComponent: AutoCountSearchPopupComponent;
  @ViewChild(AutoCountSearchResultComponent) autoCountSearchResultComponent: AutoCountSearchResultComponent;
  @ViewChild(DrawingViewToolbarComponent) drawingViewToolbarComponent: DrawingViewToolbarComponent;

  readonly unsubscribe = new Subject();
  alive = true;
  activeStyle: any;
  drawings$: Observable<any>;
  activeDrawing$ = this.stateService.selectedDrawing$;
  drawingToDelete = null;
  scales$: Observable<Scale[]>;
  layers: LayerNode[];

  drawingSearchText: BehaviorSubject<string> = new BehaviorSubject('');
  drawingSearchText$ = this.drawingSearchText.asObservable();
  notityDetachedWindow: BehaviorSubject<boolean> = new BehaviorSubject(false);
  notityDetachedWindow$ = this.notityDetachedWindow.asObservable();
  drawingChanged = false;
  isActiveTakeoff: boolean;
  drawingAndScale$: Observable<Drawing>;
  selectedEstimateId = null;
  userId = null;
  activeAnnotations: { objects: any[] } = null;
  tabs = [
    {
      name: 'tab1',
      selected: true,
    },
  ];
  isScaleSet = false;
  isMetric = false;
  activeCommandId: string;
  knownLength = defaultKnownLength;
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
  showViews = false;
  showFilters = false;
  isAutoCountPanelOpen = false;
  isDebugToolsPanelOpen = false;
  annotationFilterState: AnnotationFilterState;
  isInAdderMode = false;
  isAddersAndElevationsEnabled = false;
  annotationFiltersInUse = false;
  showAdderElevationPane = false;
  adderCanvasValue = 0;
  adderOrElevationValue = 0;
  canvasSettingsAdderValue = 0;
  activeTool: string;
  SPACE_BAR = 'Space';
  readonly autoCountSearchResultPopupId = 'autoCountSearchResultPopup';
  readonly autoCountSearchPatternPopupId = 'autoCountSearchPatternPopup';
  readonly autoCountRepeatSearchPopupId = 'autoCountRepeatSearchPopup';
  isIsoQuantityHandled = true;
  isIsometric = false;
  quantityEventData;

  filterAndViewsPanelTitleText: string;

  isCanvasDisabled$ = this.activeCanvasService.isCanvasDisabled$;

  selectedAddersElevation$ = this.annotationsFacade.selectedAnnotationsAdderElevation$.pipe(distinctUntilChanged());
  enableAddersElevation$ = this.stateService.enableAddersElevation$;
  showPointText$ = this.annotationsFacade.selectedCircleAnnotations$.pipe(
    map((value) => value.length !== 0),
    distinctUntilChanged()
  );

  @ViewChild('canvasToolbar') canvasToolbar: CanvasToolbarComponent;
  isMultiPageRunInProgress$ = this.activeCanvasService.multiPageRunInprogress$;
  isMultiPageRunDrawingChanged = false;

  private selectedSearchId: string;
  private activeDrawingSearches: SearchResult[];
  private selectedSubJob: SubJob;

  public selectedScale$: Observable<Scale>;
  public calculatedScale: any;
  @ViewChild('drawingTab') drawingTab: DrawingTabComponent;
  @Output() afterCalibrationComplete: EventEmitter<any> = new EventEmitter<any>();
  @Output() scaleChanged: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasDrawingChanged: EventEmitter<any> = new EventEmitter<any>();

  @Output() canvasCallback = new EventEmitter<{ name: CANVAS_CALLBACK_NAME; data: any }>();
  @Output() canvasAnnotationsUpdated: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasLineItemAnnotationsUpdated: EventEmitter<any> = new EventEmitter<any>();
  @Output() canvasAnnotationsDeleted: EventEmitter<any> = new EventEmitter<any>();
  @Input() selectedItemId: any; // Defines the item id to associate the annotation with.
  @Input() hasBottomPanel: boolean;
  activeRun: any;
  public isDeleteTakeoffDialogVisible = false;
  public takeoffIdToDelete: string = null;
  public takeoffIdsToDelete: string[] = [];
  public annotationGroups: AnnotationGroup[];
  public canvasRefreshEnabled: boolean;
  public annotationUsers: AnnotationUser[] = [];
  public annotationLayers: LayerNode[] = [];
  public adderElevationMode = '';

  isAutoCountSearchResultVisibleSubject: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAutoCountSearchPatternVisibleSubject: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAutoCountSearchResultVisible$ = this.isAutoCountSearchResultVisibleSubject.asObservable();
  isAutoCountSearchPatternVisible$ = this.isAutoCountSearchPatternVisibleSubject.asObservable();
  isAutoCountRepeatSearchVisible = false;
  allCountableAnnotations: Annotation[] = [];

  isAnnotationPanelEnabled$: Observable<boolean>;
  isAnnotationPropertiesOpen: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isAnnotationPropertiesOpen$ = this.isAnnotationPropertiesOpen.asObservable();

  isStylePopupVisible$: Observable<boolean> = this.stylesFacade.isPopupVisible$;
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

  get hasVisibleAnnotations(): boolean {
    return this.activeAnnotations?.objects?.filter((annotation) => annotation.hidden !== true).length > 0;
  }

  @Output() cancelCurrentTakeoff: EventEmitter<any> = new EventEmitter<any>();

  isFeatureQuantityColumn: boolean;
  isLengthCountAssemblies: boolean;

  constructor(
    private annotationSerializer: AnnotationSerializer,
    private drawingFiltersService: DrawingFiltersService,
    public stateService: StateService,
    public annotationsFacade: AnnotationsFacade,
    private toolsService: ToolsService,
    private translocoService: TranslocoService,
    private scalesService: ScalesService,
    private toolsProvider: ToolsProvider,
    private activeCanvasService: ActiveCanvasService,
    private canvasManager: CanvasManager,
    private drawingsFacade: DrawingsFacade,
    private annotationObjectInfo: AnnotationObjectInfo,
    private estimateFacade: EstimatesFacade,
    private toastService: ToastService,
    private stylesFacade: StylesFacade,
    private linkedViewService: LinkedViewService,
    private notifyDetachedWindowService: NotifyDetachedWindowService,
    public snackbarService: DrawingCanvasSnackbarService
  ) {
    this.activeCommand$ = this.annotationsFacade.activeCanvasCommand$;
  }

  @HostListener('window:keyup', ['$event'])
  handleKeyUp(event: KeyboardEvent) {
    if (
      event.code === this.SPACE_BAR &&
      this.activeTool === 'connectedLine' &&
      this.isAddersAndElevationsEnabled &&
      !this.isIsometric
    ) {
      this.handleAddersAndElevations();
    }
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

    this.setDefaultAnnotationFilterState();

    this.startSubscriptions();
    this.defineObservables();

    combineLatest([this.notityDetachedWindow$, this.stateService.enableDetachedWindows$])
      .pipe(takeUntil(this.unsubscribe))
      .subscribe(([notifywindow, enableDetachedwindow]) => {
        if (notifywindow && enableDetachedwindow) {
          this.notifyDetachedWindowService.notifyDetachedWindows();
        }
      });

    this.stateService.featureQuantityColumn$.pipe(take(1)).subscribe((featureQuantityColumn) => {
      this.isFeatureQuantityColumn = featureQuantityColumn;
    });

    this.stateService.featureLengthCountAssemblies$.pipe(take(1)).subscribe((featureLengthCountAssemblies) => {
      this.isLengthCountAssemblies = featureLengthCountAssemblies;
    });

    this.snackbarService.hideAllSnackbars();
  }

  getScalesData() {
    this.scales$ = combineLatest([
      this.annotationsFacade.annotationGroups$,
      this.scalesService.scales$,
      this.stateService.selectedDrawing$,
      this.activeCanvasService.multiPageRunInprogress$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(([annotations, scales, drawing, isMultiPageRun]) => {
        if ((annotations.length > 0 && drawing?.scale?.scaleType !== ScaleType.NoScale) || isMultiPageRun) {
          return scales.filter((x) => x.scaleType !== ScaleType.NoScale);
        }
        return scales;
      })
    );
  }
  defineObservables() {
    // List of drawings for the ng select dropdown
    this.drawings$ = combineLatest([
      this.stateService.selectedDrawing$,
      this.stateService.allDrawings$,
      this.drawingSearchText$,
    ]).pipe(
      map(([selectedDrawing, allDrawings, searchText]) => {
        let sortedFiltered = [];
        if (allDrawings && allDrawings.length > 0) {
          if (searchText === '') {
            sortedFiltered = allDrawings;
          } else {
            sortedFiltered = allDrawings.filter((drawing) =>
              drawing.name.toLowerCase().includes(searchText.toLowerCase())
            );
          }
          // Now manually reorder "No Drawing" to the head/top of the list
          const ndIndex = sortedFiltered.findIndex((drawing) => drawing.order === 1000000);
          if (ndIndex > -1) {
            sortedFiltered.unshift(sortedFiltered[ndIndex]);
            sortedFiltered.splice(ndIndex + 1, 1);
          }
        }
        return sortedFiltered;
      })
    );

    this.selectedScale$ = this.scalesService.selectedScale$;
    this.drawingAndScale$ = combineLatest([this.drawings$, this.stateService.allScales$]).pipe(
      map(([drawings, oldScales]) => {
        return drawings.map((drawing) => {
          if (!drawing.scale && drawing.scaleId !== 'Not Set') {
            const oldScale = oldScales.find((x) => x.id === drawing.scaleId);
            return { ...drawing, scale: oldScale };
          }
          return drawing;
        });
      })
    );
    this.getScalesData();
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

    this.stateService.allScales$.pipe(take(1)).subscribe((data) => {
      this.isMetric = data[0]?.drawingUoM.isMetric;
      this.knownLength.uom = data[0]?.drawingUoM;
    });

    this.stateService.allLayers$.pipe(takeWhile(() => this.alive)).subscribe((layers) => {
      this.layers = layers;
      this.updateAnnotationFilterCategories();
    });

    this.stateService.selectedDrawing$
      .pipe(
        takeWhile(() => this.alive),
        filter((drawing) => !!drawing)
      )
      .subscribe((drawing) => {
        this.removeReviewAnnotations(this.selectedSearchId);

        this.drawingChanged = this.activeDrawing?.id !== drawing.id;
        const scaleChanged =
          this.activeDrawing?.scale !== drawing.scale || this.activeDrawing?.scaleId !== drawing.scaleId;

        this.activeDrawing = drawing;

        if (this.drawingChanged || scaleChanged) {
          if (!this.activeCanvasService.isMultiPageRunInprogress) {
            this.cancelRun();
            console.log('cancels all toasts');
            this.snackbarService.toggleMultiPageRunSelect(false);
            this.snackbarService.toggleMultiPageRunInProgress(false);
            this.snackbarService.toggleMultiPageRunNoScale(false);
          }
          this.resetAnnotations(drawing.id, this.drawingChanged);
        }

        this.isScaleSet = !!drawing.scaleId && drawing.scaleId !== 'Not Set';
        this.isIsometric = !!drawing.scaleId && drawing.scale?.scaleType === ScaleType.NoScale;

        if (this.adderElevationMode === 'Elevation') {
          this.adderOrElevationValue = null;
        }

        this.canvasDrawingChanged.emit({
          drawingId: drawing.id,
          isScaleSet: this.isScaleSet,
          isDigitalDrawing: drawing.isDigitalDrawing,
          drawingName: drawing.name,
        });
      });

    this.stateService.selectedEstimateId$
      ?.pipe(takeWhile(() => this.alive))
      .subscribe((estimateId) => (this.selectedEstimateId = estimateId));

    this.annotationsFacade.takeoffActive$
      ?.pipe(takeWhile(() => this.alive))
      // setTimeout is to prevent "Expression has changed after it was checked" error
      .subscribe((isActive) => setTimeout(() => (this.isActiveTakeoff = isActive)));

    //scale may be null for the first time.
    this.stateService.currentDrawingScale$
      ?.pipe(takeWhile(() => this.alive))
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

        this.updateAnnotationFilterCategories();

        if (this.drawingChanged) {
          this.setDefaultAnnotationFilterState();
        }
        this.onAnnotationFilterChange({ state: this.annotationFilterState });
      });

    this.annotationsFacade.isCanvasRefreshEnabled$
      .pipe(takeWhile(() => this.alive))
      .subscribe((isCanvasRefreshEnabled) => (this.canvasRefreshEnabled = isCanvasRefreshEnabled));

    this.annotationsFacade.isAnnotationScaleUpdated$
      .pipe(
        takeWhile(() => this.alive),
        filter((updateStatus) => !!updateStatus)
      )
      .subscribe((isAnnotationScaleUpdated) => {
        if (this.scaleMultiplier != null && this.activeDrawing?.id !== null) {
          this.scaleChanged.emit({
            activeDrawing: this.activeDrawing,
            scaleMultiplier: this.scaleMultiplier,
          });
        }
      });

    this.isAnnotationPanelEnabled$ = combineLatest([
      this.stateService.featureAnnotationProperties$,
      this.stateService.featureLayers$,
      this.stateService.featureStyles$,
    ]).pipe(
      takeWhile(() => this.alive),
      map(
        ([featureAnnotationProperties, featureLayer, featureStyles]) =>
          featureAnnotationProperties || featureLayer || featureStyles
      )
    );

    this.stateService.canvasSettings$.pipe(takeWhile(() => this.alive)).subscribe((settings) => {
      this.adderElevationMode = settings.verticalLength;
      if (this.adderElevationMode === 'Adder') {
        this.canvasSettingsAdderValue = settings.adderValue;
        this.setDefaultAddersValue();
      }
    });

    this.activeCanvasService.activeTool$.pipe(takeWhile(() => this.alive)).subscribe((activeTool) => {
      this.activeTool = activeTool;

      if (this.activeTool !== 'connectedLine') {
        this.toggleAdderElevationPane(false);
        this.toggleAdderMode(false);
      }

      const isAutoCountTool = activeTool === TOOLS.autoCount;
      this.configAutoCountSnackbar(
        isAutoCountTool,
        this.activeCanvasService.isReviewOnDrawingInProgress,
        this.activeCanvasService.isSecondarySearchAreaInProgress
      );
      if (isAutoCountTool) {
        this.isAutoCountPanelOpen = false;
      }
    });

    this.activeCanvasService.reviewOnDrawingInProgress$
      .pipe(takeWhile(() => this.alive))
      .subscribe((isReviewOnDrawingInProgress) => {
        if (isReviewOnDrawingInProgress) {
          this.isAutoCountPanelOpen = false;
        }
        const isAutoCountTool = this.activeTool === TOOLS.autoCount;
        this.configAutoCountSnackbar(
          isAutoCountTool,
          isReviewOnDrawingInProgress,
          this.activeCanvasService.isSecondarySearchAreaInProgress
        );
      });

    combineLatest([this.isAutoCountSearchPatternVisible$, this.isAutoCountSearchResultVisible$])
      .pipe(
        takeWhile(() => this.alive),
        skip(1)
      )
      .subscribe(([isAutoCountSearchPatternVisible, isAutoCountSearchResultVisible]) => {
        this.isAutoCountPanelOpen = !(isAutoCountSearchPatternVisible || isAutoCountSearchResultVisible);
      });

    this.stateService.selectedOrDefaultStyle$.pipe(takeWhile(() => this.alive)).subscribe((style) => {
      this.activeStyle = style;
    });

    this.stateService.selectedSearchId$.pipe(takeWhile(() => this.alive)).subscribe((selectedSearchId) => {
      this.selectedSearchId = selectedSearchId;
    });

    combineLatest([
      this.stateService.activeDrawingSearches$,
      this.stateService.isCountedUpdated$,
      this.canvasManager.loadedDrawingUrl$,
      this.annotationsFacade.annotationGroups$,
    ])
      .pipe(takeWhile(() => this.alive))
      .subscribe(([activeDrawingSearches, isCountedUpdated, loadedDrawingUrl, annotationGroups]) => {
        const isActiveDrawingLoaded =
          loadedDrawingUrl === this.activeDrawing?.imagePath || loadedDrawingUrl === this.activeDrawing?.pngPath;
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
            this.activeDrawingSearches = activeDrawingSearches;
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
      });

    this.activeCanvasService.nextTakeoff$.pipe(takeUntil(this.unsubscribe)).subscribe((nextTakeoff) => {
      if (nextTakeoff) {
        if (nextTakeoff.isLinkToEstimatingStep) {
          this.snackbarService.toggleLinkToEstimating(true);
        } else {
          this.snackbarService.toggleLinkExistingTakeoff(true);
        }
      } else {
        this.snackbarService.toggleLinkExistingTakeoff(false);
        this.snackbarService.toggleLinkToEstimating(false);
      }
    });

    // this.activeCanvasService.multiPageRunInprogress$?.pipe(takeUntil(this.unsubscribe)).subscribe((showMuliPageRunSnackbar) => {
    // // this.isMultiPageRunInProgress$.pipe(takeUntil(this.unsubscribe)).subscribe(showMuliPageRunSnackbar => {
    //   console.log('show multipage snackbar status');
    //   console.log(showMuliPageRunSnackbar);
    //   if (showMuliPageRunSnackbar) {
    //   // if (this.isMultiPageRunInProgress$) {
    //     console.log('isMultiPageRun is true');
    //     if (!this.isMultiPageRunDrawingChanged && !!!this.selectedScale$) {
    //       console.log('multi page run in progress');
    //       console.log(this.isMultiPageRunDrawingChanged);
    //       console.log(!!!this.selectedScale$);
    //       this.snackbarService.toggleMultiPageRunInProgress(true);
    //     } else {
    //       if (!this.isMultiPageRunDrawingChanged && !!this.selectedScale$) {
    //         console.log('no scale');
    //         this.snackbarService.toggleMultiPageRunNoScale(true);
    //       } else {
    //         console.log('multi page select');
    //         this.snackbarService.toggleMultiPageRunSelect(true);
    //       }
    //     }
    //   } else {
    //     console.log('all multi page run snackbars are false');
    //     this.snackbarService.toggleMultiPageRunSelect(false);
    //     this.snackbarService.toggleMultiPageRunInProgress(false);
    //     this.snackbarService.toggleMultiPageRunNoScale(false);
    //   }
    // });

    this.linkedViewService.linkingInProgress$?.pipe(takeUntil(this.unsubscribe)).subscribe(showSnackbar => {
      this.snackbarService.toggleLinkedViewNext(showSnackbar);
    });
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

  private configAutoCountSnackbar(
    isAutoCountTool: boolean,
    isReviewOnDrawingInProgress: boolean,
    isSecondarySearchAreaInProgress: boolean
  ) {

    if (isReviewOnDrawingInProgress) {
      this.snackbarService.toggleAutoCountReview(true);
    } else if (isAutoCountTool) {

      if (isSecondarySearchAreaInProgress) {
        this.snackbarService.toggleAutoCountDrawSecondary(true);
      } else {
        this.snackbarService.toggleAutoCountDraw(true);
      }
    } else {
      this.snackbarService.toggleAutoCountDraw(false);
      this.snackbarService.toggleAutoCountDrawSecondary(false);
      this.snackbarService.toggleAutoCountReview(false);
    }
  }

  streamActiveScale() {
    this.stateService.activeDrawingScale$.pipe(takeWhile(() => this.alive)).subscribe((activeScale) => {
      this.cancelMerge();
      this.cancelSplit();
      this.isScaleSet = !!activeScale;
      const scaleToSet = this.isScaleSet
        ? activeScale
        : getDefaultScale(this.translocoService.translate('graphicalTakeoff.drawingScale.noScaleSet'));
      this.setScaleOnCanvas(scaleToSet);
    });
  }

  streamActiveCanvasCommand() {
    this.activeCommand$.pipe(takeWhile(() => this.alive)).subscribe((command) => {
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
  }

  onDrawingSearchChanged(searchText: string) {
    this.drawingSearchText.next(searchText);
  }

  /*Fires when the drawing is changed from the drawings tab.
    1. When the selected drawing is 'No Drawing' then the canvas toolbar is disabled and HCUI should enable the takeoff toolbar but not expand it
    2. When the scale is not set on the selected drawing and it isn't a 'No Drawing' then it should open the scale selector
  */
  onSelectedDrawingChanged = (selectedDrawing) => {
    this.drawingChanged = true;
    this.stateService.selectDrawing(selectedDrawing.id);
    this.scaleMultiplier = null;
    this.isAnnotationPropertiesOpen.next(false);

    this.stateService.loadAllScales();
    this.isScaleSet = !!selectedDrawing.scaleId && selectedDrawing.scaleId !== 'Not Set';
    this.isIsometric = !!selectedDrawing?.scaleId && selectedDrawing.scale?.scaleType === ScaleType.NoScale;
    //If the scale is not set on the drawing you have selected, then open the scale selector dropdown.
    if (!this.isScaleSet) {
      setTimeout(() => {
        this.canvasToolbar.openScaleSelector();
      }, 5);
    }
    if (this.adderElevationMode === 'Adder') {
      this.setDefaultAddersValue();
    }
    this.cancelMerge();
    this.cancelSplit();
  };

  private resetAnnotations(drawingId: string, refreshCanvas: boolean) {
    this.annotationsFacade.toggleCanvasRefresh(refreshCanvas);
    if (refreshCanvas) {
      // This is required to differentiate from the empty objects state and cause a canvas refresh on drawing change
      this.activeAnnotations = null;
    }

    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  }

  //Required on the template by the canvas toolbar.
  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }
  get isPhysicalDrawing() {
    return !this.activeDrawing?.imagePath && !this.activeDrawing?.pngPath;
  }
  get isIsometricDrawingWithAnnotation() {
    return this.isIsometric && this.activeAnnotations?.objects?.length > 0;
  }

  //canvas toolbar code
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
    }
    
    if (command.command === COMMAND.openLayerSelector) {
      this.openLayerSelector();
      return;
    }

    //cancel merge and split if another annotation tool is selected
    if (command.category === TOOL_CATEGORY.annotations) {
      this.cancelMerge();
      this.cancelSplit();
    }

    if (command.tool?.name === AnnotationsConstants.GROUP_TYPE.linkedView) {
      this.linkedViewService.resetTemporaryLinkedViews();
    }

    if (command.tool) {
      // set active style again because it could have been changed by add to run previously
      command.tool.style = this.activeStyle;
    }
    this.processCommand(command);

    if (command.id === 'canvasDrawingCompare') {
      this.showDrawingComparePopup();
    }
  }

  onFilterSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.filters.annotationFilters');
    this.showViews = false;
    this.showFilters = true;
  }

  onViewsSelected(event) {
    this.isFilterAndViewsPanelOpen = event;
    this.filterAndViewsPanelTitleText = this.translocoService.translate('sharedAnnotations.views.views');
    this.showViews = true;
    this.showFilters = false;
  }

  onFilterAndViewsPanelClose() {
    this.isFilterAndViewsPanelOpen = false;
    this.drawingViewToolbarComponent.deselectFiltersAndViews();
  }

  onRotationChangedEvent = (event) => (this.currentRotation = this.activeDrawing.rotation);

  setScaleOnCanvas(scale: Scale) {
    this.activeScale = scale;
    this.canvasManager.setDrawingScale(this.activeScale);
  }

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
    this.cancelRun();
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
        this.canvasToolbar.openScaleSelector();
      }, 5);
    }

    this.disableCalibrateScaleMode();
  }

  onCalibrateInputChanged = (knownLengthValue) => {
    this.knownLength.value = knownLengthValue;
    const command = this.toolsService.buildSimpleCommand(COMMAND.setCalibrateKnownLength, this.knownLength, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.processCommand(command);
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
    this.stateService.setScaleOnDrawing(this.calculatedScale, this.activeDrawing);

    this.scaleMultiplier = this.calculateScaleMultiplierRatio(this.calculatedScale, this.currentScale);
    this.updateAnnotationsForScaleChange(this.activeDrawing.id, this.scaleMultiplier);
  }

  private setCalculatedScaleProperties() {
    this.calculatedScale.name = this.generateScaleName(this.calculatedScale);
    this.calculatedScale.id = Guid.create().toString();
    this.calculatedScale.drawingId = this.activeDrawing.id;
  }

  private generateScaleName(scale: Scale) {
    return scale.drawingUoM.isMetric
      ? `${(scale.screenLength / 1.0).toFixed(2)}cm = ${(scale.drawingLength / 1.0).toFixed(2)}m`
      : `${(scale.screenLength / scale.drawingLength).toFixed(2)}" = 1'`;
  }

  private enableCalibrateScaleMode() {
    const command = this.toolsService.buildSimpleCommand(COMMAND.calibrateScaleMode, null, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.processCommand(command);
  }

  private disableCalibrateScaleMode() {
    this.isCalibratePaneVisible = false;
    this.disableCalibrateCanvasCss();
    this.calculatedScale = null;

    const command = this.toolsService.buildSimpleCommand(COMMAND.cleanupCalibration, null, {
      displayName: 'set Scale',
      cssIcon: 'far fa-meh',
      executeImmediately: true,
      blocking: false,
    });
    this.processCommand(command);
  }

  onNotifyUser(event: any) {
    if (!event) return;
    switch (event.name) {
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
      case CANVAS_CALLBACK_NAME.cancelRunCallBack:
        this.canvasCallback.emit(event);
        break;
      case CANVAS_CALLBACK_NAME.getCurrentRunCallBack:
        if (this.activeCommand) {
          this.activeRun = event.data.currentRun;
          const partialGroup = this.annotationSerializer.groupObjects(this.activeRun, this.selectedItemId);
          //Dispatch an action to update the current 'Annotation' object
          this.annotationsFacade.updateCurrentAnnotationGroup(partialGroup);
        }
        break;
      case CANVAS_CALLBACK_NAME.deleteAnnotationCallBack: {
        this.deleteAnnotationGroup(event.data);
        break;
      }
      case CANVAS_CALLBACK_NAME.deletePreventedCallBack: {
        const { object, reason } = event.data as DeletePreventedCallbackData;
        switch (reason) {
          case 'cannotDeleteAnyMoreIndividualPoints':
          case 'cannotDeleteLastLinkedPoint': {
            this.deleteAnnotationGroup(object);
            break;
          }
          case 'cannotDeleteLine': {
            this.deleteAnnotationGroup(object);
            break;
          }
          case 'cannotDeleteMultiDrawingLink': {
            this.showToastMultiRunDeleteWarning();
            break;
          }
        }
        break;
      }
      case CANVAS_CALLBACK_NAME.objectsSelectedCallBack:
        let groupId = '';
        let groupType = '';

        if (event.data?.targetObject?.groupId) {
          groupId = event.data.targetObject.groupId;
          groupType = event.data.targetObject.groupType;
        } else if (event.data?.group?.length > 0) {
          groupId = event.data.group[0].groupId;
          groupType = event.data.group[0].groupType;
        }
        const selectedAnnotationIds = [
          ...(event.data?.targetObject?._objects?.map((x) => x.id) || []),
          event.data?.targetObject?.id,
        ].filter((x) => x !== undefined);
        this.annotationsFacade.setSelectedAnnotationGroup(groupId);
        this.annotationsFacade.setSelectedAnnotationIds(selectedAnnotationIds);
        const shouldOpen =
          groupType !== AnnotationsConstants.GROUP_TYPE.legend &&
          groupType !== AnnotationsConstants.GROUP_TYPE.linkedView;
        this.isAnnotationPropertiesOpen.next(shouldOpen);
        break;
      case CANVAS_CALLBACK_NAME.toggleAutoCountResultsCallback:
        this.toggleAutoCountPanel();
        break;
      case CANVAS_CALLBACK_NAME.toggleDebugToolsCallback:
        this.toggleDebugToolsPanel();
        break;
      case CANVAS_CALLBACK_NAME.selectionClearedCallBack:
        this.isAnnotationPropertiesOpen.next(false);
        this.annotationsFacade.clearSelectedAnnotationGroup();
        this.annotationsFacade.clearSelectedAnnotationIds();
        break;
      case CANVAS_CALLBACK_NAME.patternSearchAreaCallBack:
        const url = this.activeDrawing?.pngPath;
        this.autoCountSearchPopupComponent.init(url, event.data, this.activeDrawing?.rotation);
        this.isAutoCountSearchPatternVisibleSubject.next(true);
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
        this.linkedViewService.linkAdded(this.getAnnotationObjectsAsAnnotationGroup(event.data.linkData), {
          a: event.data.viewData.zoomValue,
          b: 0,
          c: 0,
          d: event.data.viewData.zoomValue,
          tx: event.data.viewData.absolutePanX,
          ty: event.data.viewData.absolutePanY,
        });
        break;
      case CANVAS_CALLBACK_NAME.filterAnnotationByTakeoffIds: {
        this.drawingFiltersService.setOrClearFilterTakeoffIds(event.data.filterTakeoffIds);
        this.onAnnotationFilterChange({ state: this.annotationFilterState });
        break;
      }
      case CANVAS_CALLBACK_NAME.drawingChangedCallBack:
        this.changeDrawing(event.data);
        break;
      case CANVAS_CALLBACK_NAME.drawingLoadedCallback:
        this.continueMultiPageRun(this.activeDrawing);
        break;
    }
  }

  private continueMultiPageRun(selectedDrawing: Drawing) {
    if (this.activeCanvasService.isMultiPageRunInprogress &&
      selectedDrawing?.id == this.activeCanvasService.currentMultiPageRunInfo?.revisionId &&
      !!selectedDrawing.scale) 
      {
        this.snackbarService.toggleMultiPageRunInProgress(false);
        this.snackbarService.toggleMultiPageRunNoScale(false);
        this.snackbarService.toggleMultiPageRunSelect(true);
      }
    else if (
      this.activeCanvasService.isMultiPageRunInprogress &&
      selectedDrawing?.id !== this.activeCanvasService.currentMultiPageRunInfo?.revisionId &&
      !!selectedDrawing.scale
    ) {
      this.processCommand(this.toolsProvider.connectedLine);
      console.log('multipage run');
      // console.log(this.isMultiPageRunDrawingChanged);
      // console.log(!!this.selectedScale$);
      this.snackbarService.toggleMultiPageRunSelect(false);
      this.snackbarService.toggleMultiPageRunNoScale(false);
      this.snackbarService.toggleMultiPageRunInProgress(true);
    } else if (
      this.activeCanvasService.isMultiPageRunInprogress && 
      this.isMultiPageRunDrawingChanged && 
      selectedDrawing?.id !== this.activeCanvasService.currentMultiPageRunInfo?.revisionId && 
      !!!selectedDrawing.scale) 
      {
        console.log('no scale');
        this.snackbarService.toggleMultiPageRunInProgress(false);
        this.snackbarService.toggleMultiPageRunSelect(false);
        this.snackbarService.toggleMultiPageRunNoScale(true);
    } else {
      console.log('multi continue else condition');
      this.snackbarService.toggleMultiPageRunInProgress(false);
      this.snackbarService.toggleMultiPageRunSelect(false);
      this.snackbarService.toggleMultiPageRunNoScale(false);
    }
  }

  private updateAnnotationReview(annotation: any) {
    this.canvasManager.updateAnnotationReviewStyle(annotation);
    const selectedMatches: SelectedMatch[] = [
      {
        searchId: annotation.searchId,
        className: annotation.className,
        selected: annotation.selected,
      },
    ];

    this.stateService.updateSelectedMatches(selectedMatches);
  }

  private deleteAnnotationGroup(args: { takeoffId?: string; groupId: string }) {
    let annotationsList = [];
    annotationsList = this.annotationGroups?.find((annotationGroup) => {
      return annotationGroup.id === args.groupId;
    })?.annotations;
    
    //get all the takeoff ids from an annotation, including fittings and line item ids
    let takeoffIds = [...new Set(annotationsList?.map((annotation) => annotation.takeoffId))] as string[];

    if (args.takeoffId) {
      if (this.stateService.canDeleteLinkedAnnotations()) {
        this.takeoffIdToDelete = args.takeoffId;
        this.takeoffIdsToDelete = takeoffIds;
        this.isDeleteTakeoffDialogVisible = true;
      } else {
        this.toastService.warning(this.translocoService.translate('cannotDeleteTakeoffToast'));
      }
    } else {
      this.annotationsFacade.deleteAnnotationGroupById(args.groupId);
    }
  }

  onAnnotationPropertiesCancelled() {
    this.isAnnotationPropertiesOpen.next(false);
  }

  private toggleQuantityPopup(state: boolean): void {
    this.isIsoQuantityHandled = !state;
  }

  showToastMultiRunDeleteWarning() {
    this.toastService.warning(this.translocoService.translate('sharedAnnotations.multiPageRun.toast.deleteWarning'));
  }

  onDataChanged(event: any) {
    if (!event.data) {
      return;
    }

    switch (event?.action) {
      case 'save': {
        if (
          (!event.data.options.isNew &&
            event.data?.objects[1]?.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine) ||
          event.data?.objects[1]?.groupType === AnnotationsConstants.GROUP_TYPE.pointGroup
        ) {
          this.isAnnotationPropertiesOpen.next(false);
          this.annotationsFacade.clearSelectedAnnotationIds();
        }
        if (
          event.data.options.isNew &&
          event.data?.objects[1]?.groupType === AnnotationsConstants.GROUP_TYPE.connectedLine &&
          this.isIsometric
        ) {
          this.quantityEventData = event.data;
          this.toggleQuantityPopup(true);
        } else {
          const { objects, groupCount, options } = event.data;
          this.saveAnnotationObjects(objects, groupCount, options);
        }
        break;
      }
      case 'saveGroups': {
        if (event.data.objects.length > 0 && event.data.options.actionType === ActionType.linkedViewDelete) {
          this.annotationsFacade.deleteLinkedViewAnnotations(event.data.objects);
          break;
        }

        const annotationGroupSaveObjects: AnnotationGroupSaveObject[] = this.getAnnotationGroupSaveObjects(
          event.data.objects,
          event.data.options.actionType
        );

        if (annotationGroupSaveObjects.some((saveObject) => this.isLinked(saveObject.annotationGroup))) {
          this.canvasCallback.emit({
            name: CANVAS_CALLBACK_NAME.saveAnnotationGroupsCallBack,
            data: annotationGroupSaveObjects,
          });

          const takeoffIds: string[] = annotationGroupSaveObjects
            .filter((g) => Boolean(g.annotationGroup.estimateLineItemId))
            .map((a) => a.annotationGroup.estimateLineItemId);

          this.drawingFiltersService.appendTakeoffIdsToFilter(takeoffIds);
        } else if (annotationGroupSaveObjects.length > 0) {
          if(event?.data?.options?.actionType === ActionType.split) {
            this.annotationsFacade.splitSaveAnnotationGroups(annotationGroupSaveObjects);
          }
          else if(event?.data?.options?.actionType === ActionType.merge) {
            this.annotationsFacade.mergeSaveAnnotationGroups(annotationGroupSaveObjects);
          }
          else {
            this.annotationsFacade.saveAnnotationGroups(annotationGroupSaveObjects);
          }
        }
        break;
      }
    }
    this.notityDetachedWindow.next(true);
  }

  onQuantityCanceled() {
    if (!this.isIsoQuantityHandled) {
      this.canvasManager.cancelGroup(this.quantityEventData.objects[1].groupId, false);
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

    const partialGroup = this.annotationSerializer.groupObjects(this.quantityEventData.objects, this.selectedItemId);
    partialGroup.totalIsoLength = quantity;
    this.annotationsFacade.updateCurrentAnnotationGroup(partialGroup);
    setTimeout(() => {
      // Delay to allow to update current annotation group.
      this.saveAnnotationObjects(
        this.quantityEventData.objects,
        this.quantityEventData.groupCount,
        this.quantityEventData.options
      );
    });
    this.toggleQuantityPopup(false);
  }

  private saveAnnotationObjects(
    objects: (Annotation & { rawShape: string })[],
    groupCount: { countedLength: number; countedCount: number },
    options
  ) {
    if (objects?.length < 1) {
      return;
    }
    const isLinked = Boolean(objects[0].takeoffId);
    if (isLinked) {
      if (options?.runEnded && options?.isNew) {
        // new linked annotation groups are not currently saved here, but handled separately by graphical takeoff component(s)
        const annotationGroup = this.getAnnotationObjectsAsAnnotationGroup(objects);

        this.canvasCallback.emit({
          name: CANVAS_CALLBACK_NAME.endRunCallBack,
          data: annotationGroup,
        });

        this.drawingFiltersService.appendTakeoffIdsToFilter([annotationGroup.estimateLineItemId]);
        return;
      }
      this.updateLinkedAnnotationObjects(objects, groupCount);
    } else {
      this.saveUnlinkedAnnotationObjects(objects);
    }
  }

  //Get multiple annotationGroups in one transaction
  private getAnnotationGroupSaveObjects(saveObjects, actionType) {
    const annotationGroupSaveObjects = [];

    saveObjects.forEach((saveObject) => {
      const objects = saveObject.command.objects;
      if (objects?.length < 1) {
        return;
      }

      annotationGroupSaveObjects.push({
        annotationGroup: this.getAnnotationObjectsAsAnnotationGroup(objects),
        crudOperation: saveObject.crudOperation,
        actionType: actionType,
      });
    });

    return annotationGroupSaveObjects;
  }

  private getAnnotationObjectsAsAnnotationGroup(objects: (Annotation & { rawShape: string })[]): AnnotationGroup {
    const partialGroup = this.annotationSerializer.groupObjects(objects);
    const existingGroup = this.annotationGroups.find((g) => g.id === objects[0].groupId);
    let annotationGroup: AnnotationGroup;

    if (existingGroup) {
      const groupClone = cloneDeep(existingGroup);
      annotationGroup = {
        ...groupClone,
        ...partialGroup,
      };
    } else {
      annotationGroup = {
        ...partialGroup,
        id: objects[0].groupId,
        drawingId: this.activeDrawing.id,
        estimateId: this.selectedEstimateId,
        estimateLineItemId: objects[0].takeoffId,
        multiPageId: objects[0].multiPageId,
        subJobId: this.selectedSubJob?.id,
        totalIsoLength: partialGroup?.annotations[1]?.isIsometric
          ? JSON.parse(objects[1]?.rawShape).totalIsoLength
          : null,
      } as AnnotationGroup;
    }
    return annotationGroup;
  }

  private saveUnlinkedAnnotationObjects(objects: (Annotation & { rawShape: string })[]) {
    const annotationGroup = this.getAnnotationObjectsAsAnnotationGroup(objects);
    this.annotationsFacade.saveNonTakeoffAnnotations(annotationGroup);
  }

  private updateLinkedAnnotationObjects(
    objects: (Annotation & { rawShape: string })[],
    groupCount: { countedLength: number; countedCount: number }
  ) {
    const annotationGroup = this.getAnnotationObjectsAsAnnotationGroup(objects);
    if (!annotationGroup) {
      return;
    }

    const countedCount = groupCount.countedCount;
    const countedLength = groupCount.countedLength;
    if (this.isFeatureQuantityColumn && this.isLengthCountAssemblies) {
      this.canvasLineItemAnnotationsUpdated.emit({ annotationGroup, countedCount, countedLength });
    } else {
      const quantity = countedLength === 0 ? countedCount : countedLength;

      this.canvasAnnotationsUpdated.emit({ annotationGroup, quantity });
    }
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
  getDefaultUserSettings(userId) {
    return {
      userId: userId,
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
    };
  }

  hideDeleteTakeoffDialog() {
    this.takeoffIdToDelete = null;
    this.isDeleteTakeoffDialogVisible = false;
  }

  deleteTakeoff() {
    const deleteTakeoff = <any>{
      itemId: this.takeoffIdToDelete,
      itemDescription: null
    };

    if(this.takeoffIdsToDelete != null && this.takeoffIdsToDelete.length > 0) {
      deleteTakeoff.takeoffIdsToDelete = this.takeoffIdsToDelete;
    }

    this.canvasAnnotationsDeleted.emit(deleteTakeoff);
    this.takeoffIdToDelete = null;
    this.takeoffIdsToDelete = [];

    this.hideDeleteTakeoffDialog();
  }

  toggleCanvasRefresh() {
    this.annotationsFacade.toggleCanvasRefresh(true);
  }

  ngOnDestroy(): void {
    this.alive = false;
    this.unsubscribe.next();
    this.cancelMerge();
    this.cancelSplit();
  }

  onAutoCountPanelCancelled(): void {
    this.isAutoCountPanelOpen = false;
  }

  private toggleAutoCountPanel() {
    this.isAutoCountPanelOpen = !this.isAutoCountPanelOpen;
  }

  private toggleDebugToolsPanel() {
    this.isDebugToolsPanelOpen = !this.isDebugToolsPanelOpen;
  }

  activateAutoCountTool(secondarySearchArea?: SecondarySearchArea): void {
    if (this.activeCanvasService.isReviewOnDrawingInProgress) {
      this.removeReviewAnnotations(this.selectedSearchId);
    }

    const autoCountTool = this.toolsProvider.autoCountSearchTool;

    if (secondarySearchArea) {
      autoCountTool.tool.secondarySearchArea = secondarySearchArea;
    }
    this.processCommand(autoCountTool);
  }

  activateMultiPageRun(runInfo: MultiPageRunInfo): void {
    this.activeCanvasService.setMultiPageRunInfo(runInfo);
    this.drawingTab.openDrawingSelector();
    this.snackbarService.toggleMultiPageRunSelect(true);
  }

  onMultiPageRunCancelled(): void {
    this.canvasManager.cancelRun(false);
    console.log('cancels all with cancel button')
    this.snackbarService.toggleMultiPageRunSelect(false);
    this.snackbarService.toggleMultiPageRunInProgress(false);
    this.snackbarService.toggleMultiPageRunNoScale(false);
  }

  private onMultiPageRunEnded(): void {
    this.activeCanvasService.clearMultiPageRunInfo();
    this.snackbarService.toggleMultiPageRunSelect(false);
    this.snackbarService.toggleMultiPageRunInProgress(false);
    this.snackbarService.toggleMultiPageRunNoScale(false);
  }

  onAutoCountSnackbarCancelled(): void {
    if (this.activeCanvasService.isReviewOnDrawingInProgress) {
      this.isAutoCountSearchResultVisibleSubject.next(true);
      this.removeReviewAnnotations(this.selectedSearchId);
    } else if (this.activeCanvasService.isSecondarySearchAreaInProgress) {
      this.showAutoCountSearchResultPopup(this.selectedSearchId);
    } else {
      this.resetActiveTool();
      this.isAutoCountPanelOpen = true;
    }
  }

  private resetActiveTool() {
    const command = this.toolsService.buildSimpleCommand(COMMAND.resetActiveTool, null);
    this.processCommand(command);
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
    this.canvasToolbar.openStyleSelector();
  }
  
  private openLayerSelector() {
    this.canvasToolbar.openLayerSelector();
  }

  toggleAdderMode(state: boolean): void {
    this.isInAdderMode = state;
  }

  toggleAdderElevationPane(state: boolean): void {
    this.showAdderElevationPane = state;
  }

  setElevation(elevation: number): void {
    const command = this.toolsService.buildSimpleCommand(COMMAND.setElevation, elevation);
    this.processCommand(command);
  }

  updateAnnotationFilterCategories() {
    if (this.annotationGroups) {
      const foundUsers: AnnotationUser[] = [];
      const foundLayers: LayerNode[] = [];
      const newStateUsers = {};
      const newStateLayers = {};
      this.annotationGroups.forEach((group) => {
        if (group.annotations.some((annotation) => annotation.hidden !== true)) {
          // if unknown user, i18n value for name will be set in filter panel component
          const tempUser = group.user ?? { id: UNKNOWN_USER, name: '' };
          const seenUser = foundUsers.some((user) => user.id === tempUser.id);
          if (!seenUser) {
            foundUsers.push(tempUser);
            newStateUsers[tempUser.id] = true;
          }

          const tempLayer = group?.annotations?.[0]?.layerId ?? DEFAULT_LAYER;
          const seenLayer = foundLayers.some((layer) => layer?.id === tempLayer);
          if (!seenLayer && tempLayer && this.layers) {
            foundLayers.push(this.layers.find((l) => l?.id === tempLayer));
            newStateLayers[tempLayer] = true;
          }
        }
      });
      this.annotationFilterState.users = { ...newStateUsers, ...this.annotationFilterState.users };
      this.annotationUsers = foundUsers;

      this.annotationFilterState.layers = { ...newStateLayers, ...this.annotationFilterState.layers };
      this.annotationLayers = foundLayers;
    }
  }

  checkFiltersInUse() {
    if (this.hasVisibleAnnotations) {
      const state = this.annotationFilterState;
      const usersFiltered = Object.values(state.users).some((val) => !val);
      const layersFiltered = Object.values(state.layers).some((val) => !val);
      const othersFiltered = Object.values(state).some((val) => typeof val === 'boolean' && !val);

      return usersFiltered || layersFiltered || othersFiltered;
    }
    return false;
  }

  setDefaultAnnotationFilterState() {
    this.annotationFilterState = new AnnotationFilterState();
    if (this.annotationUsers?.length > 0) {
      this.annotationUsers.forEach((user) => {
        this.annotationFilterState.users[user.id] = true;
      });
    }
    if (this.annotationLayers?.length > 0) {
      this.annotationLayers.forEach((layer) => {
        if (layer) {
          this.annotationFilterState.layers[layer.id] = true;
        }
      });
    }
    this.annotationFiltersInUse = false;
  }

  onAnnotationFilterChange(changeEvent: AnnotationFilterChangeEvent) {
    this.cancelMerge();
    this.cancelSplit();

    let filteredAnnotationGroups: AnnotationGroup[];
    const filterTakeoffIds = this.drawingFiltersService.getFilterTakeoffIds();

    if (filterTakeoffIds) {
      filteredAnnotationGroups = this.annotationGroups.filter((group) => {
        return !Boolean(group.estimateLineItemId) || filterTakeoffIds.includes(group.estimateLineItemId);
      });
    } else {
      filteredAnnotationGroups = this.doAnnotationFiltering(changeEvent);
    }

    const objects = filteredAnnotationGroups
      .map((group) => this.annotationSerializer.ungroup(group))
      .reduce((prev, current) => [...prev, ...current], []); // this would be Array.flat, but it's only supported on es2019

    // Change detection in canvas component will "batch" these together (canvasRefreshEnabled and activeAnnotations)
    // However, if we have loaded annotations when loading or changing drawing, the refresh value needs to be true
    this.canvasRefreshEnabled = this.drawingChanged;
    this.activeAnnotations = { objects };
    this.drawingChanged = false;
    this.annotationFiltersInUse = this.checkFiltersInUse();
  }

  doAnnotationFiltering(filterChangeEvent: AnnotationFilterChangeEvent): AnnotationGroup[] {
    const filteredGroups = this.annotationGroups.filter((group) => {
      let shouldInclude = true;

      //Users
      // Check if this annotation group user matches a selected user or selected 'Unknown' user in the list of filter state users
      const matchesSelectedUser = !!group.user && !!filterChangeEvent.state.users[group.user.id];
      const matchesUnknownUser = !group.user && !!filterChangeEvent.state.users[UNKNOWN_USER];

      if (!matchesSelectedUser && !matchesUnknownUser) {
        shouldInclude = false;
      }

      //Layers
      const matchesSelectedLayer =
        !!group.annotations[0].layerId && !!filterChangeEvent.state.layers[group.annotations[0].layerId];
      const matchesDefaultLayer = !group.annotations[0].layerId && !!filterChangeEvent.state.layers[DEFAULT_LAYER];

      if (!matchesSelectedLayer && !matchesDefaultLayer) {
        shouldInclude = false;
      }

      // Annotation Type
      const matchesNonTakeoff =
        (this.isNonTakeoff(group) || this.isWorkspace(group)) && !!filterChangeEvent.state.showNonTakeoff;
      const matchesLinkedTakeoff = this.isLinked(group) && !!filterChangeEvent.state.showLinked;
      const matchesUnlinkedTakeoff = this.isUnlinked(group) && !!filterChangeEvent.state.showUnlinked;

      if (!matchesNonTakeoff && !matchesLinkedTakeoff && !matchesUnlinkedTakeoff) {
        shouldInclude = false;
      }

      return shouldInclude;
    });

    filteredGroups.push(...this.linkedViewService.getTemporaryLinksForDrawing(this.activeDrawing.id));

    return filteredGroups;
  }

  private isLinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !!annotation.takeoffId
    );
  }

  private isUnlinked(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) => AnnotationObjectInfo.prototype.isTakeoffType(annotation) && !annotation.takeoffId
    );
  }

  private isNonTakeoff(group: AnnotationGroup) {
    return group.annotations?.some(
      (annotation) =>
        !AnnotationObjectInfo.isWorkspace(annotation) && !AnnotationObjectInfo.prototype.isTakeoffType(annotation)
    );
  }

  private isWorkspace(group: AnnotationGroup) {
    return group.annotations?.some((annotation) => AnnotationObjectInfo.isWorkspace(annotation));
  }

  //called when the dx-popup is shown
  onContentReady(e) {
    //Unable to remove padding without use of ng-deep (without :host)
    //so I have to set it here to keep change local to component
    const contentElement = e.component.content();
    if (e.element.id === this.autoCountSearchResultPopupId || e.element.id === this.autoCountRepeatSearchPopupId) {
      contentElement.style.padding = '0 16px';
    } else if (e.element.id === this.autoCountSearchPatternPopupId) {
      contentElement.style.padding = '0';
    }
  }

  onShowAutoCountSearchResult(args: { searchId: string; subSearchId?: string }): void {
    this.showAutoCountSearchResultPopup(args.searchId, args.subSearchId);
  }

  private showAutoCountSearchResultPopup(searchId: string, subSearchId?: string) {
    if (this.activeCanvasService.isReviewOnDrawingInProgress) {
      this.removeReviewAnnotations(this.selectedSearchId);
    } else {
      this.resetActiveTool();
    }
    this.stateService.setSelectedSearchId(subSearchId || searchId);
    this.autoCountSearchResultComponent.init(searchId, subSearchId, this.activeDrawing.rotation);
    this.isAutoCountSearchResultVisibleSubject.next(true);
  }

  private removeReviewAnnotations(searchId: string) {
    this.canvasManager.removeReviewAnnotations(searchId);
  }

  onCloseAutoCountSearchResult(): void {
    this.isAutoCountSearchResultVisibleSubject.next(false);
  }

  onCloseAutoCountSearchPattern(parentSearchId: string): void {
    this.isAutoCountSearchPatternVisibleSubject.next(false);
    if (parentSearchId) {
      this.showAutoCountSearchResultPopup(parentSearchId);
    }
  }

  private setDefaultAddersValue(): void {
    this.adderOrElevationValue = this.canvasSettingsAdderValue;
    this.adderCanvasValue = this.canvasSettingsAdderValue;
  }

  onReviewOnDrawing(e: ResultsToDraw): void {
    this.isAutoCountSearchResultVisibleSubject.next(false);
    const command = this.toolsService.buildSimpleCommand(COMMAND.drawReviewResults, e);
    this.processCommand(command);
  }

  private cancelRun(): void {
    if (!this.linkedViewService.isLinkingInProgress()) {
      this.canvasManager.cancelRun(null);
    }
  }

  onDrawAutoCountResults(e: ResultsToDraw): void {
    const command = this.toolsService.buildSimpleCommand(COMMAND.drawSearchResults, e);
    this.processCommand(command);
  }

  private updateCounted(countableAnnotations: Annotation[]) {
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

  showDrawingComparePopup() {
    this.drawingsFacade.getDrawingsWithAnnotations(this.selectedEstimateId);

    this.drawingsFacade.isLoadDrawingsWithAnnotationsSuccess$
      .pipe(
        filter((isSuccess) => isSuccess),
        withLatestFrom(this.drawingsFacade.allDrawings$),
        take(1)
      )
      .subscribe(([isSuccess, allDrawings]) => {
        this.isDrawingCompareListDialogVisible = true;
        this.drawingCompareList =
          allDrawings?.filter((d) => d.isDigitalDrawing && d.id !== this.activeDrawing.id) ?? [];
      });
  }

  onDrawingSelectedToCompare(e: Drawing) {
    if (e.id) {
      this.revisedDrawingForCompare = e;
    }
  }

  cancelDrawingCompareDialog() {
    this.isDrawingCompareListDialogVisible = false;
    this.revisedDrawingForCompare = undefined;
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
        if (event.object.groupType === AnnotationsConstants.GROUP_TYPE.linkedView) {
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
    this.stylesFacade.toggleCreateStyleDialog(false);
  }

  onCancelCurrentTakeoff() {
    this.cancelCurrentTakeoff.emit();
  }
}
