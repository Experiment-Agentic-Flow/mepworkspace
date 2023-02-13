import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import {
  defaultData,
  KEY_BINDING_ACTION,
  PointTexts,
  SegmentLengths,
  verticalLength,
  VerticalLengths,
} from '@hcworkspace/shared/estimating/graphical-takeoff-settings-model';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { SharedUserSettingsFacade } from '@hcworkspace/shared/platform/user-settings-data-access';
import { hot } from 'jasmine-marbles';
import { of } from 'rxjs';
import { environment } from '../../environments/environment';
import { SharedGraphicalTakeoffSettingsStateService } from './shared-graphical-takeoff-settings-state.service';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';

describe('SharedGraphicalTakeoffSettingsStateService', () => {
  let licenseFacadeStub;
  let symbolpointsFacadeStub;
  let applicationSettingsFacadeStub;
  let sharedUserSettingsFacadeStub;
  let sharedUserSettingsDataAccessStateServiceStub;

  beforeEach(() => {
    licenseFacadeStub = <any>{
      featureFlagData$: of(),
      isEUContent$: of(),
      defaultMeasurementUnits$: of(),
    };
    symbolpointsFacadeStub = {
      allSymbolPoints$: of(),
      loadSymbolPoints() {},
      selectedSymbolPointIds$: of(),
      loadSelectedSymbolPointIds() {},
      saveSelectedSymbolPointIds() {},
    };

    applicationSettingsFacadeStub = {
      applicationSettings$: of(),
      setDefaultMeasurementUnits() {},
    };

    sharedUserSettingsFacadeStub = {
      userSettings$: of(),
      IsUserSettingsLoaded$: of(true),
      saveUserSettings() {},
      updateUserSettings() {},
    };

    sharedUserSettingsDataAccessStateServiceStub = {
      defaultKeyboardShortcuts$: of(),
    };

    TestBed.configureTestingModule({
      providers: [
        SharedGraphicalTakeoffSettingsStateService,
        { provide: SymbolPointsFacade, useFactory: () => symbolpointsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        { provide: SharedUserSettingsFacade, useFactory: () => sharedUserSettingsFacadeStub },
        {
          provide: SharedUserSettingsDataAccessStateService,
          useFactory: () => sharedUserSettingsDataAccessStateServiceStub,
        },
      ],
    });
  });

  describe('userSettings$', () => {
    it('should provide userSettings$ value of given', (done) => {
      const existingUserSettings = {
        canvasSettings: {
          verticalLength: verticalLength.elevation,
          adderValue: 0,
          showOnCanvas: true,
          showSegmentLength: SegmentLengths.showWhenSelected,
          showVerticalLength: VerticalLengths.showAlways,
          showPointText: PointTexts.showAlways,
          polarSettings: {
            polarCountEnabled: false,
            angleInterval: 45,
          },
          showOutline: true,
          outlineColor: '#fbad27',
          strokeWidth: 5,
        },
        performanceSettings: {
          performanceLevel: 'Custom',
          useCaching: false,
          isSkip: false,
          isKeepCaching: false,
          cacheDuration: 500,
        },
        keyboardShortcuts: {},
      };
      const sharedUserSettingsFacade = TestBed.inject(SharedUserSettingsFacade);
      sharedUserSettingsFacade.userSettings$ = of(existingUserSettings);
      sharedUserSettingsFacade.IsUserSettingsLoaded$ = of(true);
      const sharedUserSettingsDataAccessStateService = TestBed.inject(SharedUserSettingsDataAccessStateService);
      sharedUserSettingsDataAccessStateService.defaultKeyboardShortcuts$ = of(null);

      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);

      subject.userSettings$.subscribe((data) => {
        expect(data).toEqual(existingUserSettings);
        done();
      });
    });

    it('should provide default value', (done) => {
      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade);
      sharedUserSettingsFacadeStub.userSettings$ = of(null);
      sharedUserSettingsFacadeStub.IsUserSettingsLoaded$ = of(true);
      const sharedUserSettingsDataAccessStateServiceStub = TestBed.inject(SharedUserSettingsDataAccessStateService);
      sharedUserSettingsDataAccessStateServiceStub.defaultKeyboardShortcuts$ = of(null);

      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);

      subject.userSettings$.subscribe((data) => {
        const expectedData = { ...defaultData };
        expect(data).toEqual(expectedData);
        done();
      });
    });

    it('should provide default keyboard shortcut keys', () => {
      const expectedData = { ...defaultData };
      expectedData.keyboardShortcuts = {
        pan: 's+p',
        select: 'alt+s',
        count: 'c',
        length: 'l',
        polygon: 'a',
        search: 'f',
        disconnect: 'g',
        uncount: 'shift',
        polar: 'ctrl',
        cancelRun: 'esc',
        undo: 'ctrl+z',
        copy: 'ctrl+c',
        paste: 'ctrl+v',
        fitToWindow: 'ctrl+0',
        crosshairs: 'h',
        addToRun: 'ctrl+a',
        nextDrawing: 'pagedown',
        previousDrawing: 'pageup',
        previouslySelectedDrawing: 'left',
        nextSelectedDrawing: 'right',
        setActiveLayer: 'shift+l',
        setActiveStyle: 'shift+s',
        toggleAddersAndElevations: 'space',
      };

      const inputData = { ...defaultData };
      inputData.keyboardShortcuts = {
        pan: 's+p',
        select: 'alt+s',
        count: 'c',
        length: 'l',
        polygon: 'a',
        search: 'f',
        disconnect: 'g',
        uncount: 'shift',
        polar: 'ctrl',
        cancelRun: 'esc',
        undo: 'ctrl+z',
        copy: 'ctrl+c',
        paste: 'ctrl+v',
        fitToWindow: 'ctrl+0',
        crosshairs: 'h',
        addToRun: 'ctrl+a',
        nextDrawing: 'pagedown',
        previousDrawing: 'pageup',
        previouslySelectedDrawing: 'left',
        nextSelectedDrawing: 'right',
        setActiveLayer: 'shift+l',
        setActiveStyle: 'shift+s',
        toggleAddersAndElevations: 'space',
      };

      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade) as SharedUserSettingsFacade;
      sharedUserSettingsFacadeStub.userSettings$ = hot('a', { a: inputData });
      sharedUserSettingsFacadeStub.IsUserSettingsLoaded$ = of(true);
      const sharedUserSettingsDataAccessStateServiceStub = TestBed.inject(
        SharedUserSettingsDataAccessStateService
      ) as SharedUserSettingsDataAccessStateService;
      sharedUserSettingsDataAccessStateServiceStub.defaultKeyboardShortcuts$ = of({
        [KEY_BINDING_ACTION.pan]: 's+p',
        [KEY_BINDING_ACTION.select]: 'alt+s',
        [KEY_BINDING_ACTION.count]: 'c',
        [KEY_BINDING_ACTION.length]: 'l',
        [KEY_BINDING_ACTION.polygon]: 'a',
        [KEY_BINDING_ACTION.search]: 'f',
        [KEY_BINDING_ACTION.disconnect]: 'g',
        [KEY_BINDING_ACTION.uncount]: 'shift',
        [KEY_BINDING_ACTION.polar]: 'ctrl',
        [KEY_BINDING_ACTION.cancelRun]: 'esc',
        [KEY_BINDING_ACTION.undo]: 'ctrl+z',
        [KEY_BINDING_ACTION.copy]: 'ctrl+c',
        [KEY_BINDING_ACTION.paste]: 'ctrl+v',
        [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
        [KEY_BINDING_ACTION.crosshairs]: 'h',
        [KEY_BINDING_ACTION.addToRun]: 'ctrl+a',
        [KEY_BINDING_ACTION.nextDrawing]: 'pagedown',
        [KEY_BINDING_ACTION.previousDrawing]: 'pageup',
        [KEY_BINDING_ACTION.previouslySelectedDrawing]: 'left',
        [KEY_BINDING_ACTION.nextSelectedDrawing]: 'right',
        [KEY_BINDING_ACTION.setActiveLayer]: 'shift+l',
        [KEY_BINDING_ACTION.setActiveStyle]: 'shift+s',
        [KEY_BINDING_ACTION.toggleAddersAndElevations]: 'space',
      });

      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      subject.userSettings$.subscribe((data) => {
        expect(data).toEqual(expectedData);
      });
    });

    it('should provide default value of given settings', () => {
      const inputData = { ...defaultData };
      inputData.canvasSettings.verticalLength = null;
      inputData.canvasSettings.showSegmentLength = null;
      inputData.canvasSettings.showVerticalLength = null;
      inputData.canvasSettings.showPointText = null;
      inputData.canvasSettings.adderValue = null;
      inputData.canvasSettings.showOutline = null;
      inputData.canvasSettings.outlineColor = null;
      inputData.canvasSettings.strokeWidth = null;
      inputData.canvasSettings.polarSettings = null;
      inputData.canvasSettings.showOnCanvas = null;

      inputData.performanceSettings.cacheDuration = null;
      inputData.performanceSettings.isKeepCaching = null;
      inputData.performanceSettings.isSkip = null;
      inputData.performanceSettings.performanceLevel = null;
      inputData.performanceSettings.useCaching = null;

      const expectedData = { ...defaultData };
      expectedData.keyboardShortcuts = {};

      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade) as SharedUserSettingsFacade;
      sharedUserSettingsFacadeStub.userSettings$ = hot('a', { a: inputData });
      sharedUserSettingsFacadeStub.IsUserSettingsLoaded$ = of(true);
      const sharedUserSettingsDataAccessStateServiceStub = TestBed.inject(
        SharedUserSettingsDataAccessStateService
      ) as SharedUserSettingsDataAccessStateService;
      sharedUserSettingsDataAccessStateServiceStub.defaultKeyboardShortcuts$ = of(null);
      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      subject.userSettings$.subscribe((data) => {
        expect(data).toEqual(expectedData);
      });
    });

    it('should call sharedUserSettingsFacade.saveUserSettings', () => {
      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade) as SharedUserSettingsFacade;
      spyOn(sharedUserSettingsFacadeStub, 'saveUserSettings').and.callThrough();

      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      subject.saveUserSettings(<any>{});

      expect(sharedUserSettingsFacadeStub.saveUserSettings).toHaveBeenCalled();
    });

    it('should call sharedUserSettingsFacade.updateUserSettings', () => {
      const sharedUserSettingsFacadeStub = TestBed.inject(SharedUserSettingsFacade) as SharedUserSettingsFacade;
      spyOn(sharedUserSettingsFacadeStub, 'updateUserSettings').and.callThrough();

      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      subject.updateUserSettings('property', 'value');

      expect(sharedUserSettingsFacadeStub.updateUserSettings).toHaveBeenCalled();
    });
  });

  describe('allSymbolPoints$', () => {
    it('should provide allSymbolPoints$ value based on symbol points load', () => {
      const symbolPoints = [{ id: '1', name: 'primary', tags: '', url: '', fileType: 'svg' }];
      const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
      symbolPointsFacadeStub.allSymbolPoints$ = hot('a', { a: symbolPoints });
      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      expect(subject.allSymbolPoints$).toBeObservable(hot('a', { a: symbolPoints }));
    });
  });

  describe('selectedSymbolPointIds$', () => {
    it('should provide selectedSymbolPointIds$ value based on symbol points load', () => {
      const selectedSymbolPointIDs = ['1', '2'];
      const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
      symbolPointsFacadeStub.selectedSymbolPointIds$ = hot('a', { a: selectedSymbolPointIDs });
      const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
      expect(subject.selectedSymbolPointIds$).toBeObservable(hot('a', { a: selectedSymbolPointIDs }));
    });
  });

  it('should call loadSymbolPoints on loadAllSymbolPoints()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedGraphicalTakeoffSettingsStateService = TestBed.inject(
      SharedGraphicalTakeoffSettingsStateService
    );
    spyOn(symbolPointsFacadeStub, 'loadSymbolPoints').and.callThrough();
    service.loadAllSymbolPoints();
    expect(symbolPointsFacadeStub.loadSymbolPoints).toHaveBeenCalled();
  });

  it('should call loadSelectedSymbolPointIds on loadSelectedSymbolPointIds()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedGraphicalTakeoffSettingsStateService = TestBed.inject(
      SharedGraphicalTakeoffSettingsStateService
    );
    spyOn(symbolPointsFacadeStub, 'loadSelectedSymbolPointIds').and.callThrough();
    service.loadSelectedSymbolPointIds();
    expect(symbolPointsFacadeStub.loadSelectedSymbolPointIds).toHaveBeenCalled();
  });

  it('should call saveSelectedSymbolPointIds on updateSelectedSymbolPointIds()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedGraphicalTakeoffSettingsStateService = TestBed.inject(
      SharedGraphicalTakeoffSettingsStateService
    );
    spyOn(symbolPointsFacadeStub, 'saveSelectedSymbolPointIds').and.callThrough();
    const selectedIDs = ['1', '2'];
    service.updateSelectedSymbolPointIds(selectedIDs);
    expect(symbolPointsFacadeStub.saveSelectedSymbolPointIds).toHaveBeenCalled();
  });

  describe('enableAddersElevationFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        environment.features.addersElevation = false;
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_AddersElevation: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableAddersElevationFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableShowOnDrawingFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_ShowOnDrawing: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableShowOnDrawingFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enablePolarModeSettingsfeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_PolarMode: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enablePolarModeSettingsfeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableSymbolPointsFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SymbolPoints: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableSymbolPointsFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableStylesFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Styles: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableStylesFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enablePerformanceFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_CanvasRendering: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enablePerformanceFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call setDefaultMeasurementUnits', () => {
    const applicationSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    const service: SharedGraphicalTakeoffSettingsStateService = TestBed.inject(
      SharedGraphicalTakeoffSettingsStateService
    );
    spyOn(applicationSettingsFacadeStub, 'setDefaultMeasurementUnits').and.callThrough();
    service.setDefaultMeasurementUnits('UsScale');

    expect(applicationSettingsFacadeStub.setDefaultMeasurementUnits).toHaveBeenCalled();
  });

  describe('enableKeyboardShortcutsFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_KeyboardShortcuts: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableKeyboardShortcutsFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should return defaultKeyboardShortcuts', () => {
    const result = [];
    const defaultKeyboardShortcuts = {
      [KEY_BINDING_ACTION.pan]: 'p',
      [KEY_BINDING_ACTION.select]: 's',
      [KEY_BINDING_ACTION.count]: 'c',
      [KEY_BINDING_ACTION.length]: 'l',
      [KEY_BINDING_ACTION.polygon]: 'a',
      [KEY_BINDING_ACTION.search]: 'f',
      [KEY_BINDING_ACTION.disconnect]: 'g',
      [KEY_BINDING_ACTION.uncount]: 'shift',
      [KEY_BINDING_ACTION.polar]: 'ctrl',
      [KEY_BINDING_ACTION.undo]: 'esc',
      [KEY_BINDING_ACTION.copy]: 'ctrl+c',
      [KEY_BINDING_ACTION.paste]: 'ctrl+v',
      [KEY_BINDING_ACTION.fitToWindow]: 'ctrl+0',
    };
    const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
    subject.defaultKeyboardShortcuts$ = of(defaultKeyboardShortcuts);

    subject.defaultKeyboardShortcuts$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual(defaultKeyboardShortcuts);
  });

  describe('enableSelectionOutlineFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SelectionOutline: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.enableSelectionOutlineFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('isEUContent$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_SwissLicense: value } });
        const subject = TestBed.inject(SharedGraphicalTakeoffSettingsStateService);
        expect(subject.isEUContent$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
