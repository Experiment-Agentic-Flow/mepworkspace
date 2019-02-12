import { Action } from '@ngrx/store';
import { Entity } from './summary.reducer';

export enum SummaryActionTypes {
  LoadSummary = '[Summary] Load Summary',
  SummaryLoaded = '[Summary] Summary Loaded',
  SummaryLoadError = '[Summary] Summary Load Error'
}

export class LoadSummary implements Action {
  readonly type = SummaryActionTypes.LoadSummary;
}

export class SummaryLoadError implements Action {
  readonly type = SummaryActionTypes.SummaryLoadError;
  constructor(public payload: any) {}
}

export class SummaryLoaded implements Action {
  readonly type = SummaryActionTypes.SummaryLoaded;
  constructor(public payload: Entity[]) {}
}

export type SummaryAction = LoadSummary | SummaryLoaded | SummaryLoadError;

export const fromSummaryActions = {
  LoadSummary,
  SummaryLoaded,
  SummaryLoadError
};
