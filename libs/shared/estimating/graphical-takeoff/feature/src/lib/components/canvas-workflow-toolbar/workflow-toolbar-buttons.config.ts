import { Injectable } from '@angular/core';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';

@Injectable({
  providedIn: 'root',
})
export class WorkflowToolbarButtonsConfig {
  constructor(
    private annotationLayersApi: AnnotationLayersApi,
    private autocountApi: AutocountApi,
    private config: ToolbarButtonsConfig,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  private readonly canDrawAnnotations$ = combineLatest([
    this.sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$,
    this.autocountApi.activeContext$,
    this.drawingsApi.activeDrawingScale$,
  ]).pipe(
    map(([isDigitalDrawingLoaded, autocountContext, activeDrawingScale]) => {
      return (
        isDigitalDrawingLoaded &&
        activeDrawingScale?.id &&
        autocountContext.type !== AutocountContextType.ReviewingOnDrawing &&
        autocountContext.type !== AutocountContextType.AddingMissedSymbols
      );
    })
  );

  readonly autoCount: ToolbarButtonData = this.config.autoCount;

  readonly drawingCompare: ToolbarButtonData = {
    onClick: () => {
      const drawingCompareMode = this.drawingCompareApi.drawingCompareMode();
      this.drawingCompareApi.setDrawingCompareMode(!drawingCompareMode);
    },
    isActive$: this.drawingCompareApi.drawingCompareMode$,
    isDisabled$: combineLatest([
      this.canDrawAnnotations$,
      this.sharedGraphicalTakeoffFacade.takeoffEditingDisabled$,
    ]).pipe(map(([canDraw, takeoffEditingDisabled]) => !canDraw || takeoffEditingDisabled)),
    tooltipText$: of(this.translocoService.translate('canvas.drawingCompare')),
    icon$: of({ svgSrc: this.assetPath('drawing_compare.svg') }),
    dataTestId: 'canvasDrawingCompare',
  };

  readonly renameCurrentDrawing: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.renameCurrentDrawing();
    },
    isActive$: this.drawingsApi.renameContext$.pipe(
      map((renameDrawingContext) => {
        return renameDrawingContext !== 'none';
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('canvas.renameDrawing')),
    icon$: of({ svgSrc: this.assetPath('rename-drawing.svg') }),
    dataTestId: 'canvasRenameCurrentDrawing',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.renameDrawing)),
      description: this.translocoService.translate('canvas.renameDrawing'),
    },
  };

  readonly manageLayers: ToolbarButtonData = {
    onClick: () => {
      this.annotationLayersApi.toggleManageLayers();
    },
    isActive$: this.annotationLayersApi.isManageLayersVisible$,
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('layersFeature.layerSection.manageLayer')),
    icon$: of({ svgSrc: this.assetPath('manage-layers.svg') }),
    dataTestId: 'manageLayers',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
