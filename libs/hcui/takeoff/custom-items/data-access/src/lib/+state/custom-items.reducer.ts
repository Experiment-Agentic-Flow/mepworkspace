import * as TakeoffCustomItemsActions from './custom-items.actions';
import DataSource from 'devextreme/data/data_source';

export const TAKEOFFCUSTOMITEMS_FEATURE_KEY = 'takeoffCustomItems';

export interface TakeoffCustomItemsState {
  dataSourceConfiguration: DataSource | undefined;
  
}
export interface TakeoffCustomItemsPartialState {
  readonly [TAKEOFFCUSTOMITEMS_FEATURE_KEY]: TakeoffCustomItemsState;
}

export const initialState: TakeoffCustomItemsState = {
  dataSourceConfiguration: undefined
};

export function takeoffCustomItemsReducer(
  state: TakeoffCustomItemsState = initialState,
  action: TakeoffCustomItemsActions.TakeoffCustomItemsActionsUnion
): TakeoffCustomItemsState {
  switch (action.type) {
    case TakeoffCustomItemsActions.getDataSourceConfigurationSuccess.type: {
      state = {
        ...state,
        dataSourceConfiguration: action.dataSource
      };
      break;
    }
  }

  return state;
}
