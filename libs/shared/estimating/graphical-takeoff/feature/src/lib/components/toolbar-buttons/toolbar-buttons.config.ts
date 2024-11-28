import { Injectable } from '@angular/core';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { TranslocoService } from '@ngneat/transloco';
import { combineLatest, map, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from './toolbar-buttons.component';

@Injectable({
  providedIn: 'root',
})
export class ToolbarButtonsConfig {
  constructor(
    private autocountApi: AutocountApi,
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
    map(([isDigitalDrawingLoaded, autocountContext, loadedDrawingScale]) => {
      return (
        isDigitalDrawingLoaded &&
        loadedDrawingScale?.id &&
        autocountContext.type !== AutocountContextType.ReviewingOnDrawing &&
        autocountContext.type !== AutocountContextType.AddingMissedSymbols
      );
    })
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

  private assetPath(fileName: string) {
    // this asset path must be set up to for the app in project.json
    return `/assets/estimation/images/${fileName}`;
  }
}
