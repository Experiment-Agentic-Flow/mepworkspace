// import { createFeatureSelector, createSelector } from '@ngrx/store';
// import { EntitlementState } from './entitlement.reducer';

// // Lookup the 'Entitlement' feature state managed by NgRx
// const getEntitlementState = createFeatureSelector<EntitlementState>(
//   'entitlement'
// );

// const getLoaded = createSelector(
//   getEntitlementState,
//   (state: EntitlementState) => state.loaded
// );
// const getError = createSelector(
//   getEntitlementState,
//   (state: EntitlementState) => state.error
// );

// const getAllEntitlement = createSelector(
//   getEntitlementState,
//   getLoaded,
//   (state: EntitlementState, isLoaded) => {
//     return isLoaded ? state.list : [];
//   }
// );
// const getSelectedId = createSelector(
//   getEntitlementState,
//   (state: EntitlementState) => state.selectedId
// );
// const getSelectedEntitlement = createSelector(
//   getAllEntitlement,
//   getSelectedId,
//   (entitlement, id) => {
//     const result = entitlement.find(it => it['id'] === id);
//     return result;
//     // return result ? Object.assign({}, result) : undefined;
//   }
// );

// export const entitlementQuery = {
//   getLoaded,
//   getError,
//   getAllEntitlement,
//   getSelectedEntitlement
// };
