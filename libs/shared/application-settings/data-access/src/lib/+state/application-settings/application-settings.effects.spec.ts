import { TestBed } from '@angular/core/testing';
import { Observable, of, ReplaySubject, throwError } from 'rxjs';
import { provideMockActions } from '@ngrx/effects/testing';
import { provideMockStore } from '@ngrx/store/testing';
import { NxModule, DataPersistence } from '@nrwl/angular';
import { cold, hot } from '@nrwl/angular/testing';
import { Router } from '@angular/router';
import { ApplicationSettingsEffects } from './application-settings.effects';
import * as ApplicationSettingsActions from './application-settings.actions';
import { LogsFacade } from '@hcworkspace/logger';
import { TranslocoService } from '@ngneat/transloco';
import { ToastService } from '@hcworkspace/utils-common';
import { RegionalSettingsService } from '../../services/regional-settings.service';
import { ApplicationSettingsService } from '../../services/application-settings.service';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { Customer } from '@hcworkspace/shared/mep-license-v3/model';
import { ApplicationSettings } from '@hcworkspace/shared/application-settings/model';
import { USSettings } from '@hcworkspace/data-models/estimate-models';

describe('ApplicationSettingsEffects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const applicationSettingsServiceStub: ApplicationSettingsService = <any>{
      getApplicationSettings(): any {},
      saveApplicationSettings(): any {},
      getUserAppData(): any {},
      saveUserAppData: function () {},
    };

    const regionalSettingsServiceStub: RegionalSettingsService = <any>{
      buildSettings(): any {},
    };

    const toastServiceStub: ToastService = <any>{
      error(): any {},
      success(): any {},
    };

    const transLocoServiceStub: TranslocoService = <any>{
      translate(): any {},
    };

    const logsFacadeStub: LogsFacade = <any>{
      saveLog(): any {},
    };

    const router: Router = <any>{
      navigate() {},
    };

    const appSettingsFacadeStub = {
      regionSettings$: of({}),
    };
    const initialState = <any>{
      customer: <any>{
        customer: <Customer>{
          id: '1234',
          name: 'customerName',
        },
      },
    };
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot()],
      providers: [
        ApplicationSettingsEffects,
        DataPersistence,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: ApplicationSettingsService, useFactory: () => applicationSettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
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
      const toReturnData: ApplicationSettings = <any>{ region: 'UK', industry: 'Mechanical' };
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
      const toReturnData: ApplicationSettings = <any>{ region: null };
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
      const toReturnData: ApplicationSettings = <any>{ region: 'US', industry: undefined };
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
      const euSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }));

      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const serviceSpy = spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(of(settings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveCompanySettings$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettingsSuccess({ applicationSettings: settings })
      );

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call toast service when Industry is updated successfully', () => {
      const euSettings: USSettings = {};
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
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
      subject.saveCompanySettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: {},
        isEditMode: true,
      };

      actions$ = hot('a', { a: ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: settings }) });
      const applicationSettingsService = TestBed.inject(ApplicationSettingsService);
      const error = 'error!';
      spyOn(applicationSettingsService, 'saveApplicationSettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveCompanySettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
    });

    it('should emit ApplicationSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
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

      expect(subject.saveCompanySettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('buildApplicationSettings$', () => {
    it('should return SaveApplicationSettings action with a ApplicationSettings payload', () => {
      const euSettings: USSettings = {};
      const applicationSettings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const serviceSpy = spyOn(regionalSettingsService, 'buildSettings').and.returnValue(
        of(applicationSettings.regionSettings)
      );

      actions$ = of(ApplicationSettingsActions.buildApplicationSettings({ applicationSettings: applicationSettings }));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultData = [];
      subject.buildCompanySettings$.subscribe((d) => resultData.push(d));

      expect(resultData[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: applicationSettings })
      );
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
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

      expect(subject.buildCompanySettings$).toBeObservable(
        hot('a', { a: ApplicationSettingsActions.applicationSettingsFailure({ error }) })
      );
      expect(logsFacadeSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('updateIndustrySettings$', () => {
    it('should return SaveApplicationSettings action with industry default to Mechanical', () => {
      const settings: ApplicationSettings = <any>{
        region: 'UK',
        industry: undefined,
        tenant: 'customer accountId',
        regionSettings: <any>{},
      };
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      actions$ = of(ApplicationSettingsActions.setDefaultIndustrySettings({ applicationSettings: settings }));
      const resultActions = [];
      subject.updateIndustrySettings$.subscribe((d) => resultActions.push(d));

      const expectedSettings: ApplicationSettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: <any>{},
      };

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(
        ApplicationSettingsActions.saveApplicationSettings({ applicationSettings: expectedSettings })
      );
    });
  });
});
