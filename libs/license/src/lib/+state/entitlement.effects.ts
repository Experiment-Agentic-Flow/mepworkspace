// import { Injectable } from '@angular/core';
// import { Effect, Actions } from '@ngrx/effects';
// import { DataPersistence } from '@nrwl/nx';
// import { EntitlementState } from './entitlement.reducer';

// import {
//   LoadEntitlement,
//   EntitlementLoaded,
//   EntitlementLoadError,
//   EntitlementActionTypes
// } from './entitlement.actions';
// import { map } from 'rxjs/operators';
// import { RestLicenseService } from '@hcworkspace/persist';

// @Injectable()
// export class EntitlementEffects {
//   custId: string
//   @Effect()
//   loadEntitlement$ = this.dataPersistence.fetch(
//     EntitlementActionTypes.LoadEntitlement,
//     {
//       run: (action: LoadEntitlement, state: EntitlementState) => {
//         return this.restlicenseService.getEntitlements(action.selectedCustomerId).pipe(map(data => {
//           if (data) {
//             return new EntitlementLoaded(data);
//           }
//           else {
//             return new EntitlementLoadError('no entitlements found for customer ' + action.selectedCustomerId);
//           }
//         }));
//       },

//       onError: (action: LoadEntitlement, error) => {
//         console.error('Error', error);
//         return new EntitlementLoadError(error);
//       }
//     }
//   );




//   constructor(
//     private actions$: Actions,
//     private dataPersistence: DataPersistence<EntitlementState>,
//     private restlicenseService: RestLicenseService

//   ) { }
// }
