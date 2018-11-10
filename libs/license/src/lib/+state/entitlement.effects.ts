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

@Injectable()
export class EntitlementEffects {
 custId: string
  @Effect()
  loadEntitlement$ = this.dataPersistence.fetch( 
    EntitlementActionTypes.LoadEntitlement,
    {
      run: (action: LoadEntitlement, state: EntitlementState) => {
      return this.restlicenseService.getEntitlements(action.selectedCustomerId).pipe(map (data => {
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
