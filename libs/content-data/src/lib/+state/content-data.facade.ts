import { GridColumn } from './../models/grid-column.model';
import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { ContentDataPartialState } from './content-data.reducer';
import { contentDataQuery } from './content-data.selectors';
import { FittingDataFilter } from '../models/fitting-data-filter.model';
import { LoadContentData, RowItemSelected, OnAddNewBDItem } from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';

@Injectable()
export class ContentDataFacade {
  loaded$ = this.store.pipe(select(contentDataQuery.getLoaded));
  allContentData$ = this.store.pipe(select(contentDataQuery.getAllContentData));
  selectedContentData$ = this.store.pipe(select(contentDataQuery.getSelectedContentData));
  selectedContentId$ = this.store.pipe(select(contentDataQuery.getSelectedId));
  gridColumns$: Observable<GridColumn[]>;

  constructor(private store: Store<ContentDataPartialState>, private contentDataService: ContentDataService) {
    this.loadGridColumns();
  }

  loadAll(contentData: FittingDataFilter) {
    this.store.dispatch(new LoadContentData(contentData));
  }

  loadGridColumns() {
    this.gridColumns$ = this.contentDataService.getGridColumns();
  }

  selectRowItem(item: string) {
    this.store.dispatch(new RowItemSelected(item));
  }

  onAddNewBDItem(item: string) {
    this.store.dispatch(new OnAddNewBDItem(item));
  }
}
