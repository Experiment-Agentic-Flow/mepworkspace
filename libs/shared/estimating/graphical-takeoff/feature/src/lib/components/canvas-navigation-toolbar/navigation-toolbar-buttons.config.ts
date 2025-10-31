import { computed, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LeftCanvasPanelType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';

@Injectable({
  providedIn: 'root',
})
export class NavigationToolbarButtonsConfig {
  constructor(
    private annotationsApi: AnnotationsApi,
    private drawingsApi: DrawingsApi,
    private drawingCompareApi: DrawingCompareApi,
    private drawingViewsApi: DrawingViewsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  private readonly selectedDrawingLoaded$ = combineLatest([
    this.sharedGraphicalTakeoffFacade.loadedDrawingId$,
    this.drawingsApi.selectedDrawing$,
  ]).pipe(
    map(([loadedDrawingId, selectedDrawing]) => Boolean(selectedDrawing && selectedDrawing.id === loadedDrawingId))
  );

  private readonly drawingCompareAlignmentInProgress$ = toObservable(this.drawingCompareApi.isAlignmentInProgress);

  private readonly canvasBackgroundNotReady$ = combineLatest([
    this.selectedDrawingLoaded$,
    this.drawingCompareAlignmentInProgress$,
  ]).pipe(
    map(([selectedDrawingLoaded, drawingCompareAlignmentInProgress]) => {
      // during drawing compare we can't use loadedDrawingId to check if background is loaded
      return !selectedDrawingLoaded && !drawingCompareAlignmentInProgress;
    })
  );

  readonly select: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.select);
    },
    isActive$: toObservable(computed(() => this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.select)),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('select'))),
    icon$: of({ svgSrc: this.assetPath('select.svg') }),
    id: 'canvasToolSelect',
    dataTestId: 'canvasToolSelect',
    dataProductId: 'selectToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.select.key)),
      description: this.translocoService.translate(this.translatePath('select')),
    },
  };

  readonly pan: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.pan);
    },
    isActive$: toObservable(computed(() => this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan)),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('pan'))),
    icon$: of({ svgSrc: this.assetPath('pan.svg') }),
    id: 'canvasToolPan',
    dataTestId: 'canvasToolPan',
    dataProductId: 'panToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.pan.key)),
      description: this.translocoService.translate(this.translatePath('pan')),
    },
  };

  readonly zoomIn: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasWithStep(1.25);
    },
    isActive$: of(false),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('zoomIn'))),
    icon$: of({ svgSrc: this.assetPath('zoom-in.svg') }),
    id: 'canvasToolZoomIn',
    dataTestId: 'canvasToolZoomIn',
    dataProductId: 'zoomInToolbarButton',
  };

  readonly zoomOut: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasWithStep(-1.25);
    },
    isActive$: of(false),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('zoomOut'))),
    icon$: of({ svgSrc: this.assetPath('zoom-out.svg') }),
    id: 'canvasToolZoomOut',
    dataTestId: 'canvasToolZoomOut',
    dataProductId: 'zoomOutToolbarButton',
  };

  readonly actualSize: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasToActualSize();
    },
    isActive$: of(false),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('actualSize'))),
    icon$: of({ svgSrc: this.assetPath('actual-size.svg') }),
    id: 'canvasToolZoomActualSize',
    dataTestId: 'canvasToolZoomActualSize',
    dataProductId: 'actualSizeToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.actualSize.key)),
      description: this.translocoService.translate(this.translatePath('actualSize')),
    },
  };

  readonly fitToWindow: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasToFitViewport();
    },
    isActive$: of(false),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('fitToWindow'))),
    icon$: of({ svgSrc: this.assetPath('fitToWindow.svg') }),
    id: 'canvasToolFitToWindow',
    dataTestId: 'canvasToolFitToWindow',
    dataProductId: 'fitToWindowToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.fitToWindow.key)),
      description: this.translocoService.translate(this.translatePath('fitToWindow')),
    },
  };

  private readonly canRotateDrawing$ = combineLatest([
    this.annotationsApi.annotationGroups$,
    this.drawingsApi.selectedDrawing$,
    this.drawingViewsApi.allViews$,
  ]).pipe(
    map(([annotationGroups, activeDrawing, drawingViews]) => {
      return Boolean(
        !annotationGroups.length &&
          activeDrawing &&
          !activeDrawing.transformMatrix &&
          !drawingViews.some((view) => view.drawingId === activeDrawing.id)
      );
    })
  );

  readonly rotateDrawingLeft: ToolbarButtonData = {
    onClick: () => {
      this.drawingsApi.rotateSelectedDrawing(-90);
    },
    isActive$: of(false),
    isDisabled$: combineLatest([this.canvasBackgroundNotReady$, this.canRotateDrawing$]).pipe(
      map(([canvasBackgroundNotReady, canRotate]) => canvasBackgroundNotReady || !canRotate)
    ),
    tooltipText$: this.canRotateDrawing$.pipe(
      map((canRotate) =>
        this.translocoService.translate(
          canRotate ? 'drawingsFeature.takeoff.footer.rotateLeft' : 'drawingsFeature.takeoff.footer.unableToRotate'
        )
      )
    ),
    icon$: of({ svgSrc: this.assetPath('rotate-left.svg') }),
    id: 'rotateDrawingLeft',
    dataTestId: 'rotateDrawingLeft',
    dataProductId: 'rotateDrawingLeftToolbarButton',
  };

  readonly rotateDrawingRight: ToolbarButtonData = {
    onClick: () => {
      this.drawingsApi.rotateSelectedDrawing(90);
    },
    isActive$: of(false),
    isDisabled$: combineLatest([this.canvasBackgroundNotReady$, this.canRotateDrawing$]).pipe(
      map(([canvasBackgroundNotReady, canRotate]) => canvasBackgroundNotReady || !canRotate)
    ),
    tooltipText$: this.canRotateDrawing$.pipe(
      map((canRotate) =>
        this.translocoService.translate(
          canRotate ? 'drawingsFeature.takeoff.footer.rotateRight' : 'drawingsFeature.takeoff.footer.unableToRotate'
        )
      )
    ),
    icon$: of({ svgSrc: this.assetPath('rotate-right.svg') }),
    id: 'rotateDrawingRight',
    dataTestId: 'rotateDrawingRight',
    dataProductId: 'rotateDrawingRightToolbarButton',
  };

  readonly drawingsPanel: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Drawings });
    },
    isActive$: toObservable(
      computed(() => this.sharedGraphicalTakeoffFacade.leftCanvasPanelContext().type === LeftCanvasPanelType.Drawings)
    ),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate('sharedAnnotations.drawingsPanel.drawings')),
    icon$: of({ svgSrc: this.assetPath('select-drawings.svg') }),
    id: 'drawingsPanel',
    dataTestId: 'drawingsList',
    dataProductId: 'drawingsPanelToolbarButton',
  };

  readonly viewsPanel: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Views });
    },
    isActive$: toObservable(
      computed(() => this.sharedGraphicalTakeoffFacade.leftCanvasPanelContext().type === LeftCanvasPanelType.Views)
    ),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate('sharedAnnotations.views.views')),
    icon$: of({ svgSrc: this.assetPath('views.svg') }),
    id: 'viewsPanel',
    dataTestId: 'views',
    dataProductId: 'viewsPanelToolbarButton',
  };

  readonly annotationFiltersPanel: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.AnnotationFilters });
    },
    isActive$: toObservable(
      computed(
        () => this.sharedGraphicalTakeoffFacade.leftCanvasPanelContext().type === LeftCanvasPanelType.AnnotationFilters
      )
    ),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate('sharedAnnotations.filters.annotationFilters')),
    icon$: of({ svgSrc: this.assetPath('filter.svg') }),
    id: 'annotationFiltersPanel',
    dataTestId: 'filterAnnotations',
    dataProductId: 'annotationFiltersPanelToolbarButton',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }

  private translatePath(translationName: string) {
    return `sharedGraphicalTakeoffFeature.takeoff.${translationName}`;
  }
}
