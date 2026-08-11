import { Injectable, Signal } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import CustomStore from 'devextreme/data/custom_store';
import { LoadOptions } from 'devextreme/data';
import { firstValueFrom, race } from 'rxjs';
import { filter, map, tap } from 'rxjs/operators';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';
import { ContextFacade } from '../+state/context/context.facade';

@Injectable()
export class CustomStoreProviderService {
  private cachedItems: ContentListItem[] = [];
  constructor(
    private listItemFacade: ContentListItemFacade,
    private contextFacade: ContextFacade
  ) {}

  createCustomStore(listId: Signal<string>): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newItem: ResolvedListItem) => {
        this.listItemFacade.itemCreated(newItem);
        const success$ = this.listItemFacade.itemCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.listItemFacade.itemCreatedFailure$.pipe(filter((failure) => failure.item === newItem));
        return firstValueFrom<any>(
          race(
            success$,
            failure$.pipe(
              map(() => {
                throw new Error('Failure');
              })
            )
          )
        );
      },
      update: (key, values: Partial<ContentListItem>) => {
        const listId = this.cachedItems.find((item) => item.id === key)?.listId;
        this.listItemFacade.itemUpdated(listId, key, values);
        const success$ = this.listItemFacade.itemUpdatedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemUpdatedFailure$.pipe(filter((itemId) => itemId === key));
        return firstValueFrom<any>(
          race(
            success$,
            failure$.pipe(
              map(() => {
                throw new Error('Failure');
              })
            )
          )
        );
      },
      load: (loadOptions: LoadOptions) => {
        if (this.contextFacade.isSanitizedContentShown()) {
          const pageSize = loadOptions.take;
          const skip = loadOptions.skip;
          const pageNumber = Math.floor(skip / pageSize) + 1;
          this.listItemFacade.loadSanitizedItems(pageNumber, pageSize);

          const success$ = this.listItemFacade.sanitizedItemsLoadedSuccess$.pipe(
            tap((result) => (this.cachedItems = result.items)),
            map((result) => ({ data: result.items, totalCount: result.totalCount }))
          );
          const failure$ = this.listItemFacade.sanitizedItemsLoadedFailure$.pipe(
            tap(() => (this.cachedItems = [])),
            map(() => ({ data: [], totalCount: 0 }))
          );
          return firstValueFrom<any>(
            race(
              success$,
              failure$.pipe(
                map(() => {
                  throw new Error('Failure');
                })
              )
            )
          );
        } else {
          const id = listId();
          this.listItemFacade.loadListItems(id);
        }

        const success$ = this.listItemFacade.itemsLoadedSuccess$.pipe(
          filter((items) => !!items),
          tap((items) => (this.cachedItems = items)),
          map((items) => ({ data: items, totalCount: items.length }))
        );
        const failure$ = this.listItemFacade.itemsLoadedFailure$.pipe(
          tap(() => (this.cachedItems = [])),
          map(() => {
            return { data: [], totalCount: 0 };
          })
        );
        return firstValueFrom<any>(
          race(
            success$,
            failure$.pipe(
              map(() => {
                throw new Error('Failure');
              })
            )
          )
        );
      },
      remove: (key) => {
        const listId = this.cachedItems.find((item) => item.id === key)?.listId;
        this.listItemFacade.itemDeleted(listId, key);
        const success$ = this.listItemFacade.itemDeletedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemDeletedFailure$.pipe(filter((itemId) => itemId === key));
        return firstValueFrom<any>(
          race(
            success$,
            failure$.pipe(
              map(() => {
                throw new Error('Failure');
              })
            )
          )
        );
      },
    });
    return dataSource;
  }
}
