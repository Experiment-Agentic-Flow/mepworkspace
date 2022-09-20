import { MockService } from 'ng-mocks';
import { Router } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { Observable, of, throwError, EMPTY } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { cold, hot } from 'jasmine-marbles';

import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { Customer } from '@hcworkspace/shared/platform/mep-license/model';
import {
  ApplicationSettings,
  DiscriminatorIndustry,
  EUSettings,
  RegionalSettings,
} from '@hcworkspace/shared/application-settings/model';

import { RegionalSettingsService } from '../../services/regional-settings.service';
import { ApplicationSettingsService } from '../../services/application-settings.service';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { ApplicationSettingsEffects } from './application-settings.effects';
import * as ApplicationSettingsActions from './application-settings.actions';
import { StateService } from '../../application-services/state.service';

describe('ApplicationSettingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    const applicationSettingsServiceStub: ApplicationSettingsService = <any>{
      getApplicationSettings() {},
      saveApplicationSettings() {},
      getUserAppData() {},
      saveUserAppData() {},
    };

    const regionalSettingsServiceStub: RegionalSettingsService = <any>{
      buildSettings() {},
    };

    const appSettingsStateService: StateService = <any>{
      improveIndustrySelectionEnabled$: of(false)
    };

    const toastServiceStub: ToastService = <any>{
      error() {},
      success() {},
    };


    const logsFacadeStub: LogsFacade = <any>{
      saveLog() {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    const initialState = <any>{
      customer: <any>{
        customer: <Customer>{
          accountId: '1234',
          accountName: 'customerName',
        },
      },
    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ApplicationSettingsEffects,
        {
          provide: ApplicationSettingsFacade,
          useFactory: () =>
            MockService(ApplicationSettingsFacade, {
              regionSettings$: of({}),
            }),
        },
        { provide: ApplicationSettingsService, useFactory: () => applicationSettingsServiceStub },
        { provide: StateService, useFactory: () => appSettingsStateService },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadApplicationSettings$', () => {
    it('should return ApplicationSettingsLoaded action with the payload result from the service when region is not null and industry is set', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: '',
        regionSettings: '',
        isEditMode: false,
      };
      spyOn(applicationSettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadApplicationSettings$.subscribe((result) => resultData.push(result));

      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.loadApplicationSettingsSuccess({ applicationSettings: toReturnData })
      );
    });

    it('should return SelectRegionForApplicationSettings action when the result from service has no region', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: null,
        industry: DiscriminatorIndustry.Mechanical,
        tenant: '',
        regionSettings: '',
        isEditMode: false,
      };
      const serviceSpy = spyOn(applicationSettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      let resultData: any = null;
      subject.loadApplicationSettings$.subscribe((setting) => (resultData = setting));

      expect(resultData).toEqual(ApplicationSettingsActions.selectRegionForApplicationSettings());
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return SetDefaultIndustrySetting action when the result from service has a region but no industry', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const toReturnData: ApplicationSettings = <any>{
        region: 'US',
        industry: undefined,
        tenant: '',
        regionSettings: '',
        isEditMode: false,
      };
      const serviceSpy = spyOn(applicationSettingsService, 'getApplicationSettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      let resultData: any = null;
      subject.loadApplicationSettings$.subscribe((result) => (resultData = result));

      expect(resultData).toEqual(
        ApplicationSettingsActions.setDefaultIndustrySettings({ applicationSettings: toReturnData })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ApplicationSettingsError when an error happens', () => {
      actions$ = of(ApplicationSettingsActions.loadApplicationSettings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error happened!';
      spyOn(applicationSettingsService, 'getApplicationSettings').and.returnValue(throwError(error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadApplicationSettings$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(ApplicationSettingsActions.loadApplicationSettingsFailure({ error }));
    });
  });

  describe('saveApplicationSettings$', () => {
    it('should return saveApplicationSettingsSuccess action', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const serviceSpy = spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettingsSuccess({ applicationSettings: settings })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call toast service when Industry is updated successfully', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
      };

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });

    beforeEach(() => {
      const appSettingsStateService = TestBed.inject(StateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);
    });
    it('should return a different toast message when Industry is updated successfully and user has the improveIndustrySelection feature flag', () => {
      const euSettings: RegionalSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
      };
     

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveApplicationSettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSpy).toHaveBeenCalledWith("en.region.industriesResetSuccessfully");
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
    });

    it('should emit ApplicationSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(cold('#', {}, error));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'error');
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('buildApplicationSettings$', () => {
    it('should return SaveApplicationSettings action with a ApplicationSettings payload', () => {
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const regionalSettings: RegionalSettings = {};
      const applicationSettings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: regionalSettings,
        isEditMode: false,
      };

      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const serviceSpy = spyOn(regionalSettingsService, 'buildSettings').and.returnValue(
        of(applicationSettings.regionSettings)
      );

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings }),
      });

      const emits = [];
      subject.buildApplicationSettings$.subscribe((d) => emits.push(d));

      expect(subject.buildApplicationSettings$).toBeObservable(
        hot('a', {
          a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: applicationSettings }),
        })
      );

      expect(serviceSpy).toHaveBeenCalled();
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', {
        a: ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: settings }),
      });
      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const error = { message: 'error!' };
      spyOn(regionalSettingsService, 'buildSettings').and.returnValue(cold('#', {}, error));

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.buildApplicationSettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(logsFacadeSpy).toHaveBeenCalled();
    });
  });

  describe('updateIndustrySettings$', () => {
    it('should return SaveApplicationSettings action with industry default to Mechanical', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: undefined,
        tenant: 'customer accountId',
        regionSettings: <any>{},
        isEditMode: false,
      };
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      actions$ = of(ApplicationSettingsActions.setDefaultIndustrySettings({ applicationSettings: settings }));
      const resultActions = [];
      subject.updateIndustrySettings$.subscribe((d) => resultActions.push(d));

      const expectedSettings: ApplicationSettings = <any>{
        region: 'UK',
        industry: DiscriminatorIndustry.Mechanical,
        tenant: 'customer accountId',
        regionSettings: <any>{},
        isEditMode: false,
      };

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: expectedSettings })
      );
    });
  });

  describe('updateWbsForest$', () => {
    it('should return SaveCompanyWbsForestSuccess action', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(ApplicationSettingsActions.saveApplicationWbsForest({ applicationSettings: settings }));

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const serviceSpy = spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultActions = [];
      subject.updateWbsForest$.subscribe((res) => {
        resultActions.push(res);
        expect(res).toEqual(
          ApplicationSettingsActions.saveApplicationWbsForestSuccess({ applicationSettings: settings })
        );
      });

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = hot('a', {
        a: ApplicationSettingsActions.saveApplicationWbsForest({ applicationSettings: settings }),
      });

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.updateWbsForest$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error: error }) })
      );
    });
  });

  describe('UpdateDefaultMeasurementUnits$', () => {
    const euSettings: EUSettings = {
      luckinsIdentifier: '1222222222222',
    };
    const settings: ApplicationSettings = <any>{
      estimationSettings: { defaultMeasurementUnits: '' },
      region: 'UK',
      industry: 'Mechanical',
      tenant: 'customer accountId',
      regionSettings: euSettings,
      isEditMode: false,
    };
    it('should return SaveDefaultMeasurementUnitsSuccess action', () => {
      actions$ = of(ApplicationSettingsActions.setDefaultMeasurementUnits({ measurementUnits: 'UsScale' }));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(settings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.setDefaultMeasurementUnits$.subscribe((result) => resultData.push(result));
      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.saveDefaultMeasurementUnitsSuccess({ applicationSettings: settings })
      );
    });

    it('should catchError when an error happens', () => {
      actions$ = of(ApplicationSettingsActions.setDefaultMeasurementUnits({ measurementUnits: 'UsScale' }));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.applicationSettings$ = of(settings);

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error happened!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(throwError(error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.setDefaultMeasurementUnits$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(ApplicationSettingsActions.applicationSettingsFailure({ error: error }));
    });
  });
});
