import { Action } from '@ngrx/store';
import { Summary } from './models/summary';


export enum SummariesActionTypes {
  LoadSummaries = '[Summaries] Load Summaries',
  SummariesLoaded = '[Summaries] Summaries Loaded',
  SummariesLoadError = '[Summaries] Summaries Load Error'
}

export class LoadSummaries implements Action {
  readonly type = SummariesActionTypes.LoadSummaries;
}

export class SummariesLoadError implements Action {
  readonly type = SummariesActionTypes.SummariesLoadError;
  constructor(public payload: any) {}
}

export class SummariesLoaded implements Action {
  readonly type = SummariesActionTypes.SummariesLoaded;
  constructor(public payload: Summary[]) {}
}

export type SummariesAction = LoadSummaries | SummariesLoaded | SummariesLoadError;

export const fromSummariesActions = {
  LoadSummaries,
  SummariesLoaded,
  SummariesLoadError
};
