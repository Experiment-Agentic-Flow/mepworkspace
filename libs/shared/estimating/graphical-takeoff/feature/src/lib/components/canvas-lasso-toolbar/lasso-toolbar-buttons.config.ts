import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MiscFabricGroupType, MODES, ToolbarButtonData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { combineLatest, map, of, take } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { StateService } from '../../application-services/state.service';
import { SchedulesApi } from '@hcworkspace/shared/estimating/schedules/api';

@Injectable({
  providedIn: 'root',
})
export class LassoToolbarButtonsConfig {
  constructor(
    private readonly sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private readonly stateService: StateService,
    private readonly translocoService: TranslocoService,
    private readonly schedulesApi: SchedulesApi
  ) {}

  readonly showHidePreviewPanel: ToolbarButtonData = {
    onClick: () => {
      this.schedulesApi.onShowHideAISChedulesPreviewPanelClicked();
    },
    isActive$: of(false),
    isDisabled$: of(false),
    tooltipText$: of(this.translocoService.translate('sharedGraphicalTakeoffFeature.aiSchedules.previewPanelTooltip')),
    icon$: of({ svgSrc: this.assetPath('list-bulleted.svg') }),
    id: 'canvasToolShowHidePreviewPanel',
    dataTestId: 'canvasToolShowHidePreviewPanel',
    dataProductId: 'showHidePreviewPanelToolbarButton',
  };

  readonly lasso: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.select);
      this.sharedGraphicalTakeoffFacade.toggleCanvasTool({ name: MiscFabricGroupType.selectionRectangle });
    },

    isActive$: this.sharedGraphicalTakeoffFacade.canvasTool$.pipe(
      map((canvasTool) => {
        return canvasTool?.name === MiscFabricGroupType.selectionRectangle;
      })
    ),
    isDisabled$: combineLatest([
      this.schedulesApi.aiSelectedDrawing$,
      this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress$,
    ]).pipe(
      map(([drawing, selectionRectangleInProgress]) => {
        return !drawing || !!selectionRectangleInProgress;
      })
    ),
    tooltipText$: combineLatest([
      this.schedulesApi.aiSelectedDrawing$,
      this.sharedGraphicalTakeoffFacade.selectionRectangleInProgress$,
      this.sharedGraphicalTakeoffFacade.canvasTool$,
    ]).pipe(
      map(([drawing, selectionRectangleInProgress, canvasTool]) => {
        if (
          canvasTool?.name === MiscFabricGroupType.selectionRectangle ||
          (!!drawing && !!selectionRectangleInProgress)
        ) {
          return this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.lassoActiveToolTip');
        } else {
          return this.translocoService.translate('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        }
      })
    ),
    icon$: of({ svgSrc: this.assetPath('box-select.svg') }),
    id: 'canvasToolLasso',
    dataTestId: 'canvasToolLasso',
    dataProductId: 'lassoToolbarButton',
  };

  readonly pan: ToolbarButtonData = {
    onClick: () => {
      this.sharedGraphicalTakeoffFacade.canvasMode$.pipe(take(1)).subscribe((canvasMode) => {
        if (canvasMode === MODES.pan) {
          this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.select);
        } else {
          this.sharedGraphicalTakeoffFacade.changeCanvasMode(MODES.pan);
        }
      });
    },
    isActive$: combineLatest([
      this.sharedGraphicalTakeoffFacade.canvasMode$,
      this.schedulesApi.aiSelectedDrawing$,
    ]).pipe(map(([canvasMode, drawing]) => canvasMode === MODES.pan && !!drawing)),
    //TODO: Logic for disabled state
    isDisabled$: this.schedulesApi.aiSelectedDrawing$.pipe(map((drawing) => !drawing)),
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
    //TODO: Logic for disabled state
    isDisabled$: this.schedulesApi.aiSelectedDrawing$.pipe(map((drawing) => !drawing)),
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
    //TODO: Logic for disabled state
    isDisabled$: this.schedulesApi.aiSelectedDrawing$.pipe(map((drawing) => !drawing)),
    tooltipText$: of(this.translocoService.translate(this.translatePath('zoomOut'))),
    icon$: of({ svgSrc: this.assetPath('zoom-out.svg') }),
    id: 'canvasToolZoomOut',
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
