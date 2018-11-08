import {Action} from '@ngrx/store';
import {Entity} from './takeoff.reducer';

export enum TakeoffActionTypes {
 LoadTakeoff = "[Takeoff] Load Takeoff",
 TakeoffLoaded = "[Takeoff] Takeoff Loaded",
 TakeoffLoadError = "[Takeoff] Takeoff Load Error"
}

export class LoadTakeoff implements Action {
 readonly type = TakeoffActionTypes.LoadTakeoff;
}

export class TakeoffLoadError implements Action {
 readonly type = TakeoffActionTypes.TakeoffLoadError;
 constructor(public payload: any) { }
}

export class TakeoffLoaded implements Action {
 readonly type = TakeoffActionTypes.TakeoffLoaded;
 constructor(public payload: Entity[]) { }
}

export type TakeoffAction = LoadTakeoff | TakeoffLoaded | TakeoffLoadError;

export const fromTakeoffActions = {
  LoadTakeoff,
  TakeoffLoaded,
  TakeoffLoadError
};
