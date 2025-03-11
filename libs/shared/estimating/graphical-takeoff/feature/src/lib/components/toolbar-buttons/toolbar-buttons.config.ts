import { computed, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LeftNavigationType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, map, of } from 'rxjs';
import { FeatureFlags } from '../../../../../graphical-takeoff-flags';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from './toolbar-buttons.component';

@Injectable({
  providedIn: 'root',
})
export class ToolbarButtonsConfig {
  constructor(
    private autocountApi: AutocountApi,
    private detachedWindowService: DetachedWindowService,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private featureFlagsApi: FeatureFlagsApi,
    private linkedViewService: LinkedViewService,
    private measurementsApi: MeasurementsApi,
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
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(
        ([canDraw, isScaleNotSetOrIso]) =>
          !canDraw || (isScaleNotSetOrIso && this.detachedWindowService.isThisWindowDetached())
      )
    ),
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
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(
        ([canDraw, isScaleNotSetOrIso]) =>
          !canDraw || (isScaleNotSetOrIso && this.detachedWindowService.isThisWindowDetached())
      )
    ),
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
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(
        ([canDraw, isScaleNotSetOrIso]) =>
          !canDraw || (isScaleNotSetOrIso && this.detachedWindowService.isThisWindowDetached())
      )
    ),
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

  readonly pen: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.pen });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.pen;
      })
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('takeoff.footer.pen')),
    icon$: of({ svgSrc: this.assetPath('pen.svg') }),
    dataTestId: 'canvasToolPen',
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

  readonly legend: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLegend();
    },
    isActive$: this.sharedGraphicalTakeoffFacade.loadedDrawing$.pipe(
      map((drawing) => Boolean(drawing?.legend?.active))
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.loadedDrawing$.pipe(
      map((drawing) => {
        return this.translocoService.translate(drawing?.legend?.active ? 'canvas.legend.hide' : 'canvas.legend.show');
      })
    ),
    icon$: of({ svgSrc: this.assetPath('legend.svg') }),
    dataTestId: 'canvasToolLegend',
  };

  readonly toggleAnnotations: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleAnnotations();
    },
    isActive$: this.sharedGraphicalTakeoffFacade.areAnnotationsHidden$.pipe(
      map((areAnnotationsHidden) => areAnnotationsHidden)
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.areAnnotationsHidden$.pipe(
      map((areAnnotationsHidden) => {
        return this.translocoService.translate(
          areAnnotationsHidden ? 'takeoff.footer.showAnnotations' : 'takeoff.footer.hideAnnotations'
        );
      })
    ),
    icon$: this.sharedGraphicalTakeoffFacade.areAnnotationsHidden$.pipe(
      map((areAnnotationsHidden) => {
        return { svgSrc: this.assetPath(areAnnotationsHidden ? 'hide-annotations.svg' : 'show-annotations.svg') };
      })
    ),
    dataTestId: 'canvasToolToggleAnnotations',
  };

  readonly pointText: ToolbarButtonData = {
    onClick: () => {
      const pointText = this.sharedGraphicalTakeoffFacade.pointText();
      this.sharedGraphicalTakeoffFacade.setPointText(!pointText);
    },
    isActive$: this.sharedGraphicalTakeoffFacade.pointText$.pipe(map((isPointTextActive) => isPointTextActive)),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.pointText$.pipe(
      map((isPointTextActive) => {
        return this.translocoService.translate(isPointTextActive ? 'canvas.hidePointText' : 'canvas.showPointText');
      })
    ),
    icon$: of({ svgSrc: this.assetPath('pointText.svg') }),
    dataTestId: 'canvasToolPointText',
  };

  readonly crosshair: ToolbarButtonData = {
    onClick: () => {
      const isCrossHairEnabled = this.sharedGraphicalTakeoffFacade.isCrossHairEnabled();
      this.sharedGraphicalTakeoffFacade.toggleIsCrossHairEnabled(!isCrossHairEnabled);
    },
    isActive$: this.sharedGraphicalTakeoffFacade.isCrossHairEnabled$.pipe(
      map((isCrossHairEnabled) => isCrossHairEnabled)
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.isCrossHairEnabled$.pipe(
      map((isCrossHairEnabled) => {
        return this.translocoService.translate(
          isCrossHairEnabled ? 'takeoff.footer.deactivateCrosshair' : 'takeoff.footer.activateCrosshair'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('crosshairs.svg') }),
    dataTestId: 'canvasToolCrosshair',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.crosshairs)),
      description: this.translocoService.translate('takeoff.footer.activateCrosshair'),
    },
  };

  readonly polar: ToolbarButtonData = {
    onClick: () => {
      const isPolarModeActive = this.sharedGraphicalTakeoffFacade.polarMode();
      this.sharedGraphicalTakeoffFacade.setPolarMode(!isPolarModeActive);
    },
    isActive$: this.sharedGraphicalTakeoffFacade.polarMode$.pipe(map((isPolarModeActive) => isPolarModeActive)),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.polarMode$.pipe(
      map((isPolarModeActive) => {
        return this.translocoService.translate(
          isPolarModeActive ? 'takeoff.footer.deactivatePolarMode' : 'takeoff.footer.activatePolarMode'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('polar.svg') }),
    dataTestId: 'canvasToolPolar',
  };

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

  private readonly enableInAppMeasurementSummary = computed(
    () =>
      this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_InAppMeasurementSummary)() &&
      !this.featureFlagsApi.getFlagStatus(FeatureFlags.LC_3dQuantityTakeoff)()
  );

  private readonly isMeasurementSummaryOpen$ = toObservable(this.measurementsApi.isSummaryOpen);

  readonly measurementSummary: ToolbarButtonData = {
    onClick: () => {
      const isOpen = this.measurementsApi.isSummaryOpen();
      if (this.enableInAppMeasurementSummary()) {
        this.measurementsApi.setIsSummaryOpen(!isOpen);
      } else {
        this.measurementsApi.downloadSummary();
      }
    },
    isActive$: this.isMeasurementSummaryOpen$,
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('canvas.measurementSummary')),
    icon$: of({ svgSrc: this.assetPath('measurement-summary.svg') }),
    dataTestId: 'canvasMeasurementSummary',
  };

  readonly downloadActiveDrawing: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.downloadActiveDrawing();
    },
    isActive$: of(false),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('canvas.downloadActiveDrawing')),
    icon$: of({ svgSrc: this.assetPath('download-drawing.svg') }),
    dataTestId: 'canvasDownloadActiveDrawing',
  };

  readonly debug: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLeftNavigation({ type: LeftNavigationType.Debug });
    },
    isActive$: toObservable(
      computed(() => this.sharedGraphicalTakeoffFacade.leftNavigationContext().type === LeftNavigationType.Debug)
    ),
    isDisabled$: of(false),
    tooltipText$: of('Debug'),
    icon$: of({ svgSrc: this.assetPath('build.svg') }),
    dataTestId: 'canvasDebugTool',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
