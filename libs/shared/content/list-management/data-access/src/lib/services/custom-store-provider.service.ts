import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import CustomStore from 'devextreme/data/custom_store';
import { Observable } from 'rxjs';
import { filter, first } from 'rxjs/operators';
import { ContentListGridFacade } from '../+state/content-list-grid.facade';
import { LoadQueryBuilder } from '../utils/load-query-builder';

@Injectable()
export class CustomStoreProviderService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient,
    private listItemsGridFacade: ContentListGridFacade
  ) {}

  createCustomStore(listIdResolver: () => string): CustomStore {
    const dataSource = new CustomStore({
      insert: (newItem: ResolvedListItem) => {
        this.listItemsGridFacade.itemCreated(newItem);
        const success$ = this.listItemsGridFacade.itemCreatedSuccess$.pipe(
          filter((item) => !!item),
          first()
        );
        const failure$ = this.listItemsGridFacade.itemCreatedFailure$.pipe(
          filter((failure) => failure?.item === newItem),
          first()
        );
        return this.createPromise(success$, failure$);
      },
      load: (loadOptions) => {
        // TODO: Replace with ngrx approach as per insert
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

  private createPromise<T, U>(success$: Observable<T>, failure$: Observable<U>) {
    return new Promise((resolve, reject) => {
      const successSubscription = success$.subscribe((item) => {
        resolve(item);
        successSubscription.unsubscribe();
      });
      const failureSubscription = failure$.subscribe((item) => {
        reject();
        failureSubscription.unsubscribe();
      });
    });
  }
}
