import { createAction, props, union } from '@ngrx/store';
import { RequestOptions } from '../models/request-options';
import DataSource from 'devextreme/data/data_source';

export const getDataSourceConfiguration = createAction(
  '[TakeoffCustomItems] Get DataSource Configuration',
  props<{ dataSource: DataSource; requestOptions: RequestOptions }>()
);

export const getDataSourceConfigurationSuccess = createAction(
  '[TakeoffCustomItems] Get DataSource Configuration Success',
  props<{ dataSource: DataSource }>()
);

const takeoffCustomItemsActions = union({
  getDataSourceConfiguration,
  getDataSourceConfigurationSuccess,
});

export type TakeoffCustomItemsActionsUnion = typeof takeoffCustomItemsActions;
