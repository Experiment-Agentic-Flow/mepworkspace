import { TestBed } from '@angular/core/testing';
import { ToastService } from '@hcworkspace/shared/legacy/utils-common';
import { provideMockActions } from '@ngrx/effects/testing';
import { EMPTY, Observable, of, ReplaySubject, throwError } from 'rxjs';

import { ApplicationSettingsEffects } from './application-settings.effects';
import {
  LoadCompanySettings,
  CompanySettingsLoaded,
  BuildCompanySettings,
  ApplicationSettingsError,
  SelectRegionForCompanySettings,
  SetDefaultIndustrySetting,
  SaveCompanySettings,
  CompanySettingsSaved,
  SaveCompanyWbsForest,
  SaveCompanyWbsForestSuccess,
  SetDefaultMeasurementUnits,
  SaveDefaultMeasurementUnitsSuccess,
} from './application-settings.actions';
import { CompanySettingsService } from '../services/company-settings.service';
import { CompanySettings, EUSettings } from '@hcworkspace/data-models/estimate-models';
import { RegionalSettingsService } from '../services/regional-settings.service';
import { LogsFacade } from '@hcworkspace/shared/legacy/logger';
import { Router } from '@angular/router';
import { hot, cold } from 'jasmine-marbles';
import { DataPersistence } from '@nrwl/angular';
import { provideMockStore } from '@ngrx/store/testing';
import { Customer } from '@hcworkspace/shared/mep-license/model';
import { ApplicationSettingsFacade } from './application-settings.facade';
import { MockService } from 'ng-mocks';
import { AppSettingsStateService } from '../application-services/state.service';
import { TranslocoService, TranslocoTestingModule, TRANSLOCO_CONFIG } from '@ngneat/transloco';

