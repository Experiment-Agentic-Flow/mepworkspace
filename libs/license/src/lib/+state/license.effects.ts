import { EntitlementFacade } from './entitlement.facade';
import { Customer } from './customer.reducer';
 
import { CustomerFacade } from './customer.facade';
 
import { Injectable } from '@angular/core';
import { Effect, Actions, ofType } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { RestLicenseService } from './../services/rest-license.service';
import { LicenseState } from './license.reducer';
 
import {
  LoadLicense,
  LicenseLoaded,
  LicenseLoadError,
  LicenseActionTypes,
  LicenseSingleLoaded
} from './license.actions';
import { map, withLatestFrom, switchMap } from 'rxjs/operators';
import { of } from 'rxjs';

@Injectable()
export class LicenseEffects {
  //selectedCustomer$ = this.customerService.selectedCustomer$;
 // selectedEntitlement$ = this.
 custId: string;
 sku: string;
   @Effect()
  loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadSingleLicense, {
    run: (action: LoadLicense, state: LicenseState) => {


      this.customerService.selectedCustomer$.subscribe(customer=>{
        if (customer){
          //this.custId = customer.Id;
          const custKey = Object.keys(customer)[0];
          this.custId = customer[custKey]; 
          }
      });

      this.entitlementService.selectedEntitlement$.subscribe(skuRec=>{
        if (skuRec){
          this.sku = skuRec.sku;
          }
      });
      // Your custom REST 'load' logic goes here. For now just return an empty list...
      return this.restlicenseService.getLicense(this.custId, this.sku).pipe(map (data => {

        return new LicenseSingleLoaded(data)
      }));
  
    },

    onError: (action: LoadLicense, error) => {
      console.error('Error', error);
      return new LicenseLoadError(error);
    }
  }); 

  // @Effect()
  // loadLicense$ = this.dataPersistence.fetch(LicenseActionTypes.LoadLicense, {
  //   run: (action: LoadLicense, state: LicenseState) => {
  //   this.actions$.pipe(
  //       ofType(LicenseActionTypes.LoadLicense),
  //       withLatestFrom(this.selectedCustomer$, this.selectedEntitlement$).map((data) => { console.log(data) }).
  //      switchMap(([action, data1, data2, data3, data4]: [LicenseActionTypes, Customer, Data2[], Data3[], Data4[]]) => {
  //          // here is some operations with these data
  //          return this.apiService.saveData({data1, data2, data3, data4})
  //       })
  //   },

  //   onError: (action: LoadLicense, error) => {
  //     console.error('Error', error);
  //     return new LicenseLoadError(error);
  //   }
  // });

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<LicenseState>, 
    private restlicenseService: RestLicenseService, 
    private customerService: CustomerFacade,
    private entitlementService: EntitlementFacade
  ) {}
}
