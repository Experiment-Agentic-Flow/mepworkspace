import { Action } from '@ngrx/store';

export enum AppconfigActionTypes {
  // LoadAppconfig = '[Appconfig] Load Appconfig',
  // AppconfigLoaded = '[Appconfig] Appconfig Loaded',
  // AppconfigLoadError = '[Appconfig] Appconfig Load Error',

  SetNavMenuExpand = '[Appconfig] Set Nav menu Expand'
}

// export class LoadAppconfig implements Action {
//   readonly type = AppconfigActionTypes.LoadAppconfig;
// }

// export class AppconfigLoadError implements Action {
//   readonly type = AppconfigActionTypes.AppconfigLoadError;
//   constructor(public payload: any) { }
// }

// export class AppconfigLoaded implements Action {
//   readonly type = AppconfigActionTypes.AppconfigLoaded;
//   constructor(public payload: Entity[]) { }
// }

export class SetNavMenuExpand implements Action {
  readonly type = AppconfigActionTypes.SetNavMenuExpand;
  constructor(public isExpand: boolean) { }
}

//export type AppconfigAction = LoadAppconfig | AppconfigLoaded | AppconfigLoadError | SetNavMenuExpand;
export type AppconfigAction = SetNavMenuExpand;

export const fromAppconfigActions = {
  // LoadAppconfig,
  // AppconfigLoaded,
  // AppconfigLoadError,
  SetNavMenuExpand
};
