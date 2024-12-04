import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LinkedViewService } from '../../services/linked-view.service';
import { ToolbarButtonData } from './toolbar-buttons.component';

@Injectable({
  providedIn: 'root',
})
export class ToolbarButtonsConfig {
  constructor(
    private autocountApi: AutocountApi,
    private drawingsApi: DrawingsApi,
    private linkedViewService: LinkedViewService,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private translocoService: TranslocoService
  ) {}

  private readonly canDrawAnnotations$ = combineLatest([
    this.sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$,
    this.autocountApi.activeContext$,
    this.drawingsApi.activeDrawingScale$,
  ]).pipe(
    map(([isDigitalDrawingLoaded, autocountContext, loadedDrawingScale]) => {
      return (
        isDigitalDrawingLoaded &&
        loadedDrawingScale?.id &&
        autocountContext.type !== AutocountContextType.ReviewingOnDrawing &&
        autocountContext.type !== AutocountContextType.AddingMissedSymbols
      );
    })
  );

  private readonly isScaleNotSetOrIso$ = this.drawingsApi.activeDrawingScale$.pipe(
    map((scale) => !scale || scale.scaleType === ScaleType.NoScale)
  );

  readonly rectangularWorkspace: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.rectangularWorkspace });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.rectangularWorkspace;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.rectangleWorkspace')),
    icon$: of({ svgSrc: this.assetPath('rectangular-workspace.svg') }),
    dataTestId: 'canvasRectangleWorkspace',
  };

  readonly polygonWorkspace: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.polygonWorkspace });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.polygonWorkspace;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.polygonWorkspace')),
    icon$: of({ svgSrc: this.assetPath('polygon-workspace.svg') }),
    dataTestId: 'canvasPolygonWorkspace',
  };

  readonly areaTakeoff: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.areaTakeoff });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.areaTakeoff;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.area')),
    icon$: of({ svgSrc: this.assetPath('area.svg') }),
    dataTestId: 'canvasToolArea',
  };

  readonly lengthTakeoff: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.lengthTakeoff });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.lengthTakeoff;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.length')),
    icon$: of({ svgSrc: this.assetPath('length.svg') }),
    dataTestId: 'canvasLengthTakeoff',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.length)),
      description: this.translocoService.translate('takeoff.footer.length'),
    },
  };

  readonly manualCountTakeoff: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.manualCountTakeoff });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.manualCountTakeoff;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.count')),
    icon$: of({ svgSrc: this.assetPath('pointGroup.svg') }),
    dataTestId: 'canvasToolManualCount',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.count)),
      description: this.translocoService.translate('takeoff.footer.count'),
    },
  };

  readonly autoCount: ToolbarButtonData = {
    onClick: () => {
      this.autocountApi.toggleListingResults();
    },
    isActive$: this.autocountApi.activeContext$.pipe(
      map((context) => {
        return context.type === AutocountContextType.ListingResults;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.autoCount')),
    icon$: of({ svgSrc: this.assetPath('autoCount.svg') }),
    dataTestId: 'canvasToolAutoCount',
  };

  readonly polygon: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.polygon });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.polygon;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.polygon')),
    icon$: of({ svgSrc: this.assetPath('polygon.svg') }),
    dataTestId: 'canvasToolPolygon',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.polygon)),
      description: this.translocoService.translate('takeoff.footer.polygon'),
    },
  };

  readonly rectangle: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.rectangle });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.rectangle;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.rectangle')),
    icon$: of({ svgSrc: this.assetPath('rectangle.svg') }),
    dataTestId: 'canvasToolRectangle',
  };

  readonly circle: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.circle });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.circle;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.circle')),
    icon$: of({ svgSrc: this.assetPath('circle.svg') }),
    dataTestId: 'canvasToolCircle',
  };

  readonly note: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.note });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.note;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.note')),
    icon$: of({ svgSrc: this.assetPath('sticky-note.svg') }),
    dataTestId: 'canvasToolNote',
  };

  readonly arrow: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.arrow });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.arrow;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.arrow')),
    icon$: of({ svgSrc: this.assetPath('arrow.svg') }),
    dataTestId: 'canvasToolArrow',
  };

  readonly lineHighlighter: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.lineHighlighter });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.lineHighlighter;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.highlighter')),
    icon$: of({ svgSrc: this.assetPath('highlighter-line.svg') }),
    dataTestId: 'canvasHighlighterLine',
  };

  readonly freehandHighlighter: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.freehandHighlighter });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.freehandHighlighter;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.freeHandHighlighter')),
    icon$: of({ svgSrc: this.assetPath('highlighter-freehand.svg') }),
    dataTestId: 'canvasFreeHandHighlighter',
  };

  readonly dimension: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.dimension });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.dimension;
      })
    ),
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(([canDraw, isScaleNotSetOrIso]) => !canDraw || isScaleNotSetOrIso)
    ),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.dimension')),
    icon$: of({ svgSrc: this.assetPath('measure.svg') }),
    dataTestId: 'canvasToolDimensionLine',
  };

  readonly linkedView: ToolbarButtonData = {
    onClick: () => {
      this.linkedViewService.beginLinkingViews();
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.linkedView;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.linkedView')),
    icon$: of({ svgSrc: this.assetPath('link.svg') }),
    dataTestId: 'canvasLinkedView',
  };

  readonly image: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.setCanvasTool({ name: AnnotationGroupType.image }, false);
    },
    isActive$: of(false),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('canvas.addImage')),
    icon$: of({ svgSrc: this.assetPath('add-image.svg') }),
    dataTestId: 'canvasAddImage',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
