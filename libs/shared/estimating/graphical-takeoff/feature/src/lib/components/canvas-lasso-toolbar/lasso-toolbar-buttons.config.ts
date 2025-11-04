import { Injectable } from '@angular/core';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { combineLatest, map, of, take } from 'rxjs';
import { TranslocoService } from '@jsverse/transloco';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonData } from '../toolbar-buttons/toolbar-buttons.component';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';

@Injectable({
  providedIn: 'root',
})
export class LassoToolbarButtonsConfig {
  constructor(
    private sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade,
    private stateService: StateService,
    private customAssembliesApi: CustomAssembliesApi,
    private translocoService: TranslocoService
  ) {}

  readonly showHidePreviewPanel: ToolbarButtonData = {
    onClick: () => {
      this.customAssembliesApi.onShowHideAISChedulesPreviewPanelClicked();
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
      this.customAssembliesApi.aiDesignationsSelectedDrawing$,
      this.sharedGraphicalTakeoffFacade.selectionRectangle$,
    ]).pipe(
      map(([drawing, selectionRectangle]) => {
        return !drawing || !!selectionRectangle;
      })
    ),
    tooltipText$: combineLatest([
      this.customAssembliesApi.aiDesignationsSelectedDrawing$,
      this.sharedGraphicalTakeoffFacade.selectionRectangle$,
      this.sharedGraphicalTakeoffFacade.canvasTool$,
    ]).pipe(
      map(([drawing, selectionRectangle, canvasTool]) => {
        if (canvasTool?.name === MiscFabricGroupType.selectionRectangle || (!!drawing && !!selectionRectangle)) {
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
      this.customAssembliesApi.aiDesignationsSelectedDrawing$,
    ]).pipe(map(([canvasMode, drawing]) => canvasMode === MODES.pan && !!drawing)),
    //TODO: Logic for disabled state
    isDisabled$: this.customAssembliesApi.aiDesignationsSelectedDrawing$.pipe(map((drawing) => !drawing)),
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
    isDisabled$: this.customAssembliesApi.aiDesignationsSelectedDrawing$.pipe(map((drawing) => !drawing)),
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
    isDisabled$: this.customAssembliesApi.aiDesignationsSelectedDrawing$.pipe(map((drawing) => !drawing)),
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
