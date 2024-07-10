import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ContentList, ContentListItem, ContentListItemsByIdsResponse, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ContentListManagementService {
  constructor(@Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI, private httpClient: HttpClient) { }

  checkListExists(description: string, categories: string[], parentId: string = undefined): Observable<boolean> {
    let queryParams = new HttpParams().set('description', description);
    categories.forEach((category) => (queryParams = queryParams.append('categories', category)));

    if (parentId) {
      queryParams = queryParams.append('parentId', parentId);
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

  loadLists(categories: string[], parentId: string = undefined): Observable<ContentList[]> {
    const queryParams = new URLSearchParams();
    categories.forEach((category) => queryParams.append('categories', category));
    if (parentId) {
      queryParams.append('parentId', parentId);
    }

    return this.httpClient.get<ContentList[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    );
  }

  deleteList(listId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`);
  }

  moveList(listId: string, newParentId: string): Observable<void> {
    const body = [{ op: 'replace', path: '/parentId', value: newParentId }];

    return this.httpClient.patch<void>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`, body);
  }

  renameList(listId: string, newDescription: string): Observable<boolean> {
    const body = [{ op: 'replace', path: '/description', value: newDescription }];

    return this.httpClient.patch<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`, body);
  }

  loadListItems(listId: string, sourceFilters: string[] = []): Observable<ContentListItem[]> {
    let queryParams = '';

    if (sourceFilters.length > 0) {
      queryParams = '?' + sourceFilters.map((filter) => `sourceFilters=${encodeURIComponent(filter)}`).join('&');
    }

    return this.httpClient
      .get<{ data: ContentListItem[] }>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items${queryParams}`)
      .pipe(map((response) => response.data));
  }

  deleteItem(listId: string, itemId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`);
  }

  getItem(itemId: string): Observable<ContentListItem> {
    return this.httpClient.get<ContentListItem>(`${this.listManagementBaseURI}/contentlist/items/${itemId}`);
  }

  getItemsByIds(itemIds: string[]): Observable<ContentListItemsByIdsResponse> {
    return this.httpClient.post<ContentListItemsByIdsResponse>(`${this.listManagementBaseURI}/contentlist/items`, itemIds);
  }

  searchListItems(searchTerm: string, listCategories: string[], searchFields: string[]): Observable<ContentListItem[]> {
    const queryParams = new URLSearchParams();
    listCategories.forEach((category) => queryParams.append('listCategories', category));
    searchFields.forEach((field) => queryParams.append('searchFields', field));

    return this.httpClient
      .get<{ data: ContentListItem[] }>(
        `${this.listManagementBaseURI}/contentlist/items/search/${encodeURIComponent(
          searchTerm
        )}?${queryParams.toString()}`
      )
      .pipe(map((response) => response.data));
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

  //TODO: Mocked data used to test the merge functionality will be removed as part of HON-26924
  loadCustomData(topazIds: string[]): Observable<any[]> {
    //TODO: 'any' will be replaced with the ContentListItem model as part of HON-26924
    const mockData: any[] = [
      {
        id: '1847526',
        topazId: '02df984d-8682-49b8-9843-39a74e42ece9',//cable 1
        discountMultiplier: 15,
        netPrice: 20,
        customLabor: 7
      },
      {
        id: '85182',
        topazId: '3a3b872c-5035-492e-904d-36ea83d305b3', //cable 3
        discountMultiplier: 7,
        netPrice: 13,
        customLabor: 5
      },
      {
        id: '82157523',
        topazId: '2f301701-4958-4fc8-b5b8-573673292218', //cable 6
        discountMultiplier: 90,
        netPrice: 354,
        customLabor: 19
      },
      {
        id: '4715285',
        topazId: '1c1f837e-2d1e-474e-857e-6ca3887f34a7', //cable 10
        discountMultiplier: 30,
        netPrice: 90,
        customLabor: 80
      },
      {
        id: '27410658',
        topazId: '38c488fa-bd0f-456a-a407-a674e3d7ca1d', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 1
        discountMultiplier: 6,
        netPrice: 80,
        customLabor: 35
      },
      {
        id: '841185217',
        topazId: '17cc458c-5b61-46dd-bcea-c0eeb01f9c90', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 4
        discountMultiplier: 92,
        netPrice: 13,
        customLabor: 60
      },
      {
        id: '1847526',
        topazId: '2adc6e9e-d5cf-4f99-9422-c5a3ecc1d1ae', //Manufacturer -> ABB -> Consumables 1
        discountMultiplier: 25,
        netPrice: 75,
        customLabor: 348
      },
      {
        id: '1574368',
        topazId: '2d287a33-997b-450b-b255-f24c7d4550e2', //Manufacturer -> ABB -> Consumables 2
        discountMultiplier: 36,
        netPrice: 72,
        customLabor: 50
      },
    ]
    return of(mockData);
  }
}
