import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { DetachedWindowService } from '@hcworkspace/shared/estimating/annotations/feature';
import { AnnotationGroupType } from '@hcworkspace/shared/estimating/annotations/model';
import { AutocountApi } from '@hcworkspace/shared/estimating/autocount/api';
import { AutocountContext, AutocountContextType } from '@hcworkspace/shared/estimating/autocount/model';
import { Scale, ScaleType } from '@hcworkspace/shared/estimating/drawing-scales/model';
import { LinkedViewStep } from '@hcworkspace/shared/estimating/drawing-views/model';
import { DrawingsApi } from '@hcworkspace/shared/estimating/drawings/api';
import { Drawing } from '@hcworkspace/shared/estimating/drawings/model';
import { SharedUserCompanySettingsApi } from '@hcworkspace/shared/estimating/user-company-settings/api';
import { CanvasSettings, KeyboardShortcuts } from '@hcworkspace/shared/estimating/user-company-settings/model';
import {
  LinkedViewService,
  SharedGraphicalTakeoffFacade,
} from '@hcworkspace/shared/estimating/graphical-takeoff/data-access';
import { CanvasTool, LeftCanvasPanelType } from '@hcworkspace/shared/estimating/graphical-takeoff/model';
import { MeasurementsApi, MeasurementsFeatures } from '@hcworkspace/shared/estimating/measurements/api';
import { FeatureFlagsApi } from '@hcworkspace/shared/feature-flags/api';
import { UserSettingsApi } from '@hcworkspace/shared/platform/user-settings/api';
import { spyOnAllFunctions } from '@hcworkspace/shared/testing/utilities/test-helper';
import { TranslocoService } from '@jsverse/transloco';
import { MockService } from 'ng-mocks';
import { EMPTY, firstValueFrom, of } from 'rxjs';
import { StateService } from '../../application-services/state.service';
import { ToolbarButtonsConfig } from './toolbar-buttons.config';

