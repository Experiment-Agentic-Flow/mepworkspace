import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import {
  ContentList,
  ContentListItem,
  ContentListItemsByIdsResponse,
  ResolvedListItem,
} from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { Observable, of } from 'rxjs';
import { delay, map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentListManagementService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient
  ) {}

  checkListExists(description: string, categories: string[], parentId?: string, entityId?: string): Observable<boolean> {
    let queryParams = new HttpParams().set('description', description);
    categories.forEach((category) => (queryParams = queryParams.append('categories', category)));

    if (parentId) {
      queryParams = queryParams.append('parentId', parentId);
    }

    if (entityId) {
      queryParams = queryParams.append('entityId', entityId);
    }

    return this.httpClient.get<boolean>(`${this.listManagementBaseURI}/contentlist/lists/listexists`, {
      params: queryParams,
    });
  }

  addContentList(categories: string[], contentList: ContentList) {
    const body = {
      categories: categories,
      ...contentList,
    };
    return this.httpClient.post<ContentList>(`${this.listManagementBaseURI}/contentlist/lists`, body);
  }

  addItemToList(listId: string, item: ResolvedListItem): Observable<ContentListItem> {
    const body = {
      ...item,
    };
    return this.httpClient.post<ContentListItem>(
      `${this.listManagementBaseURI}/contentlist/lists/${listId}/items`,
      body
    );
  }

  updateItem(listId: string, itemId: string, itemWithUpdates: Partial<ContentListItem>): Observable<void> {
    const body = this.generatePatchOperationsFromPartial(itemWithUpdates);
    return this.httpClient.patch<void>(
      `${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`,
      body
    );
  }

  loadLists(
    categories: string[],
    entityId: string = undefined,
    parentId: string = undefined,
    orderBy: string = undefined
  ): Observable<ContentList[]> {
    const queryParams = new URLSearchParams();
    categories.forEach((category) => queryParams.append('categories', category));
    if (parentId) {
      queryParams.append('parentId', parentId);
    }

    if (orderBy) {
      queryParams.append('orderBy', orderBy);
    }

    if (entityId) {
      queryParams.append('entityId', entityId);
    }

    return this.httpClient.get<ContentList[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    );
  }

  deleteList(listId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`);
  }

  moveList(
    listId: string,
    lowerBoundId?: string,
    upperBoundId?: string,
    destinationListId?: string
  ): Observable<void> {
    const body = {
      lowerBoundId,
      upperBoundId,
      destinationListId,
    };

    return this.httpClient.post<void>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/move`, body);
  }

  renameList(listId: string, newDescription: string): Observable<boolean> {
    const body = [{ op: 'replace', path: '/description', value: newDescription }];

    return this.httpClient.patch<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`, body);
  }

  loadListItems(listId: string, sourceFilters: string[] = [], orderBy?: string): Observable<ContentListItem[]> {
    const queryParams = new URLSearchParams();
    sourceFilters.forEach((filter) => queryParams.append('sourceFilters', `${encodeURIComponent(filter)}`));

    if (!!orderBy) {
      queryParams.append('orderBy', orderBy);
    }

    return this.httpClient
      .get<{
        data: ContentListItem[];
      }>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items?${queryParams.toString()}`)
      .pipe(map((response) => response.data));
  }

  loadSanitizedListItems(): Observable<ContentListItem[]> {
    return this.httpClient
      .get<{ data: ContentListItem[] }>(`${this.listManagementBaseURI}/contentlist/items/sanitized`)
      .pipe(map((response) => response.data));
      
    const items: ContentListItem[] = Array.from({ length: 400 }, (_, i) => ({
      id: `b84d832c-f171-b286-eeba-e8ee568a9db4-${i+1}`,
      description: `No Name ${i + 1}`,
      listId: '63d1bb6d-713c-a4a0-009c-62a669264c91',
      source: '',
      sourceIdentifier: '',
      orderKey: 0,
      itemProps: {
        catalogNumber: `PS15AC1-I-${i+1}`,
        manufacturer: 'PASS & SEYMOUR',
        measureType: 'count',
        priceQuantity: 100 + i,
        laborQuantity: 100 + i,
        laborHours: 0 + i * 0.1,
        labor2Hours: 17.5 + i * 0.1,
        labor3Hours: 21 + i * 0.1,
        necaNormal: 20 + i,
        necaDifficult: 25 + i,
        necaVeryDifficult: 30 + i,
        unitPrice: 1659 + i,
        discountMultiplier: 0.85,
        size: '',
        upc: `78500719652${i+1}`,
        netPrice: 1410.15 + i * 1.1,
      },
      sanitizedProps: {
        discountMultiplier: -1,
        laborHours: "NULL"
      },
    }));
    return of(items).pipe(delay(10));
  }

  deleteItem(listId: string, itemId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`);
  }

  getItem(itemId: string): Observable<ContentListItem> {
    return this.httpClient.get<ContentListItem>(`${this.listManagementBaseURI}/contentlist/items/${itemId}`);
  }

  getItemsByIds(itemIds: string[]): Observable<ContentListItemsByIdsResponse> {
    return this.httpClient.post<ContentListItemsByIdsResponse>(
      `${this.listManagementBaseURI}/contentlist/items`,
      itemIds
    );
  }

  searchListItems(searchTerm: string, listCategories: string[], searchFields: string[]): Observable<ContentListItem[]> {
    const queryParams = new URLSearchParams();
    listCategories.forEach((category) => queryParams.append('listCategories', category));
    searchFields.forEach((field) => queryParams.append('searchFields', field));

    return this.httpClient
      .get<{
        data: ContentListItem[];
      }>(
        `${this.listManagementBaseURI}/contentlist/items/search/${encodeURIComponent(searchTerm)}?${queryParams.toString()}`
      )
      .pipe(map((response) => response.data));
  }

  sanitizedItemsCount() {
    return this.httpClient.get<number>(`${this.listManagementBaseURI}/contentlist/items/sanitizedcount`);
  }

  acceptAllSanitizedItems(categories: string[]): Observable<boolean> {
    const body = { categories };

    return this.httpClient.post<boolean>(
      `${this.listManagementBaseURI}/contentlist/items/unsetSanitizedProperties`,
      body
    );
  }

  moveListItem(itemId: string, lowerBoundId?: string, upperBoundId?: string): Observable<void> {
    const body = {
      lowerBoundId,
      upperBoundId,
    };

    return this.httpClient.post<void>(`${this.listManagementBaseURI}/contentlist/items/${itemId}/move`, body);
  }

  getDescendantsListIds(listId: string): Observable<string[]> {
    return this.httpClient.get<string[]>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/descendant-ids`);
  }

  private generatePatchOperationsFromPartial(partial: any, basePath: string = ''): any[] {
    const patchOperations = [];

    for (const key in partial) {
      if (partial.hasOwnProperty(key)) {
        const value = partial[key];
        const path = basePath ? `${basePath}/${key}` : `/${key}`;

        if (typeof value === 'object' && value !== null) {
          patchOperations.push(...this.generatePatchOperationsFromPartial(value, path));
        } else {
          patchOperations.push({ op: 'replace', path: path, value: value });
        }
      }
    }
    return patchOperations;
  }
}
