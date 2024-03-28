import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import CustomStore from 'devextreme/data/custom_store';
import { Observable, Observer } from 'rxjs';
import { filter, map, raceWith, take } from 'rxjs/operators';
import { ContentListItemFacade } from '../+state/list-item/content-list-item.facade';
import { LoadQueryBuilder } from '../utils/load-query-builder';
import { Content } from '@ngneat/transloco/lib/template-handler';

@Injectable()
export class CustomStoreProviderService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient,
    private listItemFacade: ContentListItemFacade
  ) {}

  createCustomStore(listIdResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      key: 'id',
      insert: (newItem: ResolvedListItem) => {
        this.listItemFacade.itemCreated(newItem);
        const success$ = this.listItemFacade.itemCreatedSuccess$.pipe(filter((item) => !!item));
        const failure$ = this.listItemFacade.itemCreatedFailure$.pipe(
          filter((failure) => failure.item === newItem)
        );

        return this.convertToPromise(success$, failure$);
      },
      update: (key, values: Partial<ContentListItem>) => {
        this.listItemFacade.itemUpdated(key, values);
        const success$ = this.listItemFacade.itemUpdatedSuccess$.pipe(filter((itemId) => itemId === key));
        const failure$ = this.listItemFacade.itemUpdatedFailure$.pipe(
          filter((itemId) => itemId === key)
        );
        return this.convertToPromise(success$, failure$);
      },
      load: (loadOptions) => {
        // HON-25728: Replace with use of ngrx
        const listId = listIdResolver();
        const loadQuery = new LoadQueryBuilder(
          `${this.listManagementBaseURI}/contentlist/lists`,
          'items',
          listId,
          this.httpClient
        );
        return loadQuery.execute();
      },
    });
    return dataSource;
  }

  private convertToPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const observer: Observer<any> = {
        next: (item: T) => resolve(item),
        error: (e) => reject(e),
        complete: () => {},
      };
      const failureWithError$ = failure$.pipe(
        map(() => {
          throw new Error('Failure');
        })
      );
      success$.pipe(raceWith(failureWithError$), take(1)).subscribe(observer);
    });
  }
}