describe('ToolbarButtonsConfig', () => {
  let autocountApi: AutocountApi;
  let drawingsApi: DrawingsApi;
  let linkedViewService: LinkedViewService;
  let measurementsApi: MeasurementsApi;
  let measurementsFeatures: MeasurementsFeatures;
  let sharedGraphicalTakeoffFacade: SharedGraphicalTakeoffFacade;
  let stateService: StateService;
  let sharedUserCompanySettingsApi: SharedUserCompanySettingsApi;
  let translocoService: TranslocoService;
  let detachedWindowService: DetachedWindowService;
  let featureFlagsApi: FeatureFlagsApi;
  let userSettingsApi: UserSettingsApi;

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

    detachedWindowService = MockService(DetachedWindowService, {
      isThisWindowDetached: jest.fn().mockReturnValue(false),
    });

    sharedGraphicalTakeoffFacade = MockService(SharedGraphicalTakeoffFacade, {
      isDigitalDrawingLoaded$: of(false),
      canvasTool$: EMPTY,
      loadedDrawing$: EMPTY,
      areAnnotationsHidden$: EMPTY,
      pointText$: EMPTY,
      pointText: signal('never' as 'always' | 'whenSelected' | 'never'),
      segmentLength$: EMPTY,
      segmentLength: signal('whenSelected' as 'always' | 'whenSelected' | 'never'),
      verticalLength$: EMPTY,
      verticalLength: signal('always' as 'always' | 'whenSelected' | 'never'),
      isSearchTextVisible: signal(false),
      takeoffEditingDisabled: signal(false),
      leftCanvasPanelContext: signal({ type: LeftCanvasPanelType.None }),
    });
    spyOnAllFunctions(sharedGraphicalTakeoffFacade);

    stateService = MockService(StateService, {
      keyboardShortcuts$: EMPTY,
    });

    sharedUserCompanySettingsApi = MockService(SharedUserCompanySettingsApi, {
      get canvasSettings$() {
        return of({} as CanvasSettings);
      },
      get canvasSettings() {
        return signal({} as CanvasSettings);
      },
    });
    spyOnAllFunctions(sharedUserCompanySettingsApi);

    linkedViewService = MockService(LinkedViewService);
    spyOnAllFunctions(linkedViewService);

    measurementsApi = MockService(MeasurementsApi, {
      isSummaryOpen: signal(false),
      setIsSummaryOpen: jest.fn(),
      downloadSummary: jest.fn(),
    });
    spyOnAllFunctions(measurementsApi);

    measurementsFeatures = MockService(MeasurementsFeatures, {
      inAppSummary: signal(true),
    });

    translocoService = MockService(TranslocoService);
    jest.spyOn(translocoService, 'translate').mockImplementation((key: string) => key as any);

    featureFlagsApi = MockService(FeatureFlagsApi, {
      getFlagStatus: jest.fn(),
    });

    userSettingsApi = MockService(UserSettingsApi, {
      updateUserSettings: jest.fn().mockName('updateUserSettings'),
    });

    TestBed.configureTestingModule({
      providers: [
        ToolbarButtonsConfig,
        { provide: AutocountApi, useValue: autocountApi },
        { provide: DetachedWindowService, useValue: detachedWindowService },
        { provide: DrawingsApi, useValue: drawingsApi },
        { provide: FeatureFlagsApi, useValue: featureFlagsApi },
        { provide: LinkedViewService, useValue: linkedViewService },
        { provide: MeasurementsApi, useValue: measurementsApi },
        { provide: MeasurementsFeatures, useValue: measurementsFeatures },
        { provide: SharedGraphicalTakeoffFacade, useValue: sharedGraphicalTakeoffFacade },
        { provide: SharedUserCompanySettingsApi, useValue: sharedUserCompanySettingsApi },
        { provide: StateService, useValue: stateService },
        { provide: TranslocoService, useValue: translocoService },
        { provide: UserSettingsApi, useValue: userSettingsApi },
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
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.rectangleWorkspace');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        rectangularWorkspace: { key: 'R' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.rectangularWorkspace.keyboardShortcut.combo$)).toEqual(
        keyboardShortcuts.rectangularWorkspace.key
      );
      expect(config.rectangularWorkspace.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.rectangleWorkspace'
      );
    });
  });

  describe('polygonWorkspace', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.polygonWorkspace.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.polygonWorkspace');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        polygonWorkspace: { key: 'P' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polygonWorkspace.keyboardShortcut.combo$)).toEqual(
        keyboardShortcuts.polygonWorkspace.key
      );
      expect(config.polygonWorkspace.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.polygonWorkspace'
      );
    });
  });

  describe('areaTakeoff', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.areaTakeoff.tooltipText$)).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.area'
      );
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
      expect(await firstValueFrom(config.lengthTakeoff.tooltipText$)).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.length'
      );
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
        length: { key: 'L' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.lengthTakeoff.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.length.key);
      expect(config.lengthTakeoff.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.length');
    });
  });

  describe('manualCountTakeoff', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.manualCountTakeoff.tooltipText$)).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.count'
      );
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
        count: { key: 'C' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.manualCountTakeoff.keyboardShortcut.combo$)).toEqual(
        keyboardShortcuts.count.key
      );
      expect(config.manualCountTakeoff.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.count'
      );
    });
  });

  describe('autoCount', () => {
    it('should have correct tooltip text', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.autoCount.tooltipText$)).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.autoCount'
      );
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
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.polygon');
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
        polygon: { key: 'A' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.polygon.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.polygon.key);
      expect(config.polygon.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.polygon');
    });
  });

  describe('rectangle', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.rectangle.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.rectangle');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        rectangle: { key: 'alt+r' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.rectangle.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.rectangle.key);
      expect(config.rectangle.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.rectangle');
    });
  });

  describe('circle', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.circle.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.circle');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        circle: { key: 'alt+c' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.circle.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.circle.key);
      expect(config.circle.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.circle');
    });
  });

  describe('stickyNote', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.note.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.note');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        note: { key: 'alt+n' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.note.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.note.key);
      expect(config.note.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.note');
    });
  });

  describe('arrow', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.arrow.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.arrow');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        arrow: { key: 'alt+a' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.arrow.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.arrow.key);
      expect(config.arrow.keyboardShortcut.description).toEqual('sharedGraphicalTakeoffFeature.takeoff.arrow');
    });
  });

  describe('lineHighlighter', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.lineHighlighter.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.lineHighlighter');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        lineHighlighter: { key: 'alt+h' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.lineHighlighter.keyboardShortcut.combo$)).toEqual(
        keyboardShortcuts.lineHighlighter.key
      );
      expect(config.lineHighlighter.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.lineHighlighter'
      );
    });
  });

  describe('freehandHighlighter', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.freehandHighlighter.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.freeHandHighlighter');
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

    it('should have set keyboard shortcut', async () => {
      const keyboardShortcuts: KeyboardShortcuts = {
        freehandHighlighter: { key: 'alt+h' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.freehandHighlighter.keyboardShortcut.combo$)).toEqual(
        keyboardShortcuts.freehandHighlighter.key
      );
      expect(config.freehandHighlighter.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.freeHandHighlighter'
      );
    });
  });

  describe('pen', () => {
    it('should have correct tooltip text', (done) => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pen.tooltipText$.subscribe((tooltip) => {
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.pen');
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
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.dimension');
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
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.takeoff.linkedView');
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
        currentStep: LinkedViewStep.addingFirstLink,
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
        expect(tooltip).toEqual('sharedGraphicalTakeoffFeature.canvas.addImage');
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
      { active: true, tooltip: 'sharedGraphicalTakeoffFeature.canvas.legend.hide' },
      { active: false, tooltip: 'sharedGraphicalTakeoffFeature.canvas.legend.show' },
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
      { areAnnotationsHidden: true, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.showAnnotations' },
      { areAnnotationsHidden: false, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.hideAnnotations' },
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
    [
      { current: 'never' as const, expected: 'always' },
      { current: 'always' as const, expected: 'never' },
      { current: 'whenSelected' as const, expected: 'never' },
    ].forEach(({ current, expected }) => {
      it(`should toggle pointText from "${current}" to "${expected}" when clicked`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'pointText').mockReturnValue(current);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.pointText.onClick();

        expect(sharedGraphicalTakeoffFacade.setPointText).toHaveBeenCalledWith(expected);
      });
    });

    [
      { value: 'always' as const, isActive: true, description: 'always' },
      { value: 'whenSelected' as const, isActive: true, description: 'whenSelected' },
      { value: 'never' as const, isActive: false, description: 'never' },
    ].forEach(({ value, isActive, description }) => {
      it(`isActive$ should be ${isActive} when pointText is "${description}"`, async () => {
        sharedGraphicalTakeoffFacade.pointText$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.pointText.isActive$)).toBe(isActive);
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
      { value: 'always' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.hidePointText' },
      { value: 'whenSelected' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.hidePointText' },
      { value: 'never' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.showPointText' },
    ].forEach(({ value, tooltip }) => {
      it(`should have the correct tooltip when pointText is "${value}"`, async () => {
        sharedGraphicalTakeoffFacade.pointText$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.pointText.tooltipText$)).toBe(tooltip);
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

  describe('segmentLength', () => {
    [
      { current: 'never' as const, expected: 'always' },
      { current: 'always' as const, expected: 'whenSelected' },
      { current: 'whenSelected' as const, expected: 'never' },
    ].forEach(({ current, expected }) => {
      it(`should cycle segmentLength from "${current}" to "${expected}" when clicked`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'segmentLength').mockReturnValue(current);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.segmentLength.onClick();

        expect(sharedGraphicalTakeoffFacade.setSegmentLength).toHaveBeenCalledWith(expected);
      });
    });

    [
      { value: 'always' as const, isActive: true },
      { value: 'whenSelected' as const, isActive: true },
      { value: 'never' as const, isActive: false },
    ].forEach(({ value, isActive }) => {
      it(`isActive$ should be ${isActive} when segmentLength is "${value}"`, async () => {
        sharedGraphicalTakeoffFacade.segmentLength$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.segmentLength.isActive$)).toBe(isActive);
      });
    });

    [
      { value: 'always' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.showSegmentLengthWhenSelected' },
      { value: 'whenSelected' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.hideSegmentLengths' },
      { value: 'never' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.showSegmentLengthAlways' },
    ].forEach(({ value, tooltip }) => {
      it(`should show tooltip "${tooltip}" when segmentLength is "${value}"`, async () => {
        sharedGraphicalTakeoffFacade.segmentLength$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.segmentLength.tooltipText$)).toBe(tooltip);
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.segmentLength.dataTestId).toBe('canvasToolSegmentLength');
    });
  });

  describe('verticalLength', () => {
    [
      { current: 'never' as const, expected: 'always' },
      { current: 'always' as const, expected: 'whenSelected' },
      { current: 'whenSelected' as const, expected: 'never' },
    ].forEach(({ current, expected }) => {
      it(`should cycle verticalLength from "${current}" to "${expected}" when clicked`, () => {
        jest.spyOn(sharedGraphicalTakeoffFacade, 'verticalLength').mockReturnValue(current);
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.verticalLength.onClick();

        expect(sharedGraphicalTakeoffFacade.setVerticalLength).toHaveBeenCalledWith(expected);
      });
    });

    [
      { value: 'always' as const, isActive: true },
      { value: 'whenSelected' as const, isActive: true },
      { value: 'never' as const, isActive: false },
    ].forEach(({ value, isActive }) => {
      it(`isActive$ should be ${isActive} when verticalLength is "${value}"`, async () => {
        sharedGraphicalTakeoffFacade.verticalLength$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.verticalLength.isActive$)).toBe(isActive);
      });
    });

    [
      { value: 'always' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.showVerticalLengthWhenSelected' },
      { value: 'whenSelected' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.hideVerticalLengths' },
      { value: 'never' as const, tooltip: 'sharedGraphicalTakeoffFeature.canvas.showVerticalLengthAlways' },
    ].forEach(({ value, tooltip }) => {
      it(`should show tooltip "${tooltip}" when verticalLength is "${value}"`, async () => {
        sharedGraphicalTakeoffFacade.verticalLength$ = of(value);

        const config = TestBed.inject(ToolbarButtonsConfig);

        expect(await firstValueFrom(config.verticalLength.tooltipText$)).toBe(tooltip);
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.verticalLength.dataTestId).toBe('canvasToolVerticalLength');
    });
  });

  describe('crosshair', () => {
    [{ enabled: true }, { enabled: false }].forEach((crosshair) => {
      it('should toggle crosshair when clicked', () => {
        const canvasSettings: CanvasSettings = { crossHairEnabled: crosshair.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));

        const config = TestBed.inject(ToolbarButtonsConfig);

        config.crosshair.onClick();

        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledExactlyOnceWith(
          'canvasSettings.crossHairEnabled',
          !crosshair.enabled
        );
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: true, description1: 'not be active', description2: 'disabled' },
    ].forEach((crosshair) => {
      it(`should ${crosshair.description1} when crosshair is ${crosshair.description2}`, async () => {
        const canvasSettings: CanvasSettings = { crossHairEnabled: crosshair.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));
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
      { enabled: true, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.deactivateCrosshair' },
      { enabled: false, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.activateCrosshair' },
    ].forEach((crosshair) => {
      it('should have the correct tooltip', async () => {
        const canvasSettings: CanvasSettings = { crossHairEnabled: crosshair.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));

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
        crosshairs: { key: 'H' },
      };
      stateService.keyboardShortcuts$ = of(keyboardShortcuts);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.crosshair.keyboardShortcut.combo$)).toEqual(keyboardShortcuts.crosshairs.key);
      expect(config.crosshair.keyboardShortcut.description).toEqual(
        'sharedGraphicalTakeoffFeature.takeoff.activateCrosshair'
      );
    });
  });
  describe('polar', () => {
    [{ enabled: true }, { enabled: false }].forEach((polarMode) => {
      it('should set polar mode when clicked', () => {
        const canvasSettings: CanvasSettings = { polarModeEnabled: polarMode.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));
        const config = TestBed.inject(ToolbarButtonsConfig);

        config.polar.onClick();

        expect(userSettingsApi.updateUserSettings).toHaveBeenCalledExactlyOnceWith(
          'canvasSettings.polarModeEnabled',
          !polarMode.enabled
        );
      });
    });

    [
      { enabled: true, description1: 'be active', description2: 'enabled' },
      { enabled: true, description1: 'not be active', description2: 'disabled' },
    ].forEach((polarMode) => {
      it(`should ${polarMode.description1} when polar mode is ${polarMode.description2}`, async () => {
        const canvasSettings: CanvasSettings = { polarModeEnabled: polarMode.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));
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
      { enabled: true, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.deactivatePolarMode' },
      { enabled: false, tooltip: 'sharedGraphicalTakeoffFeature.takeoff.activatePolarMode' },
    ].forEach((polarMode) => {
      it('should have the correct tooltip', async () => {
        const canvasSettings: CanvasSettings = { polarModeEnabled: polarMode.enabled } as CanvasSettings;
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings').mockImplementation(signal(canvasSettings));
        jest.spyOn(sharedUserCompanySettingsApi, 'canvasSettings$', 'get').mockReturnValue(of(canvasSettings));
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

      expect(await firstValueFrom(config.downloadActiveDrawing.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.canvas.downloadActiveDrawing'
      );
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
      jest.spyOn(measurementsFeatures, 'inAppSummary').mockImplementation(signal(true));
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.measurementSummary.onClick();

      expect(measurementsApi.setIsSummaryOpen).toHaveBeenCalledWith(true);
    });

    it('should call downloadSummary when clicked if InAppMeasurementSummary is not enabled', () => {
      jest.spyOn(measurementsApi, 'isSummaryOpen').mockReturnValue(false);
      jest.spyOn(measurementsFeatures, 'inAppSummary').mockImplementation(signal(false));
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.measurementSummary.onClick();

      expect(measurementsApi.downloadSummary).toHaveBeenCalled();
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

      expect(await firstValueFrom(config.measurementSummary.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.canvas.measurementSummary'
      );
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

  describe('pathway', () => {
    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.tooltipText$)).toBe('sharedGraphicalTakeoffFeature.takeoff.pathway');
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/pathway.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.pathway.dataTestId).toBe('canvasToolPathway');
    });

    it('should disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeTrue();
    });

    it('should disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is isometric', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeTrue();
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
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeTrue();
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
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeTrue();
    });
    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.isDisabled$)).toBeFalse();
    });

    it('should toggle pathway mode when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      config.pathway.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.pathway,
      });
    });

    it('should be active when pathway mode is enabled', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.pathway });

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.pathway.isActive$)).toBeTrue();
    });

    it('should not be active when canvas tool is not pathway', async () => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: 'not' + AnnotationGroupType.pathway } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.lengthTakeoff.isActive$)).toBeFalse();
    });
  });

  describe('avoidanceArea', () => {
    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.takeoff.avoidanceArea'
      );
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/avoidance-area.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(config.avoidanceArea.dataTestId).toBe('canvasToolAvoidanceArea');
    });

    it('should disabled when isDigitalDrawingLoaded is true', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
    });

    it('should be disabled when scale is Isometric and detached window', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      detachedWindowService.isThisWindowDetached = jest.fn().mockReturnValue(true);

      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is isometric', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId', scaleType: ScaleType.NoScale } as Scale);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
    });

    it('should be disabled when activeDrawingScale is not set', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(false);
      drawingsApi.activeDrawingScale$ = of(undefined);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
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
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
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
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeTrue();
    });

    it('should be enabled when isDigitalDrawingLoaded is true and activeDrawingScale is set and autocount context is different from ReviewingOnDrawing and AddingMissedSymbols', async () => {
      sharedGraphicalTakeoffFacade.isDigitalDrawingLoaded$ = of(true);
      drawingsApi.activeDrawingScale$ = of({ id: 'scaleId' } as Scale);
      const config = TestBed.inject(ToolbarButtonsConfig);
      expect(await firstValueFrom(config.avoidanceArea.isDisabled$)).toBeFalse();
    });

    it('should be active when canvas tool is avoidanceArea', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: AnnotationGroupType.avoidanceArea });

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.avoidanceArea.isActive$.subscribe((isActive) => {
        expect(isActive).toBeTrue();
        done();
      });
    });

    it('should not be active when canvas tool is not avoidanceArea', (done) => {
      sharedGraphicalTakeoffFacade.canvasTool$ = of({ name: 'not' + AnnotationGroupType.avoidanceArea } as CanvasTool);

      const config = TestBed.inject(ToolbarButtonsConfig);
      config.avoidanceArea.isActive$.subscribe((isActive) => {
        expect(isActive).toBeFalse();
        done();
      });
    });

    it('should toggle avoidanceArea mode when clicked', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.avoidanceArea.onClick();
      expect(sharedGraphicalTakeoffFacade.toggleCanvasTool).toHaveBeenCalledWith({
        name: AnnotationGroupType.avoidanceArea,
      });
    });
  });

  describe('searchText', () => {
    it('should call toggleSearchText when clicked', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      config.searchText.onClick();

      expect(sharedGraphicalTakeoffFacade.toggleSearchText).toHaveBeenCalledTimes(1);
    });

    it('should be active when isSearchTextVisible is true', async () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isSearchTextVisible').mockReturnValue(true);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.searchText.isActive$)).toBeTrue();
    });

    it('should not be active when isSearchTextVisible is false', async () => {
      jest.spyOn(sharedGraphicalTakeoffFacade, 'isSearchTextVisible').mockReturnValue(false);

      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.searchText.isActive$)).toBeFalse();
    });

    it('should always be enabled', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.searchText.isDisabled$)).toBeFalse();
    });

    it('should have the correct tooltip', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.searchText.tooltipText$)).toBe(
        'sharedGraphicalTakeoffFeature.canvas.searchText'
      );
    });

    it('should have correct icon', async () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(await firstValueFrom(config.searchText.icon$)).toEqual({
        svgSrc: '/assets/estimation/images/search-text.svg',
      });
    });

    it('should have correct dataTestId', () => {
      const config = TestBed.inject(ToolbarButtonsConfig);

      expect(config.searchText.dataTestId).toBe('canvasToolSearchText');
    });
  });
});
