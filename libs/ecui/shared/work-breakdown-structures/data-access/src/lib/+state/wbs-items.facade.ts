import { Injectable } from '@angular/core';

import { select, Store } from '@ngrx/store';

import { WbsItemsPartialState } from './wbs-items-state.interface';
import { wbsItemsQuery } from './wbs-items.selectors';
import {
  LoadWbsItems,
  CreateWbsItem,
  WbsItemDelete,
  WbsItemEdit,
  ClearUpdatedWbsItem,
  ClearCreatedWbsItem,
  ClearWbsItemsState,
} from './wbs-items.actions';
import { WbsItemDto } from '../models/dto/wbsitem';
import { JsonPatch } from '@hcworkspace/ecui/utils-common';

@Injectable()
export class WbsItemsFacade {
  loaded$ = this.store.pipe(select(wbsItemsQuery.getLoaded));
  allWbsItems$ = this.store.pipe(select(wbsItemsQuery.getAllWbsItems));
  getCreated$ = this.store.pipe(select(wbsItemsQuery.getCreated));
  createdId$ = this.store.pipe(select(wbsItemsQuery.getCreatedId));
  getUpdated$ = this.store.pipe(select(wbsItemsQuery.getUpdated));
  deletedWbsItem$ = this.store.pipe(select(wbsItemsQuery.getDeletedWbsItemId));

  constructor(private store: Store<WbsItemsPartialState>) {}

  loadAll() {
    this.store.dispatch(new LoadWbsItems());
  }

  createWbsItem(wbsItem: WbsItemDto) {
    this.store.dispatch(new CreateWbsItem(wbsItem));
  }

  // Reducer needs dto to merge updated w/ existing ones
  editWbsItem(wbsItemDto: WbsItemDto, patch: JsonPatch) {
    this.store.dispatch(new WbsItemEdit(wbsItemDto, patch));
  }

  deleteWbsItem(id: string) {
    this.store.dispatch(new WbsItemDelete(id));
  }

  clearCreatedWbsItem() {
    this.store.dispatch(new ClearCreatedWbsItem());
  }

  clearUpdatedWbsItem() {
    this.store.dispatch(new ClearUpdatedWbsItem());
  }

  clearWbsItemsState() {
    this.store.dispatch(new ClearWbsItemsState());
  }
}
