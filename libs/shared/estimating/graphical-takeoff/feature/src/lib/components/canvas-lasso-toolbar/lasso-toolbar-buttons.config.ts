import { computed, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingViewsApi } from '@hcworkspace/shared/estimating/drawing-views/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LeftCanvasPanelType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/custom-assemblies/api';

@Injectable({
  providedIn: 'root',
})
export class LassoToolbarButtonsConfig {
  constructor(
    private drawingsApi: DrawingsApi,
    private drawingCompareApi: DrawingCompareApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private customAssembliesApi: CustomAssembliesApi,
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

   readonly showHidePreviewPanel: ToolbarButtonData = {
    onClick: () => {
      this.customAssembliesApi.onShowHideAISChedulesPreviewPanelClicked();
    },
    isActive$: of(true),
    isDisabled$: of(false),
    tooltipText$: of(this.translocoService.translate(this.translatePath('lasso'))),
    icon$: of({ svgSrc: this.assetPath('list-bulleted.svg') }),
    dataTestId: 'canvasToolShowHidePreviewPanel',
    dataProductId: 'showHidePreviewPanelToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.fitToWindow.key)),
      description: this.translocoService.translate(this.translatePath('lasso')),
    },
  };

  readonly lasso: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.zoomCanvasToFitViewport();
    },
    isActive$: of(false),
    isDisabled$: this.canvasBackgroundNotReady$,
    tooltipText$: of(this.translocoService.translate(this.translatePath('lasso'))),
    icon$: of({ svgSrc: this.assetPath('box-select.svg') }),
    dataTestId: 'canvasToolLasso',
    dataProductId: 'lassoToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.fitToWindow.key)),
      description: this.translocoService.translate(this.translatePath('lasso')),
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
    dataTestId: 'canvasToolZoomOut',
    dataProductId: 'zoomOutToolbarButton',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }

  private translatePath(translationName: string) {
    return `sharedGraphicalTakeoffFeature.takeoff.${translationName}`;
  }
}
