import { Action } from '@ngrx/store';

export enum TermsOfServiceActionTypes {
  LoadTermsOfService = '[TermsOfService] Load TermsOfService',
  
  
}

export class LoadTermsOfService implements Action {
  readonly type = TermsOfServiceActionTypes.LoadTermsOfService;
}


export type TermsOfServiceActions = LoadTermsOfService;
