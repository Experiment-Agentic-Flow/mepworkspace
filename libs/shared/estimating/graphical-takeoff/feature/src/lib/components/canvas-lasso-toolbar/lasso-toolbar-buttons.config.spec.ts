import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { LeftCanvasPanelType, MiscFabricGroupType, MODES } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { LassoToolbarButtonsConfig } from './lasso-toolbar-buttons.config';
import { CustomAssembliesApi } from '@hcworkspace/shared/estimating/content/assembly-library/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';

describe('LassoToolbarButtonsConfig', () => {
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let translocoService: TranslocoService;
  let customAssembliesApi: CustomAssembliesApi;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    customAssembliesApi = MockService(CustomAssembliesApi, {
      onShowHideAISChedulesPreviewPanelClicked() {},
      aiDesignationsSelectedDrawing$: EMPTY,
    });

    featureFlagsApi = MockService(FeatureFlagsApi, {
       getFlagStatus: () => signal(false),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      canvasMode: signal(MODES.select),
      canvasMode$: of(MODES.select),
      leftCanvasPanelContext: signal({ type: LeftCanvasPanelType.None }),
      selectionRectangleInProgress$: EMPTY,
      canvasTool$: EMPTY,
      selectionRectangles$: EMPTY,
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      keyboardShortcuts$: of({
        pan: {key: 'space'}
      }),
    });

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    TestBed.configureTestingModule({
      providers: [
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: CustomAssembliesApi, useValue: customAssembliesApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi }
      ],
    });
  });

  function config() {
    return TestBed.inject(LassoToolbarButtonsConfig);
  }



  describe('pan', () => {
    it('should change canvas mode to pan on click if current mode isnt pan', () => {
      sharedGraphicalTakeoffFacade.canvasMode$ = of(MODES.select);
      const { pan } = config();

      pan.onClick();

      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.pan);
    });

    it('should change canvas mode to select on click if current mode is pan', () => {
      sharedGraphicalTakeoffFacade.canvasMode$ = of(MODES.pan);
      const { pan } = config();

      pan.onClick();

      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
    });

    it('should be active when canvas mode is pan and aiDesignationsSelectedDrawing is not null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      sharedGraphicalTakeoffFacade.canvasMode$ = of(MODES.pan);

      const { pan } = config();
      expect(await firstValueFrom(pan.isActive$)).toBe(true);
    });

    it('should not be active when canvas mode is not pan', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      sharedGraphicalTakeoffFacade.canvasMode$ = of(MODES.select);

      const { pan } = config();
      expect(await firstValueFrom(pan.isActive$)).toBe(false);
    });

     it('should not be active when aiDesignationsSelectedDrawing is null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
      sharedGraphicalTakeoffFacade.canvasMode$ = of(MODES.pan);

      const { pan } = config();
      expect(await firstValueFrom(pan.isActive$)).toBe(false);
    });

    it('should be enabled if aiDesignationsSelectedDrawing is not null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      const { pan } = config();
      
      expect(await firstValueFrom(pan.isDisabled$)).toBe(false);
    });

     it('should set the keyboard shortcut', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      const { pan } = config();
      
      expect(await firstValueFrom(pan.keyboardShortcut.combo$)).toEqual('space');
      expect(pan.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.pan');
    });

    it('should be disabled if aiDesignationsSelectedDrawing is null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
      const { pan } = config();

      expect(await firstValueFrom(pan.isDisabled$)).toBe(true);
    });
  });

  describe('zoomIn', () => {
    it('should zoom canvas with positive step', () => {
      const { zoomIn } = config();
      
      zoomIn.onClick();

      expect(sharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(1.25);
    });

    it('should be enabled if aiDesignationsSelectedDrawing is not null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      const { zoomIn } = config();
      expect(await firstValueFrom(zoomIn.isDisabled$)).toBe(false);
    });

    it('should be disabled if aiDesignationsSelectedDrawing is null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);  
      const { zoomIn } = config();
      expect(await firstValueFrom(zoomIn.isDisabled$)).toBe(true);
    });
  });

  describe('zoomOut', () => {
    it('should zoom canvas with negative step', () => {
      const { zoomOut } = config();
      
      zoomOut.onClick();

      expect(sharedGraphicalTakeoffFacade.zoomCanvasWithStep).toHaveBeenCalledWith(-1.25);
    });

    it('should be enabled if aiDesignationsSelectedDrawing is not null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
      const { zoomOut } = config();
      expect(await firstValueFrom(zoomOut.isDisabled$)).toBe(false);
    });

    it('should be disabled if aiDesignationsSelectedDrawing is null', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
      const { zoomOut } = config();
      expect(await firstValueFrom(zoomOut.isDisabled$)).toBe(true);
    });
  });

  describe('lasso', () => {
    it('should draw a selection rectangle on click', () => {
      const { lasso } = config();
      lasso.onClick();

      expect(sharedGraphicalTakeoffFacade.changeCanvasMode).toHaveBeenCalledWith(MODES.select);
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({ name: MiscFabricGroupType.selectionRectangle });
    });

    it('should be active if a selection rectangle is being drawn', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: MiscFabricGroupType.selectionRectangle });
      const { lasso } = config();

      expect(await firstValueFrom(lasso.isActive$)).toBe(true);
    });

    it('should not be active if a selection rectangle is not being drawn', async () => {
      customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
      sharedGraphicalTakeoffFacade.canvasTool$ = of(<any>{ name: MiscFabricGroupType.legend });
      const { lasso } = config();

      expect(await firstValueFrom(lasso.isActive$)).toBe(false);
    });

    describe('when multi rectangle feature flag is false', () => {
      beforeEach(() => {
        featureFlagsApi.getFlagStatus = () => signal(false);
      });
      
       it('should be disabled if the ai selected drawing is null', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        
        const { lasso } = config();
        expect(await firstValueFrom(lasso.isDisabled$)).toBe(true);
      });
      it('should be disabled if a drawing has been selected but a selection rectangle has already being drawn', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([{id: 'rect1'} as any]);
        const { lasso } = config();
        expect(await firstValueFrom(lasso.isDisabled$)).toBe(true);
      });

      it('should be enabled if the ai selected drawing is not null and a selection rectangle has not already been drawn', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        const { lasso } = config();

        expect(await firstValueFrom(lasso.isDisabled$)).toBe(false);
      });

      it('should be disabled if the ai selected drawing is not null and a selection rectangle is in progress', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of({id: 'rect1'} as any);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        const { lasso } = config();

        expect(await firstValueFrom(lasso.isDisabled$)).toBe(true);
      });

      it('should have the correct icon', async () => {
        const { lasso } = config();
        
        const icon = await firstValueFrom(lasso.icon$);

        expect(icon.svgSrc).toBe('/assets/estimation/images/box-select.svg');
      });
    });

    describe('when multi rectangle feature flag is true', () => {
      beforeEach(() => {
        featureFlagsApi.getFlagStatus = () => signal(true);
      });
      
       it('should be disabled if the ai selected drawing is null', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        
        const { lasso } = config();
        expect(await firstValueFrom(lasso.isDisabled$)).toBe(true);
      });

      it('should be enabled if a drawing has been selected and a selection rectangle has already being drawn', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([{id: 'rect1'} as any]);
        const { lasso } = config();
        expect(await firstValueFrom(lasso.isDisabled$)).toBe(false);
      });

      it('should be enabled if the ai selected drawing is not null and a selection rectangle has not already been drawn', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        const { lasso } = config();

        expect(await firstValueFrom(lasso.isDisabled$)).toBe(false);
      });

      it('should be disabled if the ai selected drawing is not null and a selection rectangle is in progress', async () => {
        customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
        sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of({id: 'rect1'} as any);
        sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
        const { lasso } = config();

        expect(await firstValueFrom(lasso.isDisabled$)).toBe(true);
      });

      it('should have the correct icon', async () => {
        const { lasso } = config();
        
        const icon = await firstValueFrom(lasso.icon$);

        expect(icon.svgSrc).toBe('/assets/estimation/images/box-select.svg');
      });
    });
    describe('tooltipText$', () => {
      describe('when multi rectangle feature flag is disabled', () => {
        beforeEach(() => {
          featureFlagsApi.getFlagStatus = () => signal(false);
        });
        it('should set the tooltip to lasso is active if a drawing is selected and a selection rectangle has been drawn', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of({name: MiscFabricGroupType.selectionRectangle});
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([{groupId: '123456'} as any]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoActiveToolTip');
        });

        it('should set the tooltip to lasso is active if a the selection tool is in use', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of({name: MiscFabricGroupType.selectionRectangle});
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoActiveToolTip');
        });

        it('should set the tooltip to lasso is active if a rectangle is in progress', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of({groupId: '123456'} as any);
          sharedGraphicalTakeoffFacade.canvasTool$ = of({name: MiscFabricGroupType.selectionRectangle});
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoActiveToolTip');
        });


        it('should set the tooltip to lasso is not active if a drawing is selected and the selection tool is not in use', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });

          it('should set the tooltip to lasso is not active if the drawing tool is not active and a drawing is not selected', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
           sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });

          it('should set the tooltip to lasso is not active if a selection rectangle has been drawn but no drawing is active', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of({groupId: '123456'} as any);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
           sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });
      });

      describe('when multi rectangle feature flag is enabled', () => {
        beforeEach(() => {
          featureFlagsApi.getFlagStatus = () => signal(true);
        });
        it('should set the tooltip to lasso not active if a drawing is selected and a selection rectangle has been drawn', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([{groupId: '123456'} as any]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });

        it('should set the tooltip to lasso is active if the selection tool is in use', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of({name: MiscFabricGroupType.selectionRectangle});
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoActiveToolTip');
        });

        it('should set the tooltip to lasso is not active if a drawing is selected and the selection tool is not in use', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of({id: '1'} as Drawing);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });

          it('should set the tooltip to lasso is not active if the drawing tool is not active and a drawing is not selected', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of(null);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
           sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });

          it('should set the tooltip to lasso is not active if a selection rectangle has been drawn but no drawing is active', async () => {
          customAssembliesApi.aiDesignationsSelectedDrawing$ = of(null);
          sharedGraphicalTakeoffFacade.selectionRectangleInProgress$ = of({groupId: '123456'} as any);
          sharedGraphicalTakeoffFacade.canvasTool$ = of(null);
           sharedGraphicalTakeoffFacade.selectionRectangles$ = of([]);
          
          const { lasso } = config();

          expect(await firstValueFrom(lasso.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.canvas.lassoNotInUseToolTip');
        });
      });
    });
  });

  describe('showHidePreviewPanel', () => {
    it('should call onShowHideAISChedulesPreviewPanelClicked on click', () => {
      const spy = jest.spyOn(customAssembliesApi, 'onShowHideAISChedulesPreviewPanelClicked');
      const { showHidePreviewPanel } = config();
      showHidePreviewPanel.onClick();
      expect(spy).toHaveBeenCalled();
    });

    it('should not be disabled', async () => {
      const { showHidePreviewPanel } = config();
      expect(await firstValueFrom(showHidePreviewPanel.isDisabled$)).toBe(false);
    });

    it('should not be active', async () => {
      const { showHidePreviewPanel } = config();
      expect(await firstValueFrom(showHidePreviewPanel.isActive$)).toBe(false);
    });

    it('should have correct tooltip and icon', async () => {
      const { showHidePreviewPanel } = config();
      expect(await firstValueFrom(showHidePreviewPanel.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.aiSchedules.previewPanelTooltip');
      const icon = await firstValueFrom(showHidePreviewPanel.icon$);
      expect(icon.svgSrc).toBe('/assets/estimation/images/list-bulleted.svg');
    });
  });

  describe('assetPath', () => {
    it('should return the correct asset path', () => {
      const configInstance = config();
      // @ts-ignore - accessing private method for testing
      expect(configInstance.assetPath('test.svg')).toBe('/assets/estimation/images/test.svg');
    });
  });

  describe('translatePath', () => {
    it('should return the correct translation path', () => {
      const configInstance = config();
      // @ts-ignore - accessing private method for testing
      expect(configInstance.translatePath('testKey')).toBe('sharedGraphicalTakeoffFeature.takeoff.testKey');
    });
  });
});
