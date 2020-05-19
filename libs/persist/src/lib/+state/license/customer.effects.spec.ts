import { CompanySettingsService } from '../../../../../application-settings/src/lib/services/company-settings.service';
import { TestBed } from '@angular/core/testing';
import { of, Observable, throwError } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold, getTestScheduler } from '@nrwl/nx/testing';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerSelected,
  LoadCompanySettings,
  CompanySettingsLoaded,
  AddCompanySettings,
  CustomerLoadError,
  CompanySettingsLoadedSuccess,
  BuildCompanySettings
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { Router } from '@angular/router';
import { LogsFacade } from '@hcworkspace/logger';
import { RegionalSettingsService } from '../../../../../application-settings/src/lib/services/regional-settings.service';
import { UKSettings, Customer, CompanySettings } from '@hcworkspace/data-models/estimate-models';

describe('CustomerEffects', () => {
  const customer: Customer = {
    accountId: '123',
    accountName: 'foo',
    expiration: null,
    licenseState: 123,
    sku: 'sku',
    uuid: 'uuid'
  };

  let actions$: Observable<any>;
  let subject: CustomerEffects;
  const mockRestLicenseService = jasmine.createSpyObj('RestLicenseService', [
    'addUser',
    'saveCustomer',
    'getCustomers'
  ]);
  mockRestLicenseService.saveCustomer.and.returnValue(of(new CustomerSelected(customer)));
  mockRestLicenseService.getCustomers.and.returnValue(of([customer]));

  const companySettingsServiceStub: CompanySettingsService = <any>{
    getCompanySettings(): any {},
    addCompanySettings: function() {}
  };

  const regionalSettingsServiceStub: RegionalSettingsService = <any>{
    buildSettings(): any {}
  };

  const logsFacadeStub: LogsFacade = <any>{
    saveLog(): any {}
  };

  const router: Router = <any>{
    navigate() {}
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useValue: mockRestLicenseService },
        { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub },
        { provide: RegionalSettingsService, useFactory: () => regionalSettingsServiceStub },
        { provide: LogsFacade, useFactory: () => logsFacadeStub },
        { provide: Router, useFactory: () => router },
        provideMockActions(() => actions$)
      ]
    });

    subject = TestBed.get(CustomerEffects);
  });

  describe('loadCustomer$', () => {
    it('should work', () => {
      actions$ = hot('-a-|', { a: new LoadCustomer() });
      expect(subject.loadCustomer$).toBeObservable(hot('-a-|', { a: new CustomerLoaded([customer]) }));
    });
  });

  describe('loadCompanySettings$', () => {
    it('should return a CompanySettingsLoaded action with the payload result from the service', () => {
      const accountId: string = 'testAccountId';
      actions$ = of(new LoadCompanySettings(accountId));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{};
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      let resultData: any = null;
      subject.loadCompanySettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new CompanySettingsLoaded(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should return a CompanySettingsLoaded action with "" region value when result from service is null', () => {
      const accountId: string = 'testAccountId';
      actions$ = of(new LoadCompanySettings(accountId));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{region: null};
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      let resultData: any = null;
      subject.loadCompanySettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new CompanySettingsLoaded(toReturnData));
      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a CustomerLoadError when an error happens', () => {
      actions$ = hot('a', { a: new LoadCompanySettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error happened!';
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.loadCompanySettings$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
    });
  });

  describe('saveCompanySettings$', () => {
    it('should return CompanySettingsLoaded and CompanySettingsLoadedSuccess actions', () => {
      const ukSettings: UKSettings = {
        luckinsIdentifier: '1222222222222',
        contractManagementEnabled: true
      };
      const settings: CompanySettings = {
        region: 'UK',
        tenant: 'customer accountId',
        regionSettings: ukSettings
      };

      actions$ = of(new AddCompanySettings(settings));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'addCompanySettings').and.returnValue(of(settings));

      let resultActions = [];
      subject.saveCompanySettings$.subscribe(d => resultActions.push(d));

      expect(resultActions.length).toEqual(2);
      expect(resultActions[0]).toEqual(new CompanySettingsLoaded(settings));
      expect(resultActions[1]).toEqual(new CompanySettingsLoadedSuccess(settings));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
    });

    it('should emit a CustomerLoadError when an error happens', () => {
      actions$ = hot('a', { a: new AddCompanySettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'addCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.saveCompanySettings$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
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
        tenant: 'customer accountId',
        regionSettings: ukSettings
      };

      const regionalSettingsService = TestBed.get(RegionalSettingsService);
      const serviceSpy = spyOn(regionalSettingsService, 'buildSettings').and.returnValue(of(companySettings.regionSettings));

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
      spyOn(regionalSettingsService, 'buildSettings').and.returnValue(throwError(<any>{message:errorMessage}));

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
      getTestScheduler().flush();

      expect(logsFacadeSpy).toHaveBeenCalled;
      expect(routerSpy).toHaveBeenCalledWith(['estimates']);
    });
  });
});
