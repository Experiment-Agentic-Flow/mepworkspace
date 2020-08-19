import { TestBed } from '@angular/core/testing';
import { ApplicationSettingsFacade } from '@hcworkspace/application-settings';
import { ToastService } from '@hcworkspace/utils-common';
import { TranslocoService } from '@ngneat/transloco';
import { provideMockActions } from '@ngrx/effects/testing';
import { Observable, of, throwError } from 'rxjs';

import { ApplicationSettingsEffects } from './application-settings.effects';
import {
  LoadCompanySettings,
  CompanySettingsLoaded,
  AddCompanySettings,
  CompanySettingsLoadedSuccess,
  BuildCompanySettings,
  ApplicationSettingsError,
  LoadUserAppSettings,
  UserAppSettingsLoaded,
  UserAppSettingsLoadError,
  SaveUserAppSettings,
  UserAppSettingsSaved,
  UserAppSettingsSaveError,
  ReadyForGainsightCall
} from './application-settings.actions';
import { CompanySettingsService } from '../services/company-settings.service';
import { CompanySettings, UKSettings, UserData } from '@hcworkspace/data-models/estimate-models';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { Router } from '@angular/router';
import { hot, cold } from '@nrwl/angular/testing';
import { DataPersistence, NxModule } from '@nrwl/angular';
import { StoreModule } from '@ngrx/store';
import { EffectsModule } from '@ngrx/effects';
import { UserSettingsService } from '../services/user-settings.service';

