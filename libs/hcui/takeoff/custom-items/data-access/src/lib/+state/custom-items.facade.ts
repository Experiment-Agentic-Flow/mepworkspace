import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import * as fromTakeoffCustomItems from './custom-items.reducer';
import * as takeoffCustomItemsActions from './custom-items.actions';
import { RequestOptions } from '../models/request-options';
import DataSource from 'devextreme/data/data_source';
import { takeoffCustomItemsQuery } from './custom-items.selectors';

@Injectable({
  providedIn: 'root',
})
export class TakeoffCustomItemsFacade {
  constructor(private store: Store<fromTakeoffCustomItems.TakeoffCustomItemsPartialState>) {}

  dataSourceConfiguration$ = this.store.select(takeoffCustomItemsQuery.getDataSourceConfiguration);

  getDataSourceConfiguration(dataSource: DataSource, requestOptions: RequestOptions) {
    this.store.dispatch(takeoffCustomItemsActions.getDataSourceConfiguration({ dataSource, requestOptions }));
  }
}
