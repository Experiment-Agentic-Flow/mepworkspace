import { computed, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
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

  readonly select: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.select);
    },
    isActive$: toObservable(computed(() => this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.select)),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.select')),
    icon$: of({ svgSrc: this.assetPath('select.svg') }),
    dataTestId: 'canvasToolSelect',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.select)),
      description: this.translocoService.translate('takeoff.footer.select'),
    },
  };

  readonly pan: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.pan);
    },
    isActive$: toObservable(computed(() => this.sharedGraphicalTakeoffFacade.canvasMode() === MODES.pan)),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.pan')),
    icon$: of({ svgSrc: this.assetPath('pan.svg') }),
    dataTestId: 'canvasToolPan',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.pan)),
      description: this.translocoService.translate('takeoff.footer.pan'),
    },
  };

  readonly zoomIn: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasWithStep(1.25);
    },
    isActive$: of(false),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.zoomIn')),
    icon$: of({ svgSrc: this.assetPath('zoom-in.svg') }),
    dataTestId: 'canvasToolZoomIn',
  };

  readonly zoomOut: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasWithStep(-1.25);
    },
    isActive$: of(false),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.zoomOut')),
    icon$: of({ svgSrc: this.assetPath('zoom-out.svg') }),
    dataTestId: 'canvasToolZoomOut',
  };

  readonly actualSize: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasToActualSize();
    },
    isActive$: of(false),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.actualSize')),
    icon$: of({ svgSrc: this.assetPath('actual-size.svg') }),
    dataTestId: 'canvasToolZoomActualSize',
  };

  readonly fitToWindow: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasToFitViewport();
    },
    isActive$: of(false),
    isDisabled$: this.selectedDrawingLoaded$.pipe(map((selectedDrawingLoaded) => !selectedDrawingLoaded)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.fitToWindow')),
    icon$: of({ svgSrc: this.assetPath('fitToWindow.svg') }),
    dataTestId: 'canvasToolFitToWindow',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.fitToWindow)),
      description: this.translocoService.translate('takeoff.footer.fitToWindow'),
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
    isDisabled$: combineLatest([this.selectedDrawingLoaded$, this.canRotateDrawing$]).pipe(
      map(([selectedDrawingLoaded, canRotate]) => !selectedDrawingLoaded || !canRotate)
    ),
    tooltipText$: this.canRotateDrawing$.pipe(
      map((canRotate) =>
        this.translocoService.translate(
          canRotate ? 'drawingsFeature.takeoff.footer.rotateLeft' : 'drawingsFeature.takeoff.footer.unableToRotate'
        )
      )
    ),
    icon$: of({ svgSrc: this.assetPath('rotate-left.svg') }),
    dataTestId: 'rotateDrawingLeft',
  };

  readonly rotateDrawingRight: ToolbarButtonData = {
    onClick: () => {
      this.drawingsApi.rotateSelectedDrawing(90);
    },
    isActive$: of(false),
    isDisabled$: combineLatest([this.selectedDrawingLoaded$, this.canRotateDrawing$]).pipe(
      map(([selectedDrawingLoaded, canRotate]) => !selectedDrawingLoaded || !canRotate)
    ),
    tooltipText$: this.canRotateDrawing$.pipe(
      map((canRotate) =>
        this.translocoService.translate(
          canRotate ? 'drawingsFeature.takeoff.footer.rotateRight' : 'drawingsFeature.takeoff.footer.unableToRotate'
        )
      )
    ),
    icon$: of({ svgSrc: this.assetPath('rotate-right.svg') }),
    dataTestId: 'rotateDrawingRight',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
