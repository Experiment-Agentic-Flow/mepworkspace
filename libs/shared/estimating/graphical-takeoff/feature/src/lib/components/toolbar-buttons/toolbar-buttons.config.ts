import { computed, Injectable } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import {
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import {
  LeftCanvasPanelType,
  ToolbarButtonData,
  ToolbarButtonDataGroup,
} from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi, MeasurementsFeatures } from '@hcworkspace/shared/estimating/measurements/api';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';

@Injectable({
  providedIn: 'root',
})
export class ToolbarButtonsConfig {
  constructor(
    private autocountApi: AutocountApi,
    private detachedWindowService: DetachedWindowService,
    private drawingsApi: DrawingsApi,
    private linkedViewService: LinkedViewService,
    private measurementsApi: MeasurementsApi,
    private measurementsFeatures: MeasurementsFeatures,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private sharedUserCompanySettingsApi: SharedUserCompanySettingsApi,
    private translocoService: TranslocoService,
    private userSettingsApi: UserSettingsApi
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('rectangleWorkspace'))),
    icon$: of({ svgSrc: this.assetPath('rectangular-workspace.svg') }),
    id: 'canvasRectangleWorkspace',
    dataTestId: 'canvasRectangleWorkspace',
    dataProductId: 'rectangularWorkspaceToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.rectangularWorkspace.key)),
      description: this.translocoService.translate(this.translatePath('rectangleWorkspace')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('polygonWorkspace'))),
    icon$: of({ svgSrc: this.assetPath('polygon-workspace.svg') }),
    id: 'canvasPolygonWorkspace',
    dataTestId: 'canvasPolygonWorkspace',
    dataProductId: 'polygonWorkspaceToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.polygonWorkspace.key)),
      description: this.translocoService.translate(this.translatePath('polygonWorkspace')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('area'))),
    icon$: of({ svgSrc: this.assetPath('area.svg') }),
    id: 'canvasToolArea',
    dataTestId: 'canvasToolArea',
    dataProductId: 'areaTakeoffToolbarButton',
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('length'))),
    icon$: of({ svgSrc: this.assetPath('length.svg') }),
    id: 'canvasLengthTakeoff',
    dataTestId: 'canvasLengthTakeoff',
    dataProductId: 'lengthTakeoffToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.length.key)),
      description: this.translocoService.translate(this.translatePath('length')),
    },
  };

  readonly pathway: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.pathway });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.pathway;
      })
    ),
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(([canDraw, isScaleNotSetOrIso]) => !canDraw || isScaleNotSetOrIso)
    ),
    tooltipText$: of(this.translocoService.translate(this.translatePath('pathway'))),
    icon$: of({ svgSrc: this.assetPath('pathway.svg') }),
    id: 'canvasToolPathway',
    dataTestId: 'canvasToolPathway',
    dataProductId: 'pathwayToolbarButton',
  };

  readonly avoidanceArea: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: AnnotationGroupType.avoidanceArea });
    },
    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTools) => {
        return canvasTools?.name === AnnotationGroupType.avoidanceArea;
      })
    ),
    isDisabled$: combineLatest([this.canDrawAnnotations$, this.isScaleNotSetOrIso$]).pipe(
      map(([canDraw, isScaleNotSetOrIso]) => !canDraw || isScaleNotSetOrIso)
    ),
    tooltipText$: of(this.translocoService.translate(this.translatePath('avoidanceArea'))),
    icon$: of({ svgSrc: this.assetPath('avoidance-area.svg') }),
    id: 'canvasToolAvoidanceArea',
    dataTestId: 'canvasToolAvoidanceArea',
    dataProductId: 'avoidanceAreaToolbarButton',
  };

  readonly autoBranching: ToolbarButtonDataGroup = {
    buttons: [this.pathway, this.avoidanceArea],
    key: 'auto-branching-tools',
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('count'))),
    icon$: of({ svgSrc: this.assetPath('pointGroup.svg') }),
    id: 'canvasToolManualCount',
    dataTestId: 'canvasToolManualCount',
    dataProductId: 'manualCountTakeoffToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.count.key)),
      description: this.translocoService.translate(this.translatePath('count')),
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('autoCount'))),
    icon$: of({ svgSrc: this.assetPath('autoCount.svg') }),
    id: 'canvasToolAutoCount',
    dataTestId: 'canvasToolAutoCount',
    dataProductId: 'autoCountTopToolbarButton',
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('polygon'))),
    icon$: of({ svgSrc: this.assetPath('polygon.svg') }),
    id: 'canvasToolPolygon',
    dataTestId: 'canvasToolPolygon',
    dataProductId: 'polygonToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.polygon.key)),
      description: this.translocoService.translate(this.translatePath('polygon')),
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('rectangle'))),
    icon$: of({ svgSrc: this.assetPath('rectangle.svg') }),
    id: 'canvasToolRectangle',
    dataTestId: 'canvasToolRectangle',
    dataProductId: 'rectangleToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.rectangle.key)),
      description: this.translocoService.translate(this.translatePath('rectangle')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('circle'))),
    icon$: of({ svgSrc: this.assetPath('circle.svg') }),
    id: 'canvasToolCircle',
    dataTestId: 'canvasToolCircle',
    dataProductId: 'circleToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.circle.key)),
      description: this.translocoService.translate(this.translatePath('circle')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('note'))),
    icon$: of({ svgSrc: this.assetPath('sticky-note.svg') }),
    id: 'canvasToolNote',
    dataTestId: 'canvasToolNote',
    dataProductId: 'noteToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.note.key)),
      description: this.translocoService.translate(this.translatePath('note')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('arrow'))),
    icon$: of({ svgSrc: this.assetPath('arrow.svg') }),
    id: 'canvasToolArrow',
    dataTestId: 'canvasToolArrow',
    dataProductId: 'arrowToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.arrow.key)),
      description: this.translocoService.translate(this.translatePath('arrow')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('lineHighlighter'))),
    icon$: of({ svgSrc: this.assetPath('highlighter-line.svg') }),
    id: 'canvasHighlighterLine',
    dataTestId: 'canvasHighlighterLine',
    dataProductId: 'lineHighlighterToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.lineHighlighter.key)),
      description: this.translocoService.translate(this.translatePath('lineHighlighter')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('freeHandHighlighter'))),
    icon$: of({ svgSrc: this.assetPath('highlighter-freehand.svg') }),
    id: 'canvasFreeHandHighlighter',
    dataTestId: 'canvasFreeHandHighlighter',
    dataProductId: 'freehandHighlighterToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.freehandHighlighter.key)),
      description: this.translocoService.translate(this.translatePath('freeHandHighlighter')),
    },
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('pen'))),
    icon$: of({ svgSrc: this.assetPath('pen.svg') }),
    id: 'canvasToolPen',
    dataTestId: 'canvasToolPen',
    dataProductId: 'penToolbarButton',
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('dimension'))),
    icon$: of({ svgSrc: this.assetPath('measure.svg') }),
    id: 'canvasToolDimensionLine',
    dataTestId: 'canvasToolDimensionLine',
    dataProductId: 'dimensionToolbarButton',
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
    tooltipText$: of(this.translocoService.translate(this.translatePath('linkedView'))),
    icon$: of({ svgSrc: this.assetPath('link.svg') }),
    id: 'canvasLinkedView',
    dataTestId: 'canvasLinkedView',
    dataProductId: 'linkedViewToolbarButton',
  };

  readonly image: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.setCanvasTool({ name: AnnotationGroupType.image }, false);
    },
    isActive$: of(false),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.addImage')),
    icon$: of({ svgSrc: this.assetPath('add-image.svg') }),
    id: 'canvasAddImage',
    dataTestId: 'canvasAddImage',
    dataProductId: 'addImageToolbarButton',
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
        return this.translocoService.translate(
          drawing?.legend?.active
            ? 'sharedGraphicalTakeoffFeature.canvas.legend.hide'
            : 'sharedGraphicalTakeoffFeature.canvas.legend.show'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('legend.svg') }),
    id: 'canvasToolLegend',
    dataTestId: 'canvasToolLegend',
    dataProductId: 'legendToolbarButton',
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
          areAnnotationsHidden ? this.translatePath('showAnnotations') : this.translatePath('hideAnnotations')
        );
      })
    ),
    icon$: this.sharedGraphicalTakeoffFacade.areAnnotationsHidden$.pipe(
      map((areAnnotationsHidden) => {
        return { svgSrc: this.assetPath(areAnnotationsHidden ? 'hide-annotations.svg' : 'show-annotations.svg') };
      })
    ),
    id: 'canvasToolToggleAnnotations',
    dataTestId: 'canvasToolToggleAnnotations',
    dataProductId: 'toggleAnnotationsToolbarButton',
  };

  readonly pointText: ToolbarButtonData = {
    onClick: () => {
      const pointText = this.sharedGraphicalTakeoffFacade.pointText();
      this.sharedGraphicalTakeoffFacade.setPointText(pointText === 'never' ? 'always' : 'never');
    },
    isActive$: this.sharedGraphicalTakeoffFacade.pointText$.pipe(map((v) => v !== 'never')),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.pointText$.pipe(
      map((v) => {
        return this.translocoService.translate(
          v !== 'never'
            ? 'sharedGraphicalTakeoffFeature.canvas.hidePointText'
            : 'sharedGraphicalTakeoffFeature.canvas.showPointText'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('pointText.svg') }),
    id: 'canvasToolPointText',
    dataTestId: 'canvasToolPointText',
    dataProductId: 'togglePointTextToolbarButton',
  };

  readonly segmentLength: ToolbarButtonData = {
    onClick: () => {
      const current = this.sharedGraphicalTakeoffFacade.segmentLength();
      const next = current === 'always' ? 'whenSelected' : current === 'whenSelected' ? 'never' : 'always';
      this.sharedGraphicalTakeoffFacade.setSegmentLength(next);
    },
    isActive$: this.sharedGraphicalTakeoffFacade.segmentLength$.pipe(map((v) => v !== 'never')),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.segmentLength$.pipe(
      map((v) => {
        return this.translocoService.translate(
          v === 'always'
            ? 'sharedGraphicalTakeoffFeature.canvas.showSegmentLengthWhenSelected'
            : v === 'whenSelected'
              ? 'sharedGraphicalTakeoffFeature.canvas.hideSegmentLengths'
              : 'sharedGraphicalTakeoffFeature.canvas.showSegmentLengthAlways'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('length.svg') }),
    id: 'canvasToolSegmentLength',
    dataTestId: 'canvasToolSegmentLength',
    dataProductId: 'toggleSegmentLengthToolbarButton',
  };

  readonly verticalLength: ToolbarButtonData = {
    onClick: () => {
      const current = this.sharedGraphicalTakeoffFacade.verticalLength();
      const next = current === 'always' ? 'whenSelected' : current === 'whenSelected' ? 'never' : 'always';
      this.sharedGraphicalTakeoffFacade.setVerticalLength(next);
    },
    isActive$: this.sharedGraphicalTakeoffFacade.verticalLength$.pipe(map((v) => v !== 'never')),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedGraphicalTakeoffFacade.verticalLength$.pipe(
      map((v) => {
        return this.translocoService.translate(
          v === 'always'
            ? 'sharedGraphicalTakeoffFeature.canvas.showVerticalLengthWhenSelected'
            : v === 'whenSelected'
              ? 'sharedGraphicalTakeoffFeature.canvas.hideVerticalLengths'
              : 'sharedGraphicalTakeoffFeature.canvas.showVerticalLengthAlways'
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('measure.svg') }),
    id: 'canvasToolVerticalLength',
    dataTestId: 'canvasToolVerticalLength',
    dataProductId: 'toggleVerticalLengthToolbarButton',
  };

  readonly searchText: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleSearchText();
    },
    isActive$: toObservable(this.sharedGraphicalTakeoffFacade.isSearchTextVisible),
    isDisabled$: of(false),
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.searchText')),
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.textSearch.key)),
      description: this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.searchText'),
      allowIn: ['INPUT'],
    },
    icon$: of({ svgSrc: this.assetPath('search-text.svg') }),
    id: 'canvasToolSearchText',
    dataTestId: 'canvasToolSearchText',
    dataProductId: 'toggleSearchTextToolbarButton',
  };

  readonly crosshair: ToolbarButtonData = {
    onClick: () => {
      const isCrossHairEnabled = this.sharedUserCompanySettingsApi.canvasSettings().crossHairEnabled;
      this.userSettingsApi.updateUserSettings('canvasSettings.crossHairEnabled', !isCrossHairEnabled);
    },
    isActive$: this.sharedUserCompanySettingsApi.canvasSettings$.pipe(
      map((canvasSettings) => canvasSettings.crossHairEnabled)
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedUserCompanySettingsApi.canvasSettings$.pipe(
      map((canvasSettings) => {
        return this.translocoService.translate(
          canvasSettings.crossHairEnabled
            ? this.translatePath('deactivateCrosshair')
            : this.translatePath('activateCrosshair')
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('crosshairs.svg') }),
    id: 'canvasToolCrosshair',
    dataTestId: 'canvasToolCrosshair',
    dataProductId: 'crosshairToolbarButton',
    keyboardShortcut: {
      combo$: this.stateService.keyboardShortcuts$.pipe(map((combos) => combos.crosshairs.key)),
      description: this.translocoService.translate(this.translatePath('activateCrosshair')),
    },
  };

  readonly polar: ToolbarButtonData = {
    onClick: () => {
      const isPolarModeEnabled = this.sharedUserCompanySettingsApi.canvasSettings().polarModeEnabled;
      this.userSettingsApi.updateUserSettings('canvasSettings.polarModeEnabled', !isPolarModeEnabled);
    },
    isActive$: this.sharedUserCompanySettingsApi.canvasSettings$.pipe(
      map((canvasSettings) => canvasSettings?.polarModeEnabled)
    ),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: this.sharedUserCompanySettingsApi.canvasSettings$.pipe(
      map((canvasSettings) => {
        return this.translocoService.translate(
          canvasSettings.polarModeEnabled
            ? this.translatePath('deactivatePolarMode')
            : this.translatePath('activatePolarMode')
        );
      })
    ),
    icon$: of({ svgSrc: this.assetPath('polar.svg') }),
    id: 'canvasToolPolar',
    dataTestId: 'canvasToolPolar',
    dataProductId: 'polarToolbarButton',
  };

  private readonly isMeasurementSummaryOpen$ = toObservable(this.measurementsApi.isSummaryOpen);

  readonly measurementSummary: ToolbarButtonData = {
    onClick: () => {
      const isOpen = this.measurementsApi.isSummaryOpen();
      if (this.measurementsFeatures.inAppSummary()) {
        this.measurementsApi.setIsSummaryOpen(!isOpen);
      } else {
        this.measurementsApi.downloadSummary();
      }
    },
    isActive$: this.isMeasurementSummaryOpen$,
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.measurementSummary')),
    icon$: of({ svgSrc: this.assetPath('measurement-summary.svg') }),
    id: 'canvasMeasurementSummary',
    dataTestId: 'canvasMeasurementSummary',
    dataProductId: 'measurementSummaryToolbarButton',
  };

  readonly downloadActiveDrawing: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.downloadActiveDrawing();
    },
    isActive$: of(false),
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.downloadActiveDrawing')),
    icon$: of({ svgSrc: this.assetPath('download-drawing.svg') }),
    id: 'canvasDownloadActiveDrawing',
    dataTestId: 'canvasDownloadActiveDrawing',
    dataProductId: 'downloadActiveDrawingToolbarButton',
  };

  readonly debug: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel({ type: LeftCanvasPanelType.Debug });
    },
    isActive$: toObservable(
      computed(() => this.sharedGraphicalTakeoffFacade.leftCanvasPanelContext().type === LeftCanvasPanelType.Debug)
    ),
    isDisabled$: of(false),
    tooltipText$: of('Debug'),
    icon$: of({ svgSrc: this.assetPath('build.svg') }),
    id: 'canvasDebugTool',
    dataTestId: 'canvasDebugTool',
    dataProductId: 'debugToolbarButton',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }

  private translatePath(translationName: string) {
    return `sharedGraphicalTakeoffFeature.takeoff.${translationName}`;
  }
}
