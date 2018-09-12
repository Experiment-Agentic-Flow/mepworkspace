import { Action } from '@ngrx/store';
import { Entity } from './entitlement.reducer';

export enum EntitlementActionTypes {
  LoadEntitlement = '[Entitlement] Load Entitlement',
  EntitlementLoaded = '[Entitlement] Entitlement Loaded',
  EntitlementLoadError = '[Entitlement] Entitlement Load Error'
}

export class LoadEntitlement implements Action {
  readonly type = EntitlementActionTypes.LoadEntitlement;
}

export class EntitlementLoadError implements Action {
  readonly type = EntitlementActionTypes.EntitlementLoadError;
  constructor(public payload: any) {}
}

export class EntitlementLoaded implements Action {
  readonly type = EntitlementActionTypes.EntitlementLoaded;
  constructor(public payload: Entity[]) {}
}

export type EntitlementAction =
  | LoadEntitlement
  | EntitlementLoaded
  | EntitlementLoadError;

export const fromEntitlementActions = {
  LoadEntitlement,
  EntitlementLoaded,
  EntitlementLoadError
};
