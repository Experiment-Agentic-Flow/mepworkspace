import { Action } from '@ngrx/store';
import { LaborTotals } from './models/laborTotals';

export enum CloseoutActionTypes {
  LoadAllLaborTotals = '[Closeout] Load All Labor Totals',
  AllLaborTotalsLoaded = '[Closeout] All Labor Totals Loaded',
  AllLaborTotalsLoadError = '[Closeout] All Labor Totals Load Error'
}

export class LoadAllLaborTotals implements Action {
  readonly type = CloseoutActionTypes.LoadAllLaborTotals;
  constructor(public payload: string) {}
}

export class AllLaborTotalsLoadError implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoadError;
  constructor(public payload: any) {}
}

export class AllLaborTotalsLoaded implements Action {
  readonly type = CloseoutActionTypes.AllLaborTotalsLoaded;
  constructor(public payload: LaborTotals) {}
}

export type CloseoutAction = LoadAllLaborTotals | AllLaborTotalsLoaded | AllLaborTotalsLoadError;

export const fromCloseoutActions = {
  LoadAllLaborTotals,
  AllLaborTotalsLoaded,
  AllLaborTotalsLoadError
};
