import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { AnnotationLayersApi } from '@hcworkspace/shared/estimating/annotation-layers/api';
import { AnnotationsApi } from '@hcworkspace/shared/estimating/annotations/api';
import { annotationDetailsCanvasPanelId } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { SharedGraphicalTakeoffFacade } from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { RightCanvasPanelData } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { BehaviorSubject, EMPTY, firstValueFrom, of } from 'rxjs';
import { ToolbarButtonsConfig } from '../toolbar-buttons/toolbar-buttons.config';
import { WorkflowToolbarButtonsConfig } from './workflow-toolbar-buttons.config';

describe('WorkflowToolbarButtonsConfig', () => {
  let annotationLayersApi: AnnotationLayersApi;
  let annotationsApi: AnnotationsApi;
  let autocountApi: AutocountApi;
  let autocountActiveContext = signal({ type: AutocountContextType.None } as AutocountContext);
  let drawingCompareApi: DrawingCompareApi;
  let drawingsApi: DrawingsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let translocoService: TranslocoService;

  beforeEach(() => {
    autocountActiveContext = signal({ type: AutocountContextType.None } as AutocountContext);

    annotationLayersApi = MockService(AnnotationLayersApi, {
      toggleManageLayers: jest.fn(),
    });

    annotationsApi = MockService(AnnotationsApi, {
      get annotationGroups$() {
        return of([]);
      },
      toggleAnnotationDetailsPanel: jest.fn(),
    });

    autocountApi = MockService(AutocountApi, {
      toggleListingResults: jest.fn(),
      activeContext: autocountActiveContext,
      get activeContext$() {
        return of({
          type: AutocountContextType.None,
        } as AutocountContext);
      },
    });

    drawingCompareApi = MockService(DrawingCompareApi, {
      drawingCompareMode$: EMPTY,
      get drawingCompareMode() {
        return signal(false);
      },
      get drawingComparePanelVisible() {
        return signal(false);
      },
      setDrawingCompareMode: jest.fn(),
      showDrawingCompareSidePanel: jest.fn(),
      hideDrawingCompareSidePanel: jest.fn(),
    });

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: of(undefined),
      activeDrawingScale$: of(undefined),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isDigitalDrawingLoaded$: of(false),
      rightCanvasPanelData: signal(undefined),
      toggleRightCanvasPanel: jest.fn(),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    TestBed.configureTestingModule({
      providers: [
        { provide: AnnotationLayersApi, useValue: annotationLayersApi },
        { provide: AnnotationsApi, useValue: annotationsApi },
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        {
          provide: ToolbarButtonsConfig,
          useValue: {
            autoCount: {
              get isActive$() {
                return of(sharedGraphicalTakeoffFacade.rightCanvasPanelData()?.id === 'autoCount');
              },
            },
          },
        },
        { provide: TranslocoService, useValue: translocoService },
      ],
    });
  });

  function config() {
    return TestBed.inject(WorkflowToolbarButtonsConfig);
  }

  describe('annotationDetails', () => {
    it('should toggle annotation details panel when clicked', () => {
      config().annotationDetails.onClick();

      expect(annotationsApi.toggleAnnotationDetailsPanel).toHaveBeenCalled();
    });

    [
      {
        rightCanvasPanelData: { id: annotationDetailsCanvasPanelId },
        isActive: true,
        description1: 'be active',
        description2: 'enabled',
      },
      {
        rightCanvasPanelData: { id: 'autoCount' },
        isActive: false,
        description1: 'not be active',
        description2: 'disabled',
      },
    ].forEach((data) => {
      it(`should ${data.description1} when annotation details panel is ${data.description2}`, async () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'rightCanvasPanelData')
          .mockImplementation(signal(data.rightCanvasPanelData as RightCanvasPanelData));

        expect(await firstValueFrom(config().annotationDetails.isActive$)).toBe(data.isActive);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is false', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.None,
        })
      );

      expect(await firstValueFrom(config().annotationDetails.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of(undefined);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.None,
        })
      );

      expect(await firstValueFrom(config().annotationDetails.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      expect(await firstValueFrom(config().annotationDetails.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      expect(await firstValueFrom(config().annotationDetails.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true, activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.None,
        })
      );

      expect(await firstValueFrom(config().annotationDetails.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      expect(await firstValueFrom(config().annotationDetails.tooltipText$)).toBe(
        'sharedAnnotations.annotationDetails.annotationDetails'
      );
    });

    it('should have correct icon', async () => {
      expect(await firstValueFrom(config().annotationDetails.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/annotation-details.svg',
      });
    });

    it('should have correct dataTestId', () => {
      expect(config().annotationDetails.dataTestId).toBe('annotationDetails');
    });
  });

  describe('autoCount', () => {
    it('should toggle listing results when clicked', () => {
      config().autoCount.onClick();

      expect(autocountApi.toggleListingResults).toHaveBeenCalled();
    });

    it('should toggle the right panel when clicked during a search', () => {
      autocountActiveContext.set({ type: AutocountContextType.DrawingPrimarySearch } as AutocountContext);

      config().autoCount.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleRightCanvasPanel).toHaveBeenCalled();
      expect(autocountApi.toggleListingResults).not.toHaveBeenCalled();
    });

    [
      AutocountContextType.NotifyingAutomatedFound,
      AutocountContextType.ReviewingInGrid,
      AutocountContextType.ReviewingOnDrawing,
      AutocountContextType.AddingMissedSymbols,
    ].forEach((type) => {
      it(`should open listing results when clicked during ${type}`, () => {
        autocountActiveContext.set({ type } as AutocountContext);

        config().autoCount.onClick();

        expect(autocountApi.toggleListingResults).toHaveBeenCalled();
        expect(sharedGraphicalTakeoffFacade.toggleRightCanvasPanel).not.toHaveBeenCalled();
      });
    });

    [
      {
        rightCanvasPanelData: { id: 'autoCount' },
        isActive: true,
        description: 'be active when the auto-count panel is open',
      },
      {
        rightCanvasPanelData: undefined,
        isActive: false,
        description: 'not be active when no right panel is open',
      },
    ].forEach((data) => {
      it(`should ${data.description}`, async () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'rightCanvasPanelData')
          .mockImplementation(signal(data.rightCanvasPanelData as RightCanvasPanelData));

        expect(await firstValueFrom(config().autoCount.isActive$)).toBe(data.isActive);
      });
    });
  });

  describe('drawingCompare', () => {
    it('should hide the panel when panel is visible on click', () => {
      jest.spyOn(drawingCompareApi, 'drawingComparePanelVisible').mockImplementation(signal(true));
      drawingCompareApi.hideDrawingCompareSidePanel = jest.fn();

      config().drawingCompare.onClick();

      expect(drawingCompareApi.hideDrawingCompareSidePanel).toHaveBeenCalled();
      expect(drawingCompareApi.setDrawingCompareMode).not.toHaveBeenCalled();
    });

    it('should show the panel when panel is not visible on click', () => {
      jest.spyOn(drawingCompareApi, 'drawingComparePanelVisible').mockImplementation(signal(false));
      drawingCompareApi.showDrawingCompareSidePanel = jest.fn();

      config().drawingCompare.onClick();

      expect(drawingCompareApi.showDrawingCompareSidePanel).toHaveBeenCalled();
      expect(drawingCompareApi.setDrawingCompareMode).not.toHaveBeenCalled();
    });

    it('should not change drawingCompareMode when panel is toggled', () => {
      jest.spyOn(drawingCompareApi, 'drawingComparePanelVisible').mockImplementation(signal(true));
      drawingCompareApi.hideDrawingCompareSidePanel = jest.fn();

      config().drawingCompare.onClick();

      expect(drawingCompareApi.setDrawingCompareMode).not.toHaveBeenCalled();
    });

    [
      { id: 'drawingCompare', isActive: true, description: 'be active when drawing compare panel is open' },
      { id: 'other', isActive: false, description: 'not be active when a different panel is open' },
      { id: undefined, isActive: false, description: 'not be active when no panel is open' },
    ].forEach(({ id, isActive, description }) => {
      it(`should ${description}`, async () => {
        jest
          .spyOn(sharedGraphicalTakeoffFacade, 'rightCanvasPanelData')
          .mockImplementation(signal(id ? ({ id } as RightCanvasPanelData) : undefined));

        expect(await firstValueFrom(config().drawingCompare.isActive$)).toBe(isActive);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is false', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols and takeoffEditingDisabled is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);

      expect(await firstValueFrom(config().drawingCompare.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      expect(await firstValueFrom(config().drawingCompare.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.canvas.drawingCompare'
      );
    });

    it('should have correct icon', async () => {
      expect(await firstValueFrom(config().drawingCompare.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/drawing_compare.svg',
      });
    });

    it('should have correct dataTestId', () => {
      expect(config().drawingCompare.dataTestId).toBe('canvasDrawingCompare');
    });
  });

  describe('renameCurrentDrawing', () => {
    it(`should be enabled when rename context mode is not none`, async () => {
      drawingsApi.renameContext$ = of('auto');

      expect(await firstValueFrom(config().renameCurrentDrawing.isActive$)).toBe(true);
    });
    it('should call renameCurrentDrawing when clicked', () => {
      config().renameCurrentDrawing.onClick();

      expect(sharedGraphicalTakeoffFacade.renameCurrentDrawing).toHaveBeenCalled();
    });

    it('should be disabled when isDigitalDrawingLoaded is false', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);

      expect(await firstValueFrom(config().renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      expect(await firstValueFrom(config().renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      expect(await firstValueFrom(config().renameCurrentDrawing.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      expect(await firstValueFrom(config().renameCurrentDrawing.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.canvas.renameDrawing'
      );
    });

    it('should have correct icon', async () => {
      expect(await firstValueFrom(config().renameCurrentDrawing.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/rename-drawing.svg',
      });
    });

    it('should have correct dataTestId', () => {
      expect(config().renameCurrentDrawing.dataTestId).toBe('canvasRenameCurrentDrawing');
    });
  });

  describe('manageLayers', () => {
    it('should toggle manage layers on click', () => {
      const { manageLayers } = config();
      manageLayers.onClick();
      expect(annotationLayersApi.toggleManageLayers).toHaveBeenCalled();
    });

    it('should be active when manage layers is visible', async () => {
      const isManageLayersVisible$ = new BehaviorSubject(true);
      annotationLayersApi.isManageLayersVisible$ = isManageLayersVisible$;

      const { manageLayers } = config();
      expect(await firstValueFrom(manageLayers.isActive$)).toBe(true);

      isManageLayersVisible$.next(false);

      expect(await firstValueFrom(manageLayers.isActive$)).toBe(false);
    });
  });
});
