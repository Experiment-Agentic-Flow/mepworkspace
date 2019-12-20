import { CompanySettingsService } from './../../license/services/company-settings.service';
import { Customer } from './customer.reducer';
import { TestBed } from '@angular/core/testing';
import { of, Observable } from 'rxjs';

import { EffectsModule } from '@ngrx/effects';
import { StoreModule } from '@ngrx/store';
import { provideMockActions } from '@ngrx/effects/testing';

import { NxModule } from '@nrwl/nx';
import { DataPersistence } from '@nrwl/nx';
import { hot, cold } from '@nrwl/nx/testing';
import { CustomerEffects } from './customer.effects';
import {
  LoadCustomer,
  CustomerLoaded,
  CustomerSelected,
  LoadCustomerSettings,
  SaveCustomerSettings,
  AddCustomerSettings,
  CustomerLoadError
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CompanySettings } from '../../license/models/company-settings.model';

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

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [NxModule.forRoot(), StoreModule.forRoot({}), EffectsModule.forRoot([])],
      providers: [
        CustomerEffects,
        DataPersistence,
        { provide: RestLicenseService, useValue: mockRestLicenseService },
        { provide: CompanySettingsService, useFactory: () => companySettingsServiceStub },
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

  describe('loadCustomerSettings$', () => {
    it('should return a SaveCustomerSettings action with the payload that includes CompanySettings model', () => {
      const accountId: string = 'testAccountId';
      actions$ = of(new LoadCustomerSettings(accountId));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const toReturnData: CompanySettings = <any>{};
      const serviceSpy = spyOn(companySettingsService, 'getCompanySettings').and.returnValue(of(toReturnData));

      let resultData: any = null;
      subject.loadCustomerSettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new SaveCustomerSettings(toReturnData));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.loadCustomerSettings$).toBeDefined;
      expect(subject.loadCustomerSettings$).toBeObservable;
    });

    it('should emit a CustomerLoadError when an error happens', () => {
      actions$ = hot('a', { a: new LoadCustomerSettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error happened!';
      spyOn(companySettingsService, 'getCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.loadCustomerSettings$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
    });
  });

  describe('saveCustomerSettings$', () => {
    it('should return a SaveCustomerSettings action with the setting that were added in the dabatase by the service', () => {
      const settings: CompanySettings = {
        region: 'UK',
        tenant: 'customer accountId',
        luckinsIdentifier: '123123123131111111'
      };

      actions$ = of(new AddCustomerSettings(settings));

      const companySettingsService = TestBed.get(CompanySettingsService);
      const serviceSpy = spyOn(companySettingsService, 'addCompanySettings').and.returnValue(of(settings));

      let resultData: any = null;
      subject.saveCustomerSettings$.subscribe(d => (resultData = d));

      expect(resultData).toEqual(new SaveCustomerSettings(settings));

      expect(serviceSpy).toHaveBeenCalledTimes(1);
      expect(subject.saveCustomerSettings$).toBeDefined;
      expect(subject.saveCustomerSettings$).toBeObservable;
    });

    it('should emit a CustomerLoadError when an error happens', () => {
      actions$ = hot('a', { a: new AddCustomerSettings(<any>{}) });

      const companySettingsService = TestBed.get(CompanySettingsService);
      const error = 'error!';
      spyOn(companySettingsService, 'addCompanySettings').and.returnValue(cold('#', {}, error));
      expect(subject.saveCustomerSettings$).toBeObservable(hot('a', { a: new CustomerLoadError(error) }));
    });
  });
});
