import { mergeMap, tap, catchError } from 'rxjs/operators';
import { CompanySettings } from './../../license/models/company-settings.model';
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { CustomerState, Region } from './customer.reducer';
import { map, switchMap } from 'rxjs/operators';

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
  BuildCompanySettings,
  CompanySettingsLoadedSuccess
} from './customer.actions';
import { RestLicenseService } from '@hcworkspace/meplicense';
import { CustomerClaimAdded } from './license.actions';
import { CompanySettingsService } from '../../license/services/company-settings.service';
import { Router } from '@angular/router';
import { RegionalSettingsService } from '../../license/services/regional-settings.service';
import { LogsFacade } from '@hcworkspace/logger';
import { throwError, Observable } from 'rxjs';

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
          if (!settings.region) {
            settings.region = '' as Region;
          }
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
      return this.companySettingsService
        .addCompanySettings(action.payload)
        .pipe(
          mergeMap((companySettings: CompanySettings) => [
            new CompanySettingsLoaded(companySettings),
            new CompanySettingsLoadedSuccess(companySettings)
          ])
        );
    },
    onError: (action: AddCompanySettings, error) => {
      console.error('Error', error);
      return new CustomerLoadError(error);
    }
  });

  @Effect()
  buildCompanySettings$ = this.actions$.pipe(
    ofType(CustomerActionTypes.BuildCompanySettings),
    switchMap((action: BuildCompanySettings) =>
      this.regionalSettingsService.buildSettings(action.payload.region).pipe(
        map(settings => {
          action.payload.regionSettings = settings;
          return new AddCompanySettings(action.payload);
        }),
        catchError(error => this.handleError('Building the Company settings', error))
      )
    )
  );

  @Effect({ dispatch: false })
  navigateToEstimates$ = this.actions$.pipe(
    ofType(CustomerActionTypes.CompanySettingsLoadedSuccess),
    tap((action: CompanySettingsLoadedSuccess) => {
      if (action.payload.region && action.payload.region.length > 0) {
        this.logsFacade.saveLog(
          'Region ' + action.payload.region + '  was added for the current customer ' + action.payload.tenant
        );
        this.router.navigate(['estimates']);
      }
    })
  );

  private handleError(operation, error): Observable<any> {
    this.logsFacade.saveLog(`${operation} failed: ${error.message}`, 'error');
    return throwError(error);
  }

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<CustomerState>,
    private restlicenseService: RestLicenseService,
    private companySettingsService: CompanySettingsService,
    private regionalSettingsService: RegionalSettingsService,
    private logsFacade: LogsFacade,
    private router: Router
  ) {}
}
