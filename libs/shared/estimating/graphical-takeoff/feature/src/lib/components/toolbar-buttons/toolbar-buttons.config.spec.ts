import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { DrawingCompareApi } from '@hcworkspace/shared/estimating/drawing-compare/api';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { KeyboardShortcuts } from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import {
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool, LeftCanvasPanelType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi } from '@hcworkspace/shared/estimating/measurements/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@ngneat/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { FeatureFlags } from '../../../../../graphical-takeoff-flags';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonsConfig } from './toolbar-buttons.config';

describe('ToolbarButtonsConfig', () => {
  let autocountApi: AutocountApi;
  let drawingsApi: DrawingsApi;
  let drawingCompareApi: DrawingCompareApi;
  let linkedViewService: LinkedViewService;
  let measurementsApi: MeasurementsApi;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let translocoService: TranslocoService;
  let detachedWindowService: DetachedWindowService;
  let featureFlagsApi: FeatureFlagsApi;

  beforeEach(() => {
    autocountApi = MockService(AutocountApi, {
      toggleListingResults: jest.fn(),
      get activeContext$() {
        return of({
          type: AutocountContextType.None,
        } as AutocountContext);
      },
    });

    drawingsApi = MockService(DrawingsApi, {
      renameContext$: of(undefined),
      activeDrawingScale$: of(undefined),
    });

    drawingCompareApi = MockService(DrawingCompareApi, {
      drawingCompareMode$: EMPTY,
      get drawingCompareMode() {
        return signal(false);
      },
      setDrawingCompareMode: jest.fn(),
    });

    detachedWindowService = MockService(DetachedWindowService, {
      isThisWindowDetached: jest.fn().mockReturnValue(false),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isDigitalDrawingLoaded$: of(false),
      canvasTool$: EMPTY,
      loadedDrawing$: EMPTY,
      areAnnotationsHidden$: EMPTY,
      pointText$: EMPTY,
      isCrossHairEnabled$: EMPTY,
      polarMode$: EMPTY,
      pointText: signal(false),
      isCrossHairEnabled: signal(false),
      polarMode: signal(false),
      takeoffEditingDisabled: signal(false),
      leftCanvasPanelContext: signal({ type: LeftCanvasPanelType.None }),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      keyboardShortcuts$: EMPTY,
    });

    linkedViewService = MockService(LinkedViewService);
    spyOnAllFunctions(linkedViewService);

    measurementsApi = MockService(MeasurementsApi, {
      isSummaryOpen: signal(false),
      setIsSummaryOpen: jest.fn(),
      downloadSummary: jest.fn(),
    });
    spyOnAllFunctions(measurementsApi);

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn(),
    });

    TestBed.configureTestingModule({
      providers: [
        ToolbarButtonsConfig,
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DetachedWindowService, useValue: detachedWindowService },
        { provide: DrawingCompareApi, useValue: drawingCompareApi },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: MeasurementsApi, useValue: measurementsApi },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
      ],
    });
  });

  it('should create an instance', () => {
    const config = TestBed.inject(ToolbarButtonsConfig);
    expect(config).toBeTruthy();
  });

  describe('rectangularWorkspace', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.rectangleWorkspace');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/rectangular-workspace.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle rectangularWorkspace canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.rectangularWorkspace,
      });
    });

    it('should be active when canvas tool is rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.rectangularWorkspace });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangularWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.rectangularWorkspace.dataTestId).toBe('canvasRectangleWorkspace');
    });
  });

  describe('polygonWorkspace', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.polygonWorkspace');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.polygonWorkspace.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/polygon-workspace.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle polygonWorkspace canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.polygonWorkspace,
      });
    });

    it('should be active when canvas tool is polygonWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.polygonWorkspace });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not polygonWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.polygonWorkspace.dataTestId).toBe('canvasPolygonWorkspace');
    });
  });

  describe('areaTakeoff', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.tooltipText$)).toEqual('takeoff.footer.area');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.icon$)).toEqual({ svgSrc: '/assets/estimation/images/area.svg' });
    });

    it('should disable when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when scale is Isometric and detached window', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      detachedWindowService.isThisWindowDetached = jest.fn().mockReturnValue(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeTrue();
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isDisabled$)).toBeFalse();
    });

    it('should toggle areaTakeoff canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.areaTakeoff.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.areaTakeoff,
      });
    });

    it('should be active when canvas tool is areaTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.areaTakeoff });

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isActive$)).toBeTrue();
    });

    it('should not be active when canvas tool is not areaTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.isActive$)).toBeFalse();
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.areaTakeoff.dataTestId).toBe('canvasToolArea');
    });
  });

  describe('lengthTakeoff', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.tooltipText$)).toEqual('takeoff.footer.length');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.lengthTakeoff.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/length.svg',
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when scale is Isometric and detached window', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      detachedWindowService.isThisWindowDetached = jest.fn().mockReturnValue(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeTrue();
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isDisabled$)).toBeFalse();
    });

    it('should toggle lengthTakeoff canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lengthTakeoff.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.lengthTakeoff,
      });
    });

    it('should be active when canvas tool is lengthTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.lengthTakeoff });

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isActive$)).toBeTrue();
    });

    it('should not be active when canvas tool is not lengthTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isActive$)).toBeFalse();
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.lengthTakeoff.dataTestId).toBe('canvasLengthTakeoff');
    });

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        length: 'L',
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.lengthTakeoff.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.length);
      expect(config.lengthTakeoff.keyboardShortcut.description).toEqual('takeoff.footer.length');
    });
  });

  describe('manualCountTakeoff', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.tooltipText$)).toEqual('takeoff.footer.count');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.manualCountTakeoff.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/pointGroup.svg',
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disabled when scale is Isometric and detached window', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      detachedWindowService.isThisWindowDetached = jest.fn().mockReturnValue(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeTrue();
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isDisabled$)).toBeFalse();
    });

    it('should toggle manualCountTakeoff canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.manualCountTakeoff.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.manualCountTakeoff,
      });
    });

    it('should be active when canvas tool is manualCountTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.manualCountTakeoff });

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isActive$)).toBeTrue();
    });

    it('should not be active when canvas tool is not manualCountTakeoff', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.isActive$)).toBeFalse();
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.manualCountTakeoff.dataTestId).toBe('canvasToolManualCount');
    });

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        count: 'C',
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.manualCountTakeoff.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.count);
      expect(config.manualCountTakeoff.keyboardShortcut.description).toEqual('takeoff.footer.count');
    });
  });

  describe('autoCount', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.tooltipText$)).toEqual('takeoff.footer.autoCount');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/autoCount.svg',
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isDisabled$)).toBeTrue();
    });

    it('should disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isDisabled$)).toBeTrue();
    });

    it('should disable when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isDisabled$)).toBeTrue();
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isDisabled$)).toBeFalse();
    });
    it('should toggle listing results when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.autoCount.onClick();
      expect(autocountApi.toggleListingResults).toHaveBeenCalled();
    });

    it('should be active when activeContext is ListingResults', async () => {
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ListingResults,
        })
      );

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isActive$)).toBeTrue();
    });

    it('should not be active when activeContext is not ListingResults', async () => {
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(of({ type: AutocountContextType.None }));

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.isActive$)).toBeFalse();
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.autoCount.dataTestId).toBe('canvasToolAutoCount');
    });
  });

  describe('polygon', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.polygon');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/polygon.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle polygon canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.polygon,
      });
    });

    it('should be active when canvas tool is rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.polygon });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not rectangularWorkspace', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygon.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.polygon.dataTestId).toBe('canvasToolPolygon');
    });

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        polygon: 'A',
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polygon.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.polygon);
      expect(config.polygon.keyboardShortcut.description).toEqual('takeoff.footer.polygon');
    });
  });

  describe('rectangle', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.rectangle');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/rectangle.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle rectangle canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.rectangle,
      });
    });

    it('should be active when canvas tool is rectangle', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.rectangle });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not rectangle', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.rectangle.dataTestId).toBe('canvasToolRectangle');
    });
  });

  describe('circle', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.circle');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/circle.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle circle canvas tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.circle,
      });
    });

    it('should be active when canvas tool is circle', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.circle });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not circle', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.circle.dataTestId).toBe('canvasToolCircle');
    });
  });

  describe('stickyNote', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.note');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/sticky-note.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle note tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.note,
      });
    });

    it('should be active when canvas tool is note', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.note });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not note', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.note.dataTestId).toBe('canvasToolNote');
    });
  });

  describe('arrow', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.arrow');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/arrow.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle arrow tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.arrow,
      });
    });

    it('should be active when canvas tool is arrow', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.arrow });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not arrow', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.arrow.dataTestId).toBe('canvasToolArrow');
    });
  });

  describe('highlighter-line', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.highlighter');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/highlighter-line.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle lineHighlighter tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.lineHighlighter,
      });
    });

    it('should be active when canvas tool is lineHighlighter', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.lineHighlighter });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not lineHighlighter', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.lineHighlighter.dataTestId).toBe('canvasHighlighterLine');
    });
  });

  describe('freehandHighlighter', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.freeHandHighlighter');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/highlighter-freehand.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle freehandHighlighter tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.freehandHighlighter,
      });
    });

    it('should be active when canvas tool is freehandHighlighter', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.freehandHighlighter });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not freehandHighlighter', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.freehandHighlighter.dataTestId).toBe('canvasFreeHandHighlighter');
    });
  });

  describe('pen', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.pen');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/pen.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle pen tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.pen,
      });
    });

    it('should be active when canvas tool is pen', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.pen });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not pen', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.pen.dataTestId).toBe('canvasToolPen');
    });
  });

  describe('dimension', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.dimension');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/measure.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should toggle dimension tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.dimension,
      });
    });

    it('should be active when canvas tool is dimension', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.dimension });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not dimension', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.dimension.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.dimension.dataTestId).toBe('canvasToolDimensionLine');
    });

    it('should disable dimension tool if drawing scale is isometric', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ scaleType: ScaleType.NoScale } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable dimension tool if drawing scale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);

      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable dimension tool if drawing scale is not isometric', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      config.dimension.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });
  });

  describe('linkedView', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('takeoff.footer.linkedView');
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/link.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should beginLinkingViews with linkedViewService when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.onClick();

      expect(linkedViewService.beginLinkingViews).toHaveBeenCalled();
    });

    it('should be active when canvas tool is linkedView', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({
        name: AnnotationGroupType.linkedView,
        paused: false,
        currentStep: LinkedViewStep.started,
      });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not linkedView', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.autoCountTakeoff } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.linkedView.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.dimension.dataTestId).toBe('canvasToolDimensionLine');
    });
  });

  describe('image', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('canvas.addImage');
        done();
      });
    });

    it('should not be active', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have correct icon', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.icon$.subscribe((icon) => {
        expect(icon).toEqual({ svgSrc: '/assets/estimation/images/add-image.svg' });
        done();
      });
    });

    it('should disable when isDigitalDrawingLoaded is true', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disabled when activeDrawingScale is not set', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is ReviewingOnDrawing', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should disable when autocountContext is AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );

      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeTrue();
        done();
      });
    });

    it('should enable when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', (done) => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.isDisabled$.subscribe((isDisabled) => {
        expect(isDisabled).toBeFalse();
        done();
      });
    });

    it('should set image tool when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.image.onClick();

      expect(sharedGraphicalTakeoffFacade.setCanvasTool).toHaveBeenCalledWith(
        { name: AnnotationGroupType.image },
        false
      );
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.dimension.dataTestId).toBe('canvasToolDimensionLine');
    });
  });

  describe('legend', () => {
    it('should toggle legend when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.legend.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleLegend).toHaveBeenCalled();
    });

    [
      { active: true, description1: 'be active', description2: 'active' },
      { active: false, description1: 'not be active', description2: 'not active' },
    ].forEach((legend) => {
      it(`should ${legend.description1} when legend is ${legend.description2}`, async () => {
        sharedGraphicalTakeoffFacade.loadedDrawing$ = of({ legend: { active: legend.active } } as Drawing);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.legend.isActive$)).toBe(legend.active);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.legend.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.legend.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.legend.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.legend.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.legend.isDisabled$)).toBeFalse();
    });

    [
      { active: true, tooltip: 'canvas.legend.hide' },
      { active: false, tooltip: 'canvas.legend.show' },
    ].forEach((legend) => {
      it('should have the correct tooltip', async () => {
        sharedGraphicalTakeoffFacade.loadedDrawing$ = of({ legend: { active: legend.active } } as Drawing);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.legend.tooltipText$)).toBe(legend.tooltip);
      });
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.legend.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/legend.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.legend.dataTestId).toBe('canvasToolLegend');
    });
  });

  describe('toggleAnnotations', () => {
    it('should toggle toggleAnnotations when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.toggleAnnotations.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleAnnotations).toHaveBeenCalled();
    });

    [
      { areAnnotationsHidden: true, description1: 'be active', description2: 'hidden' },
      { areAnnotationsHidden: true, description1: 'not be active', description2: 'shown' },
    ].forEach((toggleAnnotations) => {
      it(`should ${toggleAnnotations.description1} when annotations are ${toggleAnnotations.description2}`, async () => {
        sharedGraphicalTakeoffFacade.areAnnotationsHidden$ = of(toggleAnnotations.areAnnotationsHidden);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.toggleAnnotations.isActive$)).toBe(toggleAnnotations.areAnnotationsHidden);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.toggleAnnotations.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.toggleAnnotations.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.toggleAnnotations.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.toggleAnnotations.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.toggleAnnotations.isDisabled$)).toBeFalse();
    });

    [
      { areAnnotationsHidden: true, tooltip: 'takeoff.footer.showAnnotations' },
      { areAnnotationsHidden: false, tooltip: 'takeoff.footer.hideAnnotations' },
    ].forEach((toggleAnnotations) => {
      it('should have the correct tooltip', async () => {
        sharedGraphicalTakeoffFacade.areAnnotationsHidden$ = of(toggleAnnotations.areAnnotationsHidden);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.toggleAnnotations.tooltipText$)).toBe(toggleAnnotations.tooltip);
      });
    });

    [
      { areAnnotationsHidden: true, icon: 'hide-annotations.svg' },
      { areAnnotationsHidden: false, icon: 'show-annotations.svg' },
    ].forEach((toggleAnnotations) => {
      it('should have correct icon', async () => {
        sharedGraphicalTakeoffFacade.areAnnotationsHidden$ = of(toggleAnnotations.areAnnotationsHidden);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.toggleAnnotations.icon$)).toEqual({
          svgSrc: `/assets/estimation/images/${toggleAnnotations.icon}`,
        });
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.toggleAnnotations.dataTestId).toBe('canvasToolToggleAnnotations');
    });
  });

  describe('pointText', () => {
    [{ enabled: true }, { enabled: false }].forEach((pointText) => {
      it('should set pointText when clicked', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'pointText').mockReturnValue(pointText.enabled);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.pointText.onClick();

        expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith(!pointText.enabled);
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: true, description1: 'not be active', description2: 'disabled' },
    ].forEach((pointText) => {
      it(`should ${pointText.description1} when pointText is ${pointText.description2}`, async () => {
        sharedGraphicalTakeoffFacade.pointText$ = of(pointText.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.pointText.isActive$)).toBe(pointText.enabled);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.pointText.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pointText.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.pointText.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.pointText.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.pointText.isDisabled$)).toBeFalse();
    });

    [
      { enabled: true, tooltip: 'canvas.hidePointText' },
      { enabled: false, tooltip: 'canvas.showPointText' },
    ].forEach((pointText) => {
      it('should have the correct tooltip', async () => {
        sharedGraphicalTakeoffFacade.pointText$ = of(pointText.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.pointText.tooltipText$)).toBe(pointText.tooltip);
      });
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.pointText.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/pointText.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.pointText.dataTestId).toBe('canvasToolPointText');
    });
  });

  describe('crosshair', () => {
    [{ enabled: true }, { enabled: false }].forEach((crosshair) => {
      it('should toggle crosshair when clicked', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'isCrossHairEnabled').mockReturnValue(crosshair.enabled);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.crosshair.onClick();

        expect(sharedGraphicalTakeoffFacade.toggleIsCrossHairEnabled).toHaveBeenCalledWith(!crosshair.enabled);
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: true, description1: 'not be active', description2: 'disabled' },
    ].forEach((crosshair) => {
      it(`should ${crosshair.description1} when crosshair is ${crosshair.description2}`, async () => {
        sharedGraphicalTakeoffFacade.isCrossHairEnabled$ = of(crosshair.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.crosshair.isActive$)).toBe(crosshair.enabled);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.crosshair.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.isDisabled$)).toBeFalse();
    });

    [
      { enabled: true, tooltip: 'takeoff.footer.deactivateCrosshair' },
      { enabled: false, tooltip: 'takeoff.footer.activateCrosshair' },
    ].forEach((crosshair) => {
      it('should have the correct tooltip', async () => {
        sharedGraphicalTakeoffFacade.isCrossHairEnabled$ = of(crosshair.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.crosshair.tooltipText$)).toBe(crosshair.tooltip);
      });
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/crosshairs.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.crosshair.dataTestId).toBe('canvasToolCrosshair');
    });

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        crosshairs: 'H',
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.crosshairs);
      expect(config.crosshair.keyboardShortcut.description).toEqual('takeoff.footer.activateCrosshair');
    });
  });
  describe('polar', () => {
    [{ enabled: true }, { enabled: false }].forEach((polarMode) => {
      it('should set polar mode when clicked', () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'polarMode').mockReturnValue(polarMode.enabled);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.polar.onClick();

        expect(sharedGraphicalTakeoffFacade.setPolarMode).toHaveBeenCalledWith(!polarMode.enabled);
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: true, description1: 'not be active', description2: 'disabled' },
    ].forEach((polarMode) => {
      it(`should ${polarMode.description1} when polar mode is ${polarMode.description2}`, async () => {
        sharedGraphicalTakeoffFacade.polarMode$ = of(polarMode.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.polar.isActive$)).toBe(polarMode.enabled);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polar.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.polar.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polar.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polar.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polar.isDisabled$)).toBeFalse();
    });

    [
      { enabled: true, tooltip: 'takeoff.footer.deactivatePolarMode' },
      { enabled: false, tooltip: 'takeoff.footer.activatePolarMode' },
    ].forEach((polarMode) => {
      it('should have the correct tooltip', async () => {
        sharedGraphicalTakeoffFacade.polarMode$ = of(polarMode.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.polar.tooltipText$)).toBe(polarMode.tooltip);
      });
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polar.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/polar.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.polar.dataTestId).toBe('canvasToolPolar');
    });
  });

  describe('drawingCompare', () => {
    [{ enabled: true }, { enabled: false }].forEach((drawingCompareMode) => {
      it('should toggle drawingCompare mode when clicked', () => {
        jest.spyOn(drawingCompareApi, 'drawingCompareMode').mockImplementation(signal(drawingCompareMode.enabled));
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.drawingCompare.onClick();

        expect(drawingCompareApi.setDrawingCompareMode).toHaveBeenCalledWith(!drawingCompareMode.enabled);
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: false, description1: 'not be active', description2: 'disabled' },
    ].forEach((drawingCompareMode) => {
      it(`should ${drawingCompareMode.description1} when drawing compare mode is ${drawingCompareMode.description2}`, async () => {
        drawingCompareApi.drawingCompareMode$ = of(drawingCompareMode.enabled);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.drawingCompare.isActive$)).toBe(drawingCompareMode.enabled);
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeTrue();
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

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeTrue();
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

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be disabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols and takeoffEditingDisabled is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      sharedGraphicalTakeoffFacade.takeoffEditingDisabled$ = of(false);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.tooltipText$)).toBe('canvas.drawingCompare');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.drawingCompare.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/drawing_compare.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.drawingCompare.dataTestId).toBe('canvasDrawingCompare');
    });
  });

  describe('renameCurrentDrawing', () => {
    it(`should be enabled when rename context mode is not none`, async () => {
      drawingsApi.renameContext$ = of('auto');

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.isActive$)).toBe(true);
    });
    it('should call renameCurrentDrawing when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.renameCurrentDrawing.onClick();

      expect(sharedGraphicalTakeoffFacade.renameCurrentDrawing).toHaveBeenCalled();
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.tooltipText$)).toBe('canvas.renameDrawing');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.renameCurrentDrawing.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/rename-drawing.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.renameCurrentDrawing.dataTestId).toBe('canvasRenameCurrentDrawing');
    });
  });

  describe('downloadActiveDrawing', () => {
    it('should call downloadActiveDrawing when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.downloadActiveDrawing.onClick();

      expect(sharedGraphicalTakeoffFacade.downloadActiveDrawing).toHaveBeenCalled();
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.downloadActiveDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.isDisabled$)).toBeTrue();
    });

    it('should not be active', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.downloadActiveDrawing.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.tooltipText$)).toBe('canvas.downloadActiveDrawing');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.downloadActiveDrawing.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/download-drawing.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.downloadActiveDrawing.dataTestId).toBe('canvasDownloadActiveDrawing');
    });
  });

  describe('measurementSummary', () => {
    it('should call setIsSummaryOpen when clicked if InAppMeasurementSummary is enabled ', () => {
      jest.spyOn(measurementsApi, 'isSummaryOpen').mockReturnValue(false);
      jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((featureFlag) => {
        if (featureFlag === FeatureFlags.LC_InAppMeasurementSummary) {
          return signal(true);
        } else if (featureFlag === FeatureFlags.LC_3dQuantityTakeoff) {
          return signal(false);
        }
      });
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.measurementSummary.onClick();

      expect(measurementsApi.setIsSummaryOpen).toHaveBeenCalledWith(true);
    });

    [
      { LC_InAppMeasurementSummary: true, LC_3dQuantityTakeoff: true },
      { LC_InAppMeasurementSummary: false, LC_3dQuantityTakeoff: false },
      { LC_InAppMeasurementSummary: false, LC_3dQuantityTakeoff: true },
    ].forEach(({ LC_InAppMeasurementSummary, LC_3dQuantityTakeoff }) => {
      it('should call downloadSummary when clicked if InAppMeasurementSummary is not enabled', () => {
        jest.spyOn(measurementsApi, 'isSummaryOpen').mockReturnValue(false);
        jest.spyOn(featureFlagsApi, 'getFlagStatus').mockImplementation((featureFlag) => {
          if (featureFlag === FeatureFlags.LC_InAppMeasurementSummary) {
            return signal(LC_InAppMeasurementSummary);
          } else if (featureFlag === FeatureFlags.LC_3dQuantityTakeoff) {
            return signal(LC_3dQuantityTakeoff);
          }
        });
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.measurementSummary.onClick();

        expect(measurementsApi.downloadSummary).toHaveBeenCalled();
      });
    });

    it('should be disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.measurementSummary.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is ReviewingOnDrawing', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.ReviewingOnDrawing,
        })
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.isDisabled$)).toBeTrue();
    });

    it('should be disabled when autocountContext is AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      jest.spyOn(autocountApi, 'activeContext$', 'get').mockReturnValue(
        of({
          type: AutocountContextType.AddingMissedSymbols,
        } as AutocountContext)
      );
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.isDisabled$)).toBeFalse();
    });

    it('should not be active', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.measurementSummary.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.tooltipText$)).toBe('canvas.measurementSummary');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.measurementSummary.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/measurement-summary.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.measurementSummary.dataTestId).toBe('canvasMeasurementSummary');
    });
  });

  describe('debug', () => {
    it('should call toggleLeftCanvasPanel when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.debug.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleLeftCanvasPanel).toHaveBeenCalledExactlyOnceWith({
        type: LeftCanvasPanelType.Debug,
      });
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.debug.tooltipText$)).toBe('Debug');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.debug.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/build.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.debug.dataTestId).toBe('canvasDebugTool');
    });

    it('should be active when left navigation context is Debug', async () => {
      jest
        .spyOn(sharedGraphicalTakeoffFacade, 'leftCanvasPanelContext')
        .mockReturnValue({ type: LeftCanvasPanelType.Debug });

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.debug.isActive$)).toBeTrue();
    });
  });
});
