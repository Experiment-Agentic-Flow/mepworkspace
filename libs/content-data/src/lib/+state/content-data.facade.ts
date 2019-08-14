import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ContentDataPartialState } from './content-data.reducer';
import { contentDataQuery } from './content-data.selectors';
import { LoadContentData } from './content-data.actions';
import { FittingDataFilter } from '../models/fitting-data-filter.model';

@Injectable()
export class ContentDataFacade {
  loaded$ = this.store.pipe(select(contentDataQuery.getLoaded));
  allContentData$ = this.store.pipe(select(contentDataQuery.getAllContentData));
  selectedContentData$ = this.store.pipe(select(contentDataQuery.getSelectedContentData));

  constructor(private store: Store<ContentDataPartialState>) {}

  loadAll(contentData: FittingDataFilter) {
    this.store.dispatch(new LoadContentData(contentData));
  }
}
