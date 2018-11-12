import { Action } from '@ngrx/store';
import { LineItems } from './line-items.reducer';

export enum LineItemsActionTypes {
  LoadLineItems = '[LineItems] Load LineItems',
  LineItemsLoaded = '[LineItems] LineItems Loaded',
  LineItemsLoadError = '[LineItems] LineItems Load Error'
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

export type LineItemsAction =
  | LoadLineItems
  | LineItemsLoaded
  | LineItemsLoadError;

export const fromLineItemsActions = {
  LoadLineItems,
  LineItemsLoaded,
  LineItemsLoadError
};
