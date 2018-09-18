import { CustomerFacade } from './customer.facade';
import { Injectable } from '@angular/core';
import { Effect, Actions } from '@ngrx/effects';
import { DataPersistence } from '@nrwl/nx';
import { RestLicenseService } from './../services/rest-license.service';
import { EntitlementState } from './entitlement.reducer';
 
import {
  LoadEntitlement,
  EntitlementLoaded,
  EntitlementLoadError,
  EntitlementActionTypes
} from './entitlement.actions';
import { map } from 'rxjs/operators';
import { Store } from '@ngrx/store';

@Injectable()
export class EntitlementEffects {
 custId: string
  @Effect()
  loadEntitlement$ = this.dataPersistence.fetch( 
    EntitlementActionTypes.LoadEntitlement,
    {
      run: (action: LoadEntitlement, state: EntitlementState) => {
        // Your custom REST 'load' logic goes here. For now just return an empty list...
  
      this.customerService.selectedCustomer$.subscribe(customer=>{
        if (customer){
          this.custId = customer.id;

          }
      });

      return this.restlicenseService.getEntitlements(this.custId).pipe(map (data => {
        //dispatch action from effect
        return new EntitlementLoaded(data);
      }));
      },

      onError: (action: LoadEntitlement, error) => {
        console.error('Error', error);
        return new EntitlementLoadError(error);
      }
    }
  );


   

  constructor(
    private actions$: Actions,
    private dataPersistence: DataPersistence<EntitlementState>,
    private restlicenseService: RestLicenseService,
    private customerService: CustomerFacade 
   
  ) {}
}
