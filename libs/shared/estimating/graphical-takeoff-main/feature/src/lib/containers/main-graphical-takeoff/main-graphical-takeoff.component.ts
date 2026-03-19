import {
  AfterViewInit,
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  TemplateRef,
  ViewChild,
  computed,
  effect,
  signal,
  untracked,
} from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { AuthenticateApi } from '@hcworkspace/shared-platform-mep-authenticate-api';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { LayerNode } from '@hcworkspace/shared/estimating/annotation-layers/model';
import { StylesFacade } from '@hcworkspace/shared/estimating/annotation-styles/data-access';
import { PopupType, StyleLevel } from '@hcworkspace/shared/estimating/annotation-styles/model';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { AnnotationsFacade } from '@hcworkspace/shared/estimating/annotations/data-access';
import { ScalesService } from '@hcworkspace/shared/estimating/annotations/feature';
import {
  AnnotationGroupType,
  DetachedMessage,
  defaultKnownLength,
} from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { NOT_SET_SCALE_ID, Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { DrawingTabComponent } from '@hcworkspace/shared/estimating/drawings/feature';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { EstimatesApi } from '@hcworkspace/shared/estimating/estimates/api';
import { MeasurementSystem } from '@hcworkspace/shared/estimating/estimates/model';
import {
  SharedGraphicalTakeoffApi,
  SharedGraphicalTakeoffFeatures,
} from '@hcworkspace/shared/estimating/graphical-takeoff/api';
import {
  CanvasManager,
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  CanvasComponent,
  CanvasNavigationToolbarComponent,
  GraphicalTakeoffKeyboardShortcutConfig,
  KeyboardShortcutData,
  MainGraphicalTakeoffToolbarComponent,
} from '@hcworkspace/shared/estimating/graphical-takeoff/feature';
import {
  CanvasToolSource,
  LeftCanvasPanelType,
  patternSearchToolName,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { SymbolPointsApi } from '@hcworkspace/shared/estimating/symbol-points/api';
import { SymbolPointContext, SymbolPointContextType } from '@hcworkspace/shared/estimating/symbol-points/model';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@jsverse/transloco';
import { MultiWindowService } from 'ngx-multi-window';
import { BehaviorSubject, Observable, Subject, combineLatest, firstValueFrom } from 'rxjs';
import { distinctUntilChanged, filter, map, take, takeUntil } from 'rxjs/operators';

@Component({
  selector: 'mep-main-graphical-takeoff',
  templateUrl: './main-graphical-takeoff.component.html',
  styleUrls: ['./main-graphical-takeoff.component.scss'],
  standalone: false,
})
export class MainGraphicalTakeoffComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('drawingTab') drawingTab: DrawingTabComponent;
  @ViewChild('mainToolbar') mainToolbar: MainGraphicalTakeoffToolbarComponent;
  @ViewChild(CanvasComponent) canvasComponent: CanvasComponent;
  @ViewChild(CanvasNavigationToolbarComponent) drawingViewToolbarComponent: CanvasNavigationToolbarComponent;

  @ViewChild('manageLayersPanelTemplate') manageLayersPanelTemplate: TemplateRef<any>;

  @Input() hasBottomPanel: boolean;
  @Input() takeoffIdToSelect: BehaviorSubject<string>;

  @Output() activateDrawingCompareMode = new EventEmitter<void>();

  readonly unsubscribe = new Subject<void>();

  readonly activeDrawing$ = this.drawingsApi.selectedDrawing$;
  private readonly isDigitalDrawingLoaded$ = combineLatest([
    this.activeDrawing$,
    this.sharedGraphicalTakeoffApi.loadedDrawingId$,
  ]).pipe(
    map(([selectedDrawing, loadedDrawingId]) => {
      return selectedDrawing && selectedDrawing.isDigitalDrawing && selectedDrawing.id === loadedDrawingId;
    })
  );
  activeDrawing: Drawing = null;
  allDrawings: Drawing[];
  readonly isManualDrawingRenamePopupOpen = toSignal(
    this.drawingsApi.renameContext$.pipe(map((context) => context === 'manual'))
  );

  readonly filteredAnnotationGroups$ = combineLatest([
    this.sharedGraphicalTakeoffApi.areAnnotationsHidden$,
    this.annotationsApi.filteredAnnotationGroups$,
    this.activeDrawing$,
    this.autocountApi.activeContextRequiresCanvas$,
  ]).pipe(
    map(([areAnnotationsHidden, filteredAnnotationGroups, activeDrawing, autocountContextRequiresCanvas]) => {
      if (areAnnotationsHidden) {
        return [];
      }

      filteredAnnotationGroups = [...filteredAnnotationGroups];
      filteredAnnotationGroups.push(...this.linkedViewService.getTemporaryLinksForDrawing(activeDrawing?.id));

      if (autocountContextRequiresCanvas) {
        filteredAnnotationGroups = filteredAnnotationGroups.filter((group) => {
          const groupType = group.annotations[0].groupType;
          return (
            groupType === AnnotationGroupType.rectangularWorkspace || groupType === AnnotationGroupType.polygonWorkspace
          );
        });
      }

      return filteredAnnotationGroups;
    })
  );

  readonly filteredAnnotationGroups = toSignal(this.filteredAnnotationGroups$);

  readonly isMultiPageRunInProgress = this.sharedGraphicalTakeoffApi.isMultiPageRunInProgress;

  readonly scales$ = combineLatest([
    this.annotationsFacade.annotationGroups$,
    this.scalesService.scales$,
    this.activeDrawing$,
    this.sharedGraphicalTakeoffApi.isMultiPageRunInProgress$,
  ]).pipe(
    map(([annotations, scales, drawing, isMultiPageRun]) => {
      if ((annotations.length > 0 && drawing?.scale?.scaleType !== ScaleType.NoScale) || isMultiPageRun) {
        return scales.filter((x) => x.scaleType !== ScaleType.NoScale);
      }
      return scales;
    })
  );
  scaleMultiplier = null;
  isScaleSet = false;
  isMetric = defaultKnownLength.uom.isMetric;
  isCalibratePaneVisible = false;

  layers: LayerNode[];
  annotationLayers: LayerNode[] = [];

  readonly isCreateStylePopupVisible$ = this.stylesFacade.activePopupType$.pipe(
    map((activePopupType) => activePopupType === PopupType.CreateStyleDialog)
  );
  readonly isStyleSaving$ = this.stylesFacade.isStyleSaving$;
  readonly isMigratingCompanyStylesInProgress$ = this.sharedGraphicalTakeoffApi.isMigratingCompanyStylesInProgress$;
  styleLevel: StyleLevel = StyleLevel.Job;

  selectedEstimateId: string = null;

  userId: string = null;
  userName: string = null;
  defaultUserSettings;

  readonly enableAddersElevation = this.sharedGraphicalTakeoffFeatures.addersElevation;
  readonly selectedAddersElevation = this.annotationsFacade.selectedAnnotationsAdderElevation;

  adderElevationMode: '' | 'Elevation' | 'Adder' = '';

  isIsometric = false;

  readonly takeoffEditingDisabled = this.sharedGraphicalTakeoffApi.takeoffEditingDisabled;
  readonly showPointText$ = this.annotationsFacade.selectedCircleAnnotations$.pipe(
    map((value) => value.length !== 0),
    distinctUntilChanged()
  );

  readonly graphicalTakeoffToolsDisabled$ = combineLatest([
    this.isDigitalDrawingLoaded$,
    this.autocountApi.activeContext$,
  ]).pipe(
    map(([isDigitalDrawingLoaded, autocountContext]) => {
      return (
        !isDigitalDrawingLoaded ||
        autocountContext.type === AutocountContextType.ReviewingOnDrawing ||
        autocountContext.type === AutocountContextType.AddingMissedSymbols
      );
    })
  );

  readonly LeftCanvasPanelType = LeftCanvasPanelType;
  readonly leftCanvasPanelContext = this.sharedGraphicalTakeoffApi.leftCanvasPanelContext;
  readonly leftCanvasPanelTitleText = computed(() => {
    const leftCanvasPanelContext = this.leftCanvasPanelContext();

    switch (leftCanvasPanelContext.type) {
      case LeftCanvasPanelType.Drawings:
        return this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings');
      case LeftCanvasPanelType.Views:
        return this.translocoService.translate('sharedAnnotations.views.views');
      case LeftCanvasPanelType.AnnotationFilters:
        return this.translocoService.translate('sharedAnnotations.filters.annotationFilters');
      case LeftCanvasPanelType.Debug:
        return 'Debug';
      default:
        return null;
    }
  });

  readonly rightCanvasPanelData = this.sharedGraphicalTakeoffApi.rightCanvasPanelData;
  readonly isSearchTextVisible = this.sharedGraphicalTakeoffFacade.isSearchTextVisible;
  readonly enableTextSearchTool = this.featureFlagsApi.getFlagStatus('TruEst_LC_2DCanvas_TextSearch');
  private searchTextResizeObserver: ResizeObserver | null = null;

  readonly searchTextPopupLeft = signal(0);

  displayHoverPanel = false;
  hoverPanelPosition = {
    position: 'absolute',
    top: '100px',
    left: '100px',
    height: 'inherit',
    overflow: 'visible',
  };

  readonly isMeasurementSummaryDownloadInProgress = this.measurementsApi.isSummaryDownloadInProgress;

  readonly isMeasurementSummaryOpen = this.measurementsApi.isSummaryOpen;

  isOpenAddImage = false;

  /** Keyboard shortcuts which don't have an equivalent toolbar button */
  readonly keyboardShortcutsDataSource = computed(() => {
    const result: KeyboardShortcutData[] = [];

    result.push(this.keyboardShortcutConfig.cancelRun);
    result.push(this.keyboardShortcutConfig.copy);
    result.push(this.keyboardShortcutConfig.paste);
    result.push(this.keyboardShortcutConfig.undo);
    result.push(this.keyboardShortcutConfig.disconnect);
    result.push(this.keyboardShortcutConfig.uncount);
    result.push(
      this.keyboardShortcutConfig.combineKeyboardShortcuts([
        this.keyboardShortcutConfig.uncount,
        this.keyboardShortcutConfig.disconnect,
      ])
    );
    result.push(this.keyboardShortcutConfig.togglePolarOverride);
    result.push(
      this.keyboardShortcutConfig.combineKeyboardShortcuts([
        this.keyboardShortcutConfig.togglePolarOverride,
        this.keyboardShortcutConfig.uncount,
      ])
    );
    result.push(this.keyboardShortcutConfig.autoCountSearch);
    result.push(this.keyboardShortcutConfig.addToRun);
    result.push(this.keyboardShortcutConfig.nextDrawing);
    result.push(this.keyboardShortcutConfig.previousDrawing);
    result.push(this.keyboardShortcutConfig.previouslySelectedDrawing);
    result.push(this.keyboardShortcutConfig.nextSelectedDrawing);
    result.push(this.keyboardShortcutConfig.openLayerSelector);
    result.push(this.keyboardShortcutConfig.openStyleSelector);
    result.push(this.keyboardShortcutConfig.manualRenameDrawing);

    if (this.sharedGraphicalTakeoffFeatures.addersElevation()) {
      result.push(this.keyboardShortcutConfig.toggleAddersAndElevations);
    }

    return result;
  });

  readonly isManageLayersVisible = toSignal(this.annotationLayersApi.isManageLayersVisible$);

  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private annotationsApi: AnnotationsApi,
    private annotationsFacade: AnnotationsFacade,
    private authenticateApi: AuthenticateApi,
    private autocountApi: AutocountApi,
    private canvasManager: CanvasManager,
    private drawingsApi: DrawingsApi,
    private drawingViewsApi: DrawingViewsApi,
    private estimatesApi: EstimatesApi,
    private keyboardShortcutConfig: GraphicalTakeoffKeyboardShortcutConfig,
    private linkedViewService: LinkedViewService,
    private measurementsApi: MeasurementsApi,
    private multiWindowService: MultiWindowService,
    private scalesService: ScalesService,
    private sharedGraphicalTakeoffApi: SharedGraphicalTakeoffApi,
    private featureFlagsApi: FeatureFlagsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private sharedGraphicalTakeoffFeatures: SharedGraphicalTakeoffFeatures,
    private stylesFacade: StylesFacade,
    private symbolPointsApi: SymbolPointsApi,
    private translocoService: TranslocoService,
    private elementRef: ElementRef
  ) {
    effect(() => {
      const context = this.symbolPointsApi.activeContext();

      // making use of untracked because handler may dispatch ngrx actions, leading to "Writing to signals is not allowed" errors
      untracked(() => {
        this.handleSymbolPointContextChange(context);
      });
    });

    effect(() => {
      const tool = this.sharedGraphicalTakeoffFacade.canvasTool();
      this.isOpenAddImage = tool?.name === AnnotationGroupType.image;
    });

    this.sharedGraphicalTakeoffApi.multiPageRunInfo$.pipe(takeUntilDestroyed()).subscribe((multiPageRunInfo) => {
      const leftCanvasPanelContext = this.sharedGraphicalTakeoffApi.leftCanvasPanelContext();

      if (multiPageRunInfo && leftCanvasPanelContext.type !== LeftCanvasPanelType.Drawings) {
        this.drawingTab.toggleMenu();
      }
    });

    effect(() => {
      const annotationLayersNavId = 'annotationLayers';

      const manageLayersVisible = this.isManageLayersVisible();
      if (manageLayersVisible) {
        this.sharedGraphicalTakeoffApi.setRightCanvasPanel({
          id: annotationLayersNavId,
          title: this.translocoService.translate('layersFeature.layerSection.manageLayer'),
          templateRef: this.manageLayersPanelTemplate,
          onClose: () => {
            if (this.isManageLayersVisible()) {
              this.annotationLayersApi.toggleManageLayers();
            }
          },
        });
      } else {
        this.sharedGraphicalTakeoffApi.closeRightCanvasPanel(annotationLayersNavId);
      }
    });
  }

  ngOnInit(): void {
    this.startSubscriptions();

    (this.multiWindowService.onMessage() as Observable<DetachedMessage>)
      .pipe(takeUntil(this.unsubscribe), distinctUntilChanged())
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

    this.takeoffIdToSelect
      ?.pipe(
        takeUntil(this.unsubscribe),
        filter((takeoffId) => Boolean(takeoffId))
      )
      .subscribe((takeoffId) => {
        this.sharedGraphicalTakeoffApi.selectAnnotationsByTakeoffIds({ takeoffIds: [takeoffId] });
      });

    this.defaultUserSettings = this.getDefaultUserSettings();

    this.drawingViewsApi.loadViewsForEstimate(this.selectedEstimateId);
  }

  ngAfterViewInit(): void {
    this.openScaleSelectMenu();

    const canvasLayout = this.elementRef.nativeElement.querySelector('#mep-canvas-layout') as HTMLElement;
    if (canvasLayout) {
      // check when canvas is initialized/resized and set the search text popup position near to the search icon from toolbar
      this.searchTextResizeObserver = new ResizeObserver(() => {
        this.updateSearchTextPopupPosition(canvasLayout);
      });
      this.searchTextResizeObserver.observe(canvasLayout);
    }
  }

  private updateSearchTextPopupPosition(canvasLayout: HTMLElement): void {
    const btnRect = this.mainToolbar?.getSearchTextButtonRect();
    if (btnRect) {
      const canvasRect = canvasLayout.getBoundingClientRect();
      this.searchTextPopupLeft.set(btnRect.left - canvasRect.left);
    }
  }

  private startSubscriptions() {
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
        if (
          !this.sharedGraphicalTakeoffApi.isMultiPageRunInProgress() &&
          !this.linkedViewService.isLinkingInProgress()
        ) {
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
          this.canvasManager.cancelRun(null);
        }

        if (drawingChanged) {
          this.resetAnnotations(this.activeDrawing.id);
          this.openScaleSelectMenu();
        }

        this.scaleMultiplier = null;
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

    this.handleSymbolPointToolCancelled();

    this.estimatesApi.selectedEstimate$.pipe(take(1)).subscribe((selectedEstimate) => {
      this.isMetric = selectedEstimate.measurementSystem === MeasurementSystem.MetricScale;
    });

    this.estimatesApi.selectedEstimateId$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe))
      .subscribe(async (estimateId) => {
        const jobStyles = await firstValueFrom(this.stylesFacade.jobStyles$);

        if (jobStyles.length > 0 && jobStyles[0].jobId === estimateId) {
          return;
        }

        const selectedEstimate = await firstValueFrom(this.estimatesApi.selectedEstimate$);
        this.stylesFacade.loadJobStyles(estimateId, selectedEstimate.industry);
      });
  }

  private handleSymbolPointToolCancelled() {
    const isCustomSymbolPointToolActive$ = this.sharedGraphicalTakeoffApi.canvasTool$.pipe(
      map((tool) => tool?.name === patternSearchToolName && tool.source === CanvasToolSource.customSymbolPoint)
    );

    isCustomSymbolPointToolActive$
      .pipe(distinctUntilChanged(), takeUntil(this.unsubscribe))
      .subscribe((isCustomSymbolPointToolActive) => {
        if (
          !isCustomSymbolPointToolActive &&
          this.symbolPointsApi.activeContext().type === SymbolPointContextType.drawing
        ) {
          this.symbolPointsApi.activeContext.set({ type: SymbolPointContextType.none });
        }
      });
  }

  private handleSymbolPointContextChange(context: SymbolPointContext) {
    if (context.type === SymbolPointContextType.drawing) {
      this.sharedGraphicalTakeoffApi.setCanvasTool(
        {
          name: patternSearchToolName,
          source: CanvasToolSource.customSymbolPoint,
        },
        false
      );
    } else {
      this.canvasManager.cancelRun(false);
    }
  }

  onCalibrateScaleChangeCancelled() {
    this.mainToolbar.openScaleSelector();
  }

  streamActiveScale() {
    this.drawingsApi.activeDrawingScale$.pipe(takeUntil(this.unsubscribe)).subscribe((activeScale) => {
      this.isScaleSet = !!activeScale;
    });
  }

  onSelectedDrawingChanged(selectedDrawing) {
    this.drawingsApi.selectDrawing(selectedDrawing.id);
  }

  private resetAnnotations(drawingId: string) {
    this.annotationsFacade.loadAnnotationsForDrawing(drawingId);
  }

  get isNoDrawing() {
    return !this.activeDrawing?.isDigitalDrawing;
  }
  get isPhysicalDrawing() {
    return !this.activeDrawing?.imagePath && !this.activeDrawing?.pngPath;
  }
  readonly isIsometricDrawingWithAnnotation$ = combineLatest([
    this.activeDrawing$,
    this.annotationsApi.annotationGroups$,
  ]).pipe(
    map(([activeDrawing, annotationGroups]) => {
      const isIsometric = activeDrawing?.scale?.scaleType === ScaleType.NoScale;
      return isIsometric && annotationGroups.length > 0;
    })
  );

  closeLeftCanvasPanel() {
    this.sharedGraphicalTakeoffApi.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.None });
  }

  closeRightCanvasPanel() {
    this.sharedGraphicalTakeoffApi.closeRightCanvasPanel();
  }

  //canvas toolbar related
  //Emits when the scale is changed on the canvas-toolbar.
  onScaleChanged = (scaleData) => {
    const scaleMultiplier = this.calculateScaleMultiplierRatio(scaleData.newScale, scaleData.previousScale);
    if (scaleMultiplier !== 1 && scaleMultiplier !== Infinity) {
      this.scaleMultiplier = scaleMultiplier;
    }

    this.drawingsApi.scaleChange(scaleData.newScale, this.activeDrawing, scaleMultiplier);

    this.isScaleSet = true;
  };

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
        filter((disabled) => {
          return !disabled && !this.isScaleSet;
        }),
        takeUntil(this.unsubscribe),
        take(1)
      )
      .subscribe(() => {
        setTimeout(() => {
          this.mainToolbar.openScaleSelector();
        }, 5);
      });
  }

  private getDefaultUserSettings() {
    return {
      userId: this.userId,
      userName: this.userName,
    };
  }

  ngOnDestroy(): void {
    this.unsubscribe.next();
    this.searchTextResizeObserver?.disconnect();
    this.sharedGraphicalTakeoffApi.closeRightCanvasPanel();
  }

  cancelRun() {
    this.sharedGraphicalTakeoffApi.cancelRun(false);
  }

  onCreateStyleCanceled() {
    this.stylesFacade.toggleCreateStyleDialog();
  }
}
