import { GridColumn } from './../models/grid-column.model';
import { Observable } from 'rxjs';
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
  LoadDataSourceItems,
  CancelLoadPaging,
  CancelLoadItemDetails,
  FetchPriceForLuckinsItems,
  UnloadPricing,
  CheckForPriceUpdates,
  CancelCheckForPriceUpdates
} from './content-data.actions';
import { ContentDataService } from '../services/content-data.service';
import { DataFilter } from '../models/data-filter.model';
import { LuckinsSearchResultsViewModel } from '../models/luckins-search-view.model';
import { LuckinsItemPriceUpdate } from '../models/luckins-item-price-update';

@Injectable()
export class ContentDataFacade {
  loaded$ = this.store.select(contentDataQuery.getLoaded);
  allContentData$ = this.store.select(contentDataQuery.getAllContentData);
  selectedContentData$ = this.store.select(contentDataQuery.getSelectedContentData);
  selectedContentId$ = this.store.select(contentDataQuery.getSelectedId);
  gridColumns$: Observable<GridColumn[]>;
  itemDetails$ = this.store.select(contentDataQuery.getItemDetails);
  takeOffItemPrice$ = this.store.select(contentDataQuery.getLuckinsItemPrice);
  isPriceUpdatesAvailable$ = this.store.select(contentDataQuery.getLuckinsPriceUpdatesAvailable);
  priceUpdatesResults$ = this.store.select(contentDataQuery.getLuckinsPriceUpdates);
  datePriceUpdateAvailable$ = this.store.select(contentDataQuery.getDatePriceUpdateAvailable);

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

  loadDataSourceItems(contentData: LuckinsSearchResultsViewModel[]) {
    this.store.dispatch(new LoadDataSourceItems(contentData));
  }

  cancelLoadPaging() {
    this.store.dispatch(new CancelLoadPaging());
  }

  cancelLoadItemDetails() {
    this.store.dispatch(new CancelLoadItemDetails());
  }

  fetchPriceForLuckinsItems(tsiItemCode: string) {
    this.store.dispatch(new FetchPriceForLuckinsItems(tsiItemCode));
  }

  unloadPricing() {
    this.store.dispatch(new UnloadPricing());
  }

  checkForPriceUpdate(luckinsPriceItems: LuckinsItemPriceUpdate[]) {
    this.store.dispatch(new CheckForPriceUpdates(luckinsPriceItems));
  }

  cancelCheckForPriceUpdate() {
    this.store.dispatch(new CancelCheckForPriceUpdates());
  }
}
