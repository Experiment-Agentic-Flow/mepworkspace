import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ContentDataPartialState } from './content-data.reducer';
import { contentDataQuery } from './content-data.selectors';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { LoadContentData, RowItemSelected, OnAddNewBDItem, LoadGridColumns } from './content-data.actions';

@Injectable()
export class ContentDataFacade {
  loaded$ = this.store.pipe(select(contentDataQuery.getLoaded));
  allContentData$ = this.store.pipe(select(contentDataQuery.getAllContentData));
  selectedContentData$ = this.store.pipe(select(contentDataQuery.getSelectedContentData));
  selectedContentId$ = this.store.pipe(select(contentDataQuery.getSelectedId));
  gridColumns$ = this.store.pipe(select(contentDataQuery.getGridColumns));

  constructor(private store: Store<ContentDataPartialState>) {}

  loadAll(contentData: FittingDataFilter) {
    this.store.dispatch(new LoadContentData(contentData));
  }

  loadGridColumns() {
    this.store.dispatch(new LoadGridColumns());
  }

  selectRowItem(item: string) {
    this.store.dispatch(new RowItemSelected(item));
  }

  onAddNewBDItem(item: string) {
    this.store.dispatch(new OnAddNewBDItem(item));
  }
}
