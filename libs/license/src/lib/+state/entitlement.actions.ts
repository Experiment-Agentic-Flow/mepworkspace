// import { Action } from '@ngrx/store';
// import { Entitlement } from '@hcworkspace/persist';

// export enum EntitlementActionTypes {
//   LoadEntitlement = '[Entitlement] Load Entitlement',
//   EntitlementLoaded = '[Entitlement] Entitlement Loaded',
//   EntitlementLoadError = '[Entitlement] Entitlement Load Error',
//   EntitlementSelected = '[Entitlement] Entitlement Selected',
//   EntitlementSelectedError = '[Entitlement] Entitlement Select Error'
// }

// export class LoadEntitlement implements Action {
//   readonly type = EntitlementActionTypes.LoadEntitlement;
//   constructor(public selectedCustomerId: string) {}
// }

// export class EntitlementLoadError implements Action {
//   readonly type = EntitlementActionTypes.EntitlementLoadError;
//   constructor(public payload: any) {}
// }

// export class EntitlementLoaded implements Action {
//   readonly type = EntitlementActionTypes.EntitlementLoaded;
//   constructor(public payload: Entitlement[]) {}
// }


// export class EntitlementSelected implements Action {
//   readonly type = EntitlementActionTypes.EntitlementSelected;
//   constructor(public entitlementId: string) {}
// }

// export class EntitlementSelectedError implements Action {
//   readonly type = EntitlementActionTypes.EntitlementSelectedError;
//   constructor(public payload: any) {}
// }

// export type EntitlementAction =
//   | LoadEntitlement
//   | EntitlementLoaded
//   | EntitlementLoadError
//   | EntitlementSelected 
//   | EntitlementSelectedError;

// export const fromEntitlementActions = {
//   LoadEntitlement,
//   EntitlementLoaded,
//   EntitlementLoadError,
//   EntitlementSelected,
//   EntitlementSelectedError
// };
