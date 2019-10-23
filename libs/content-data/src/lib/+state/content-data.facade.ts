import { catchError, take } from 'rxjs/operators';
import { GridColumn } from './../models/grid-column.model';
import { Observable, BehaviorSubject, of, EMPTY } from 'rxjs';
import { Injectable } from '@angular/core';
import { Store } from '@ngrx/store';
import { ContentDataPartialState } from './content-data.reducer';
import { contentDataQuery } from './content-data.selectors';
import {
  LoadContentData,
  RowItemSelected,
  ClearContentData,
  ClearSelectedId,
  LoadItemDetails,
  ContentDataLoadError
} from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';
import { DataFilter } from '../models/data-filter.model';

@Injectable()
export class ContentDataFacade {
  loaded$ = this.store.select(contentDataQuery.getLoaded);
  allContentData$ = this.store.select(contentDataQuery.getAllContentData);
  selectedContentData$ = this.store.select(contentDataQuery.getSelectedContentData);
  selectedContentId$ = this.store.select(contentDataQuery.getSelectedId);
  gridColumns$: Observable<GridColumn[]>;
  itemDetails$ = this.store.select(contentDataQuery.getItemDetails);

  private IsSearching: BehaviorSubject<boolean> = new BehaviorSubject(false);
  isSearchingStatus$ = this.IsSearching.asObservable();

  setIsSearchingStatus(status: boolean) {
    this.IsSearching.next(status);
  }

  constructor(private store: Store<ContentDataPartialState>, private contentDataService: ContentDataService) {
    this.loadGridColumns();
  }

  loadAll(contentData: DataFilter) {
    this.store.dispatch(new LoadContentData(contentData));
  }

  loadGridColumns() {
    this.gridColumns$ = this.contentDataService.getGridColumns();
  }

  selectRowItem(itemId: string) {
    this.store.dispatch(new RowItemSelected(itemId));

    this.loadItemDetails(itemId);
    this.itemDetails$.pipe(
      take(1),
      catchError(error => {
        of(this.store.dispatch(new ContentDataLoadError(error)));
        return EMPTY;
      })
    );
  }

  clearContentData() {
    this.store.dispatch(new ClearContentData());
  }

  clearSelectedId() {
    this.store.dispatch(new ClearSelectedId());
  }

  loadItemDetails(itemId: string) {
    this.store.dispatch(new LoadItemDetails(itemId));
  }
}
