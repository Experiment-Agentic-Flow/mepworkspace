import { TestBed } from '@angular/core/testing';
import { SharedUserSettingsStateService } from './shared-user-settings-state.service';
import { SymbolPointsFacade } from '@hcworkspace/shared/estimating/symbol-points/data-access';
import { of } from 'rxjs';
import { hot } from 'jasmine-marbles';
import { LicenseFacade } from '@hcworkspace/shared/platform/mep-license/data-access';
import { ApplicationSettingsFacade } from '@hcworkspace/shared/application-settings/data-access';
import { SharedUserSettingsDataAccessStateService } from './shared-user-settings-data-access-state.service';
import { KEY_BINDING_ACTION } from '@hcworkspace/shared/estimating/user-settings/model';
import { environment } from '../../environments/environment';

describe('SharedSettingsStateService', () => {
  const licenseFacadeStub = <any>{
    featureFlagData$: of(),
    isEUContent$: of(),
    defaultMeasurementUnits$: of(),
  };
  const symbolpointsFacadeStub = {
    allSymbolPoints$: of(),
    loadSymbolPoints() {},
    selectedSymbolPointIds$: of(),
    loadSelectedSymbolPointIds() {},
    saveSelectedSymbolPointIds() {},
  };

  const applicationSettingsFacadeStub = {
    applicationSettings$: of(),
    setDefaultMeasurementUnits() {},
  };

  const sharedUserSettingsDataAccessStateServiceStub = {
    defaultKeyboardShortcuts$: of(),
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        SharedUserSettingsStateService,
        { provide: SymbolPointsFacade, useFactory: () => symbolpointsFacadeStub },
        { provide: LicenseFacade, useFactory: () => licenseFacadeStub },
        { provide: ApplicationSettingsFacade, useFactory: () => applicationSettingsFacadeStub },
        {
          provide: SharedUserSettingsDataAccessStateService,
          useFactory: () => sharedUserSettingsDataAccessStateServiceStub,
        },
      ],
    });
  });

  describe('allSymbolPoints$', () => {
    it('should provide allSymbolPoints$ value based on symbol points load', () => {
      const symbolPoints = [{ id: '1', name: 'primary', tags: '', url: '', fileType: 'svg' }];
      const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
      symbolPointsFacadeStub.allSymbolPoints$ = hot('a', { a: symbolPoints });
      const subject = TestBed.inject(SharedUserSettingsStateService);
      expect(subject.allSymbolPoints$).toBeObservable(hot('a', { a: symbolPoints }));
    });
  });

  describe('selectedSymbolPointIds$', () => {
    it('should provide selectedSymbolPointIds$ value based on symbol points load', () => {
      const selectedSymbolPointIDs = ['1', '2'];
      const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
      symbolPointsFacadeStub.selectedSymbolPointIds$ = hot('a', { a: selectedSymbolPointIDs });
      const subject = TestBed.inject(SharedUserSettingsStateService);
      expect(subject.selectedSymbolPointIds$).toBeObservable(hot('a', { a: selectedSymbolPointIDs }));
    });
  });

  it('should call loadSymbolPoints on loadAllSymbolPoints()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedUserSettingsStateService = TestBed.inject(SharedUserSettingsStateService);
    spyOn(symbolPointsFacadeStub, 'loadSymbolPoints').and.callThrough();
    service.loadAllSymbolPoints();
    expect(symbolPointsFacadeStub.loadSymbolPoints).toHaveBeenCalled();
  });

  it('should call loadSelectedSymbolPointIds on loadSelectedSymbolPointIds()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedUserSettingsStateService = TestBed.inject(SharedUserSettingsStateService);
    spyOn(symbolPointsFacadeStub, 'loadSelectedSymbolPointIds').and.callThrough();
    service.loadSelectedSymbolPointIds();
    expect(symbolPointsFacadeStub.loadSelectedSymbolPointIds).toHaveBeenCalled();
  });

  it('should call saveSelectedSymbolPointIds on updateSelectedSymbolPointIds()', () => {
    const symbolPointsFacadeStub = TestBed.inject(SymbolPointsFacade) as SymbolPointsFacade;
    const service: SharedUserSettingsStateService = TestBed.inject(SharedUserSettingsStateService);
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
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enableAddersElevationFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableShowOnDrawingFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_ShowOnDrawing: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enableShowOnDrawingFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enablePolarModeSettingsfeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_PolarMode: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enablePolarModeSettingsfeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableSymbolPointsFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SymbolPoints: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enableSymbolPointsFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enableStylesFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_Styles: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enableStylesFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('enablePerformanceFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_CanvasRendering: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enablePerformanceFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  it('should call setDefaultMeasurementUnits', () => {
    const applicationSettingsFacadeStub = TestBed.inject(ApplicationSettingsFacade) as ApplicationSettingsFacade;
    const service: SharedUserSettingsStateService = TestBed.inject(SharedUserSettingsStateService);
    spyOn(applicationSettingsFacadeStub, 'setDefaultMeasurementUnits').and.callThrough();
    service.setDefaultMeasurementUnits('UsScale');

    expect(applicationSettingsFacadeStub.setDefaultMeasurementUnits).toHaveBeenCalled();
  });

  describe('enableKeyboardShortcutsFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_KeyboardShortcuts: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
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
    const subject = TestBed.inject(SharedUserSettingsStateService);
    subject.defaultKeyboardShortcuts$ = of(defaultKeyboardShortcuts);

    subject.defaultKeyboardShortcuts$.subscribe((res) => result.push(res));
    expect(result[0]).toEqual(defaultKeyboardShortcuts);
  });

  describe('enableSelectionOutlineFeature$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_LC_SelectionOutline: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.enableSelectionOutlineFeature$).toBeObservable(hot('a', { a: value }));
      })
    );
  });

  describe('isEUContent$', () => {
    [true, false].forEach((value) =>
      it(`should provide value (${value}) based on feature flag`, () => {
        const licenseFacadeStub = TestBed.inject(LicenseFacade) as LicenseFacade;
        licenseFacadeStub.featureFlagData$ = hot('a', { a: { TruEst_SwissLicense: value } });
        const subject = TestBed.inject(SharedUserSettingsStateService);
        expect(subject.isEUContent$).toBeObservable(hot('a', { a: value }));
      })
    );
  });
});
