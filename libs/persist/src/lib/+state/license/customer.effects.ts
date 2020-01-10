import { LogsFacade } from './../../../../../logger/src/lib/+state/logs.facade';
import {  RegionalSettingsFactory, CompanySettings, UKSettings } from './../../license/models/company-settings.model';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState } from './customer.reducer';
import { map, switchMap} from 'rxjs/operators';

import {
  LoadCustomer,
  CustomerLoaded,
  CustomerLoadError,
  CustomerActionTypes,
  CustomerSelected,
  SelectCurrentCustomer,
  CompanySettingsLoaded,
  LoadCompanySettings,
  AddCompanySettings,
  BuildRegionalSettings
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CompanySettingsService } from '../../license/services/company-settings.service';

@Injectable()
export class CustomerEffects {
  @Effect()
  loadCustomer$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCustomer, {
    run: (action: LoadCustomer, state: CustomerState) => {
      return this.restlicenseService.getCustomers().pipe(
        map(data => {
          return new CustomerLoaded(data);
        })
      );
    },

    onError: (action: LoadCustomer, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  customerSelected$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CustomerSelected),
    map((action: CustomerSelected) => action.payload),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(data => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  @Effect()
  customerClaim$ = this.actions$.pipe(
    ofType(CustomerActionTypes.SelectCurrentCustomer),
    map((action: SelectCurrentCustomer) => action.payload),
    switchMap(payload =>
      this.restlicenseService.addCustomerClaim(payload.accountId, payload.sku).pipe(
        map(data => {
          return new CustomerClaimAdded();
        })
      )
    )
  );

  @Effect()
  loadCompanySettings$ = this.dataPersistence.fetch(CustomerActionTypes.LoadCompanySettings, {
    run: (action: LoadCompanySettings, state: CustomerState) => {
      return this.companySettingsService.getCompanySettings(action.payload).pipe(
        map((settings: CompanySettings) => {
          return new CompanySettingsLoaded(settings);
        })
      );
    },
    onError: (action: LoadCompanySettings, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  saveCompanySettings$ = this.dataPersistence.fetch(CustomerActionTypes.AddCompanySettings, {
    run: (action: AddCompanySettings, state: CustomerState) => {
      return this.companySettingsService.addCompanySettings(action.payload).pipe(
        map((settings: CompanySettings) => {
          this.logsFacade.saveLog('Region ' + action.payload.region + '  was added for the current customer ' +
            action.payload.tenant);
          return new CompanySettingsLoaded(settings);
        })
      );
    },
    onError: (action: AddCompanySettings, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  buildRegionalSettings$ = this.actions$.pipe(
    ofType(CustomerActionTypes.BuildRegionalSettings),
    map((action: BuildRegionalSettings) => {  
      const regionalSettingsFactory = new RegionalSettingsFactory();
      
      let regionalSettingsObj = regionalSettingsFactory.buildSettings(action.payload.region);
      let settings = null;

      if(regionalSettingsObj instanceof UKSettings){
        settings = <UKSettings>regionalSettingsObj;
        //TODO: change this with the identifier for the current customer
        settings.luckinsIdentifier = '94940055004600E4989D000059DF01070007B70037AAD559';
      }      

      action.payload.regionSettings = settings;      
      return new AddCompanySettings(action.payload);      
    })
  );


  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService,
    private companySettingsService: CompanySettingsService,
    private logsFacade: LogsFacade
  ) {}
}
