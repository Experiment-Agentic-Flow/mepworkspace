// import { Injectable } from '@angular/core';

// import { select, Store } from '@ngrx/store';

// import { EntitlementState } from './entitlement.reducer';
// import { entitlementQuery } from './entitlement.selectors';
// import { LoadEntitlement, EntitlementSelected, EntitlementLoadError } from './entitlement.actions';

// @Injectable({
//   providedIn: 'root'
// })
// export class EntitlementFacade {

//   loaded$ = this.store.pipe(select(entitlementQuery.getLoaded));
//   allEntitlement$ = this.store.pipe(select(entitlementQuery.getAllEntitlement));
//   selectedEntitlement$ = this.store.pipe(select(entitlementQuery.getSelectedEntitlement));
//   error$ = this.store.pipe(select(entitlementQuery.getError));

//   constructor(private store: Store<{ entitlement: EntitlementState }>) { }

//   loadAll(selectedCustomerId: string) {
//     this.store.dispatch(new LoadEntitlement(selectedCustomerId));
//   }

//   selectEntitlement(entitlement: string) {
//     this.store.dispatch(new EntitlementSelected(entitlement));
//   }

// }
