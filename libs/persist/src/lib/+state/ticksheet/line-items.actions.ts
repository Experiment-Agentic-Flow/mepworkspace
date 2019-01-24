import { Action } from '@ngrx/store';
import { LineItems } from './line-items.reducer';

export enum LineItemsActionTypes {
  LoadLineItems = '[LineItems] Load LineItems',
  LineItemsLoaded = '[LineItems] LineItems Loaded',
  LineItemsLoadError = '[LineItems] LineItems Load Error',
  SetSelectedCustomer = '[Customer WIP] SetSelectedCustomer'
}

export class LoadLineItems implements Action {
  readonly type = LineItemsActionTypes.LoadLineItems;
}

export class LineItemsLoadError implements Action {
  readonly type = LineItemsActionTypes.LineItemsLoadError;
  constructor(public payload: any) {}
}

export class LineItemsLoaded implements Action {
  readonly type = LineItemsActionTypes.LineItemsLoaded;
  constructor(public payload: LineItems[]) {}
}

export class SetSelectedCustomer implements Action {
  readonly type = LineItemsActionTypes.SetSelectedCustomer;
  constructor(public payload: string) {}
}


export type LineItemsAction =
  | LoadLineItems
  | LineItemsLoaded
  | LineItemsLoadError
  | SetSelectedCustomer;

export const fromLineItemsActions = {
  LoadLineItems,
  LineItemsLoaded,
  LineItemsLoadError,
  SetSelectedCustomer
};
