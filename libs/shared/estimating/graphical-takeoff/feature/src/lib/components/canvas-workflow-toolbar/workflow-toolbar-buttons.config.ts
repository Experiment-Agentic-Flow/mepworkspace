import { computed, Injectable, Signal } from '@angular/core';
import { toObservable } from '@angular/core/rxjs-interop';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { annotationDetailsCanvasPanelId } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@jsverse/transloco';
import { combineLatest, map, of } from 'rxjs';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';
import { SharedGraphicalTakeoffAdditionalToolbarButtons } from 'libs/shared/estimating/graphical-takeoff/api/src/lib/shared-graphical-takeoff.config';

@Injectable({
  providedIn: 'root',
})
export class WorkflowToolbarButtonsConfig {
  constructor(
    private annotationsApi: AnnotationsApi,
    private annotationLayersApi: AnnotationLayersApi,
    private autocountApi: AutocountApi,
    private config: ToolbarButtonsConfig,
    private drawingCompareApi: DrawingCompareApi,
    private drawingsApi: DrawingsApi,
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly sharedGraphicalTakeoffAdditionalToolbarButtons: SharedGraphicalTakeoffAdditionalToolbarButtons,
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

  private readonly isAnnotationDetailsPanelOpen = computed(
    () => this.sharedGraphicalTakeoffFacade.rightCanvasPanelData()?.id === annotationDetailsCanvasPanelId
  );
  private readonly isAnnotationDetailsPanelOpen$ = toObservable(this.isAnnotationDetailsPanelOpen);
  readonly annotationDetails: ToolbarButtonData = {
    onClick: () => {
      this.annotationsApi.toggleAnnotationDetailsPanel();
    },
    isActive$: this.isAnnotationDetailsPanelOpen$,
    isDisabled$: this.canDrawAnnotations$.pipe(map((canDraw) => !canDraw)),
    tooltipText$: of(this.translocoService.translate('sharedAnnotations.annotationDetails.annotationDetails')),
    icon$: of({ svgSrc: this.assetPath('annotation-details.svg') }),
    id: 'annotationDetails',
    dataTestId: 'annotationDetails',
    dataProductId: 'annotationDetailsToolbarButton',
  };

  private isPanelOpen(targetPanelId: string) : Signal<boolean> {
    return computed(
      () => {
        const rightCanvasPanelId = this.sharedGraphicalTakeoffFacade.rightCanvasPanelData()?.id;
        const panelIsOpened = rightCanvasPanelId === targetPanelId;
        console.log('WorkflowToolbarButtonsConfig', `Checking if panel ${targetPanelId} is open when ${rightCanvasPanelId} `, panelIsOpened); //TODOSS
        return panelIsOpened;
      }
    );
  }

  readonly additionalToolbarButtons: ToolbarButtonData[] = this.createAdditionalToolbarButtons();
  
  private createAdditionalToolbarButtons(): ToolbarButtonData[] {
    console.log('WorkflowToolbarButtonsConfig', 'createAdditionalToolbarButtons called'); //TODOSS 

    const additionalButtons : ToolbarButtonData[] = [];
    this.sharedGraphicalTakeoffAdditionalToolbarButtons.additionalWorkflowToolbarButtons().forEach(button => {
      const additionalButton: ToolbarButtonData = {
        ...button,
        isActive$: toObservable(this.isPanelOpen(button.id)),
      };

      additionalButtons.push(additionalButton);
    });
    return additionalButtons;
  }

  readonly autoCount: ToolbarButtonData = {
    ...this.config.autoCount,
    dataProductId: 'autoCountRightToolbarButton',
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
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.drawingCompare')),
    icon$: of({ svgSrc: this.assetPath('drawing_compare.svg') }),
    id: 'canvasDrawingCompare',
    dataTestId: 'canvasDrawingCompare',
    dataProductId: 'drawingCompareToolbarButton',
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
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.renameDrawing')),
    icon$: of({ svgSrc: this.assetPath('rename-drawing.svg') }),
    id: 'canvasRenameCurrentDrawing',
    dataTestId: 'canvasRenameCurrentDrawing',
    dataProductId: 'renameCurrentDrawingToolbarButton',
  };

  readonly manageLayers: ToolbarButtonData = {
    onClick: () => {
      this.annotationLayersApi.toggleManageLayers();
    },
    isActive$: this.annotationLayersApi.isManageLayersVisible$,
    isDisabled$: of(false),
    tooltipText$: of(this.translocoService.translate('layersFeature.layerSection.manageLayer')),
    icon$: of({ svgSrc: this.assetPath('manage-layers.svg') }),
    id: 'manageLayers',
    dataTestId: 'manageLayers',
    dataProductId: 'manageLayersToolbarButton',
  };

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
