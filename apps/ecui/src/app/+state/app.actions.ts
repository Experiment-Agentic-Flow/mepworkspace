import { Action } from "@ngrx/store";

export enum AppActionTypes {
    Busy = '[App] Busy'
}
export class AppBusy implements Action {
    readonly type = AppActionTypes.Busy;
    constructor(readonly isBusy: boolean) {}
}

export type AppAction = AppBusy