describe('ApplicationSettings Effects', () => {
  let actions$: Observable<any>;
  let subject: ApplicationSettingsEffects;

  const companySettingsServiceStub: CompanySettingsService = <any>{
    getCompanySettings(): any {},
    addCompanySettings: function() {},
    getUserAppData(): any {},
    saveUserAppData: function() {}
  };

  const userSettingsServiceStub: UserSettingsService = <any>{
    getUserAppData(): any {},
    saveUserAppData: function() {}
  };

  const regionalSettingsServiceStub: RegionalSettingsService = <any>{
    buildSettings(): any {}
  };

  const toastServiceStub: ToastService = <any> {
    error(): any {},
    success(): any {}
  };

  const transLocoServiceStub: TranslocoService = <any> {
    translate(): any {}
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };

  const router: Router = <any>{
    navigate() {}
  };

  const appSettingsFacadeStub = {
    regionSettings$: of({
      luckinsIdentifier: '1222222222222',
      contractManagementEnabled: true
    })
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        ApplicationSettingsEffects,
        DataPersistence,
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: UserSettingsService, useFactory: () => userSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TranslocoService, useFactory: () => transLocoServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get<ApplicationSettingsEffects>(ApplicationSettingsEffects);
  });

  it('should be created', () => {
    expect(subject).toBeTruthy();
  });

  describe('loadCompanySettings$', () => {
    it('should return CompanySettingsLoaded and ReadyForGainsightCall actions with the payload result from the service when region is not null', () => {
      const accountId = 'testAccountId';
      actions$ = of(new LoadCompanySettings(accountId));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: 'UK' };
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      const resultData: any = [];
      subject.loadCompanySettings$.subscribe(d => resultData.push(d));

      expect(resultData.length).toEqual(2);
      expect(resultData[0]).toEqual(new CompanySettingsLoaded(toReturnData));
      expect(resultData[1]).toEqual(new ReadyForGainsightCall());
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a CompanySettingsLoaded action with "" region value when result from service is null', () => {
      const accountId: string = 'testAccountId';
      actions$ = of(new LoadCompanySettings(accountId));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: null };
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      let resultData: any = null;
      subject.loadCompanySettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new CompanySettingsLoaded(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ApplicationSettingsError when an error happens', () => {
      actions$ = hot('a', { a: new LoadCompanySettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error happened!';
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.loadCompanySettings$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
    });
  });

  describe('saveCompanySettings$', () => {
    it('should return CompanySettingsLoaded, CompanySettingsLoadedSuccess and ReadyForGainsightCall actions', () => {
      const ukSettings: UKSettings = {
        luckinsIdentifier: '1222222222222',
        contractManagementEnabled: true
      };
      const settings: CompanySettings = {
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: ukSettings,
        isEditMode: false
      };

      actions$ = of(new AddCompanySettings(settings));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'addCompanySettings').and.returnValue(of(settings));

      const resultActions = [];
      subject.saveCompanySettings$.subscribe(d => resultActions.push(d));

      expect(resultActions.length).toEqual(3);
      expect(resultActions[0]).toEqual(new CompanySettingsLoaded(settings));
      expect(resultActions[1]).toEqual(new CompanySettingsLoadedSuccess(settings));
      expect(resultActions[2]).toEqual(new ReadyForGainsightCall());

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call toast service when Industry is updated successfully', () => {
      const ukSettings: UKSettings = {
        luckinsIdentifier: '1222222222222',
        contractManagementEnabled: true
      };
      const settings: CompanySettings = {
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: ukSettings,
        isEditMode: true
      };

      actions$ = of(new AddCompanySettings(settings));
      const companySettingsService = TestBed.get(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'addCompanySettings').and.returnValue(of(settings));

      const toastService = TestBed.get(ToastService);
      const toastServiceSpy = spyOn(toastService, 'success');

      const resultActions = [];
      subject.saveCompanySettings$.subscribe(d => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ApplicationSettingsError when an error happens', () => {
      actions$ = hot('a', { a: new AddCompanySettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'addCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.saveCompanySettings$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
    });
  });

  describe('buildCompanySettings$', () => {
    it('should return a AddCompanySettings action with a CompanySettings payload', () => {
      const ukSettings: UKSettings = {
        luckinsIdentifier: '1222222222222',
        contractManagementEnabled: true
      };
      const companySettings: CompanySettings = {
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: ukSettings,
        isEditMode: false
      };

      const regionalSettingsService = TestBed.get(RegionalSettingsService);
      const serviceSpy = spyOn(regionalSettingsService, 'buildSettings').and.returnValue(
        of(companySettings.regionSettings)
      );

      actions$ = of(new BuildCompanySettings(companySettings));

      let resultData = [];
      subject.buildCompanySettings$.subscribe(d => resultData.push(d));

      expect(resultData[0]).toEqual(new AddCompanySettings(companySettings));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      const logsFacade = TestBed.get(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');
      const regionalSettingsService = TestBed.get(RegionalSettingsService);

      const errorMessage = 'Contract management database creation failed!';
      spyOn(regionalSettingsService, 'buildSettings').and.returnValue(throwError(<any>{ message: errorMessage }));

      actions$ = of(new BuildCompanySettings(<any>{}));

      let resultData = [];
      subject.buildCompanySettings$.subscribe({
        error: result => {
          resultData.push(result);
        }
      });

      expect(logsFacadeSpy).toHaveBeenCalledWith(`Building the Company settings failed: ${errorMessage}`, 'error');
      expect(resultData[0] === errorMessage);
    });
  });

  describe('navigateToEstimates$', () => {
    it('should navigate to estimates when CompanySettingsLoadedSuccess is dispatched', () => {
      actions$ = of(new CompanySettingsLoadedSuccess(<any>{ region: 'US' }));
      const logsFacadeSpy = spyOn(TestBed.get(LogsFacade), 'saveLog');
      const routerSpy = spyOn(TestBed.get(Router), 'navigate');

      subject.navigateToEstimates$.subscribe();

      expect(logsFacadeSpy).toHaveBeenCalled;
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });

    it('should not navigate to estimates and not call saveLog when region is null', () => {
      actions$ = of(new CompanySettingsLoadedSuccess(<any>{ region: null }));
      const logsFacadeSpy = spyOn(TestBed.get(LogsFacade), 'saveLog');
      const routerSpy = spyOn(TestBed.get(Router), 'navigate');

      subject.navigateToEstimates$.subscribe();

      expect(logsFacadeSpy).not.toHaveBeenCalled;
      expect(routerSpy).not.toHaveBeenCalled;
    });
  });

  describe('loadUserAppSettings$', () => {
    it('should return a UserAppSettingsLoaded action with the payload result from the service', () => {
      actions$ = of(new LoadUserAppSettings());

      const userSettingsService = TestBed.get(UserSettingsService);
      const toReturnData: UserData = <any>{ value: 'mock user data' };
      const serviceSpy = spyOn(userSettingsService, 'getUserAppData').and.returnValue(of(toReturnData));

      let resultData: any = null;
      subject.loadUserAppSettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new UserAppSettingsLoaded(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a UserAppSettingsLoadError when an error happens', () => {
      actions$ = hot('a', { a: new LoadUserAppSettings() });

      const userSettingsService = TestBed.get(UserSettingsService);
      const error = 'error happened!';
      spyOn(userSettingsService, 'getUserAppData').and.returnValue(cold('#', {}, error));
      expect(subject.loadUserAppSettings$).toBeObservable(hot('a', { a: new UserAppSettingsLoadError(error) }));
    });
  });

  describe('saveUserAppSettings$', () => {
    const userAppData: UserData = {
      id: '11',
      value: 'mock user data'
    };

    it('should return a SaveUserAppSettings action with a SaveUserAppSettings payload', () => {
      const userSettingsService = TestBed.get(UserSettingsService);
      const serviceSpy = spyOn(userSettingsService, 'saveUserAppData').and.returnValue(of(userAppData));

      actions$ = of(new SaveUserAppSettings(userAppData));

      let resultData = [];
      subject.saveUserAppSettings$.subscribe(d => resultData.push(d));

      expect(resultData[0]).toEqual(new UserAppSettingsSaved(userAppData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      actions$ = hot('a', { a: new SaveUserAppSettings(userAppData) });

      const userSettingsService = TestBed.get(UserSettingsService);
      const error = 'error!';
      spyOn(userSettingsService, 'saveUserAppData').and.returnValue(cold('#', {}, error));
      expect(subject.saveUserAppSettings$).toBeObservable(hot('a', { a: new UserAppSettingsSaveError(error) }));
    });
  });
});