describe('ApplicationSettings Effects', () => {
  let actions$: Observable<any>;

  beforeEach(() => {
    actions$ = new ReplaySubject(1);
    const companySettingsServiceStub: CompanySettingsService = <any>{
      getCompanySettings(): any {},
      saveCompanySettings(): any {},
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

    const appSettingsStateService = MockService(AppSettingsStateService, {
      improveIndustrySelectionEnabled$: of(false)
    });

    const initialState = <any>{
      customer: <any>{
        customer: <Customer>{
          accountId: '1234',
          accountName: 'customerName',
          expiration: undefined,
          licenseState: 1,
          sku: 'sku',
          uuid: '1234uuid',
        },
      },
    };

    const appSettingsFacadeStub = {
      regionSettings$: of({
        luckinsIdentifier: '1222222222222',
      }),

    };

    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule],
      providers: [
        ApplicationSettingsEffects,       
        { provide: ApplicationSettingsFacade, useFactory: () => appSettingsFacadeStub },
        { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: ToastService, useFactory: () => toastServiceStub },
        { provide: TRANSLOCO_CONFIG, useValue: { missingHandler: { logMissingKey: false } } },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        { provide: AppSettingsStateService, useFactory: () => appSettingsStateService },
        provideMockActions(() => actions$),
        provideMockStore({ initialState }),
      ],
    });
  });

  it('should be created', () => {
    const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
    expect(subject).toBeTruthy();
  });

  describe('loadCompanySettings$', () => {
    it('should return CompanySettingsLoaded action with the payload result from the service when region is not null and industry is set', () => {
      actions$ = of(new LoadCompanySettings());

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: 'UK', industry: 'Mechanical' };
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadCompanySettings$.subscribe((result) => resultData.push(result));

      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(new CompanySettingsLoaded(toReturnData));
    });

    it('should return SelectRegionForCompanySettings action when the result from service has no region', () => {
      actions$ = of(new LoadCompanySettings());

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: null };
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      let resultData: any = null;
      subject.loadCompanySettings$.subscribe((setting) => (resultData = setting));

      expect(resultData).toEqual(new SelectRegionForCompanySettings());
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return SetDefaultIndustrySetting action when the result from service has a region but no industry', () => {
      actions$ = of(new LoadCompanySettings());

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{ region: 'US', industry: undefined };
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      let resultData: any = null;
      subject.loadCompanySettings$.subscribe((result) => (resultData = result));

      expect(resultData).toEqual(new SetDefaultIndustrySetting(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a ApplicationSettingsError when an error happens', () => {
      actions$ = of(new LoadCompanySettings());

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const error = 'error happened!';
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(throwError(error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.loadCompanySettings$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(new ApplicationSettingsError(error));
    });
  });

  describe('saveCompanySettings$', () => {
    it('should return CompanySettingsSaved action', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(new SaveCompanySettings(settings));

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(of(settings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveCompanySettings$.subscribe((d) => resultActions.push(d));

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(new CompanySettingsSaved(settings));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should call toast service when Industry is updated successfully', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
      };

      actions$ = of(new SaveCompanySettings(settings));
      const companySettingsService = TestBed.inject(CompanySettingsService);
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveCompanySettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSpy).toHaveBeenCalledWith("en.region.industryResetSuccessfully");
    });

    it('should return a different toast message when Industry is updated successfully and user has the improveIndustrySelection feature flag', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: true,
      };
      const appSettingsStateService = TestBed.inject(AppSettingsStateService);
      appSettingsStateService.improveIndustrySelectionEnabled$ = of(true);

      actions$ = of(new SaveCompanySettings(settings));
      const companySettingsService = TestBed.inject(CompanySettingsService);
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(of(settings));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'success');

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultActions = [];
      subject.saveCompanySettings$.subscribe((d) => resultActions.push(d));

      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
      expect(toastServiceSpy).toHaveBeenCalledWith("en.region.industriesResetSuccessfully");
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      actions$ = hot('a', { a: new SaveCompanySettings(<any>{}) });

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveCompanySettings$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
    });

    it('should emit ApplicationSettingsError and call toast service when setting is in edit mode and an error happens', () => {
      actions$ = hot('a', { a: new SaveCompanySettings(<any>{ isEditMode: true }) });

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(cold('#', {}, error));

      const toastService = TestBed.inject(ToastService);
      const toastServiceSpy = spyOn(toastService, 'error');
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.saveCompanySettings$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
      expect(toastServiceSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('buildCompanySettings$', () => {
    it('should return SaveCompanySettings action with a CompanySettings payload', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const companySettings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const serviceSpy = spyOn(regionalSettingsService, 'buildSettings').and.returnValue(
        of(companySettings.regionSettings)
      );

      actions$ = of(new BuildCompanySettings(companySettings));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);
      const resultData = [];
      subject.buildCompanySettings$.subscribe((d) => resultData.push(d));

      expect(resultData[0]).toEqual(new SaveCompanySettings(companySettings));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit ApplicationSettingsError when an error happens', () => {
      actions$ = hot('a', { a: new BuildCompanySettings(<any>{}) });

      const regionalSettingsService = TestBed.inject(RegionalSettingsService);
      const error = <any>{ message: 'Contract management database creation failed!' };
      spyOn(regionalSettingsService, 'buildSettings').and.returnValue(cold('#', {}, error));

      const appSettingsFacade: ApplicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      appSettingsFacade.regionSettings$ = of(<any>{});

      const logsFacade = TestBed.inject(LogsFacade);
      const logsFacadeSpy = spyOn(logsFacade, 'saveLog');

      const subject = TestBed.inject(ApplicationSettingsEffects);

      expect(subject.buildCompanySettings$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
      expect(logsFacadeSpy).toHaveBeenCalledWith(`Building the Company settings failed: ${error.message}`, 'error');
    });
  });

  describe('updateIndustrySettings$', () => {
    it('should return SaveCompanySettings action with industry default to Mechanical', () => {
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: undefined,
        tenant: 'customer accountId',
        regionSettings: <any>{},
      };
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      actions$ = of(new SetDefaultIndustrySetting(settings));
      const resultActions = [];
      subject.updateIndustrySettings$.subscribe((d) => resultActions.push(d));

      const expectedSettings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: <any>{},
      };

      expect(resultActions.length).toEqual(1);
      expect(resultActions[0]).toEqual(new SaveCompanySettings(expectedSettings));
    });
  });

  describe('updateWbsForest$', () => {
    it('should return SaveCompanyWbsForestSuccess action', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = of(new SaveCompanyWbsForest(settings));

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(of(settings));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultActions = [];
      subject.updateWbsForest$.subscribe((res) => {
        resultActions.push(res);
        expect(res).toEqual(new SaveCompanyWbsForestSuccess(settings));
      });

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should catchError when an error happens', () => {
      const euSettings: EUSettings = {
        luckinsIdentifier: '1222222222222',
      };
      const settings: CompanySettings = <any>{
        region: 'UK',
        industry: 'Mechanical',
        tenant: 'customer accountId',
        regionSettings: euSettings,
        isEditMode: false,
      };

      actions$ = hot('a', { a: new SaveCompanyWbsForest(settings) });

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(cold('#', {}, error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      expect(subject.updateWbsForest$).toBeObservable(hot('a', { a: new ApplicationSettingsError(error) }));
    });
  });

  describe('UpdateDefaultMeasurementUnits$', () => {
    const euSettings: EUSettings = {
      luckinsIdentifier: '1222222222222',
    };
    const companySettings: CompanySettings = <any>{
      estimationSettings: { defaultMeasurementUnits: '' },
      region: 'UK',
      industry: 'Mechanical',
      tenant: 'customer accountId',
      regionSettings: euSettings,
      isEditMode: false,
    };
    it('should return SaveDefaultMeasurementUnitsSuccess action', () => {
      actions$ = of(new SetDefaultMeasurementUnits('UsScale'));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = of(companySettings);

      const companySettingsService = TestBed.inject(CompanySettingsService);
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(of(companySettings));

      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.updateDefaultMeasurementUnits$.subscribe((result) => resultData.push(result));
      expect(resultData.length).toEqual(1);
      expect(resultData[0]).toEqual(new SaveDefaultMeasurementUnitsSuccess(companySettings));
    });

    it('should catchError when an error happens', () => {
      actions$ = of(new SetDefaultMeasurementUnits('UsScale'));
      const applicationSettingsFacade = TestBed.inject(ApplicationSettingsFacade);
      applicationSettingsFacade.companySettings$ = of(companySettings);

      const companySettingsService = TestBed.inject(CompanySettingsService);
      const error = 'error happened!';
      spyOn(companySettingsService, 'saveCompanySettings').and.returnValue(throwError(error));
      const subject = TestBed.inject<ApplicationSettingsEffects>(ApplicationSettingsEffects);

      const resultData: any = [];
      subject.updateDefaultMeasurementUnits$.subscribe((result) => resultData.push(result));
      expect(resultData[0]).toEqual(new ApplicationSettingsError(error));
    });
  });
});
