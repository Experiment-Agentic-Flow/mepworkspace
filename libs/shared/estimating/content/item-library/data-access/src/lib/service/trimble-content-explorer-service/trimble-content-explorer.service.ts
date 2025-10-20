import { HttpClient, HttpParams } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { Catalog } from '@hcworkspace/data-models/estimate-models';
import { ContentList, ContentListItemsByIdsResponse } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { map, Observable, of } from 'rxjs';
import {
  TrimbleContentListItem,
  TrimbleContentListItemCreation,
  TrimbleContentProps,
} from '../../models/trimble-content-list-item.model';

@Injectable({ providedIn: 'root' })
export class TrimbleContentExplorerService {
  private readonly trimbleLibraryCategory = 'TRIMBLE_LIBRARY';
  private readonly trimbleLibraryDescription = 'Trimble Library';

  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI,
    private httpClient: HttpClient
  ) {}

  getList(): Observable<ContentList> {
    const queryParams = new URLSearchParams();
    queryParams.append('categories', this.trimbleLibraryCategory);

    return this.httpClient
      .get<ContentList[]>(`${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`)
      .pipe(map((lists) => lists[0]));
  }

  createList(): Observable<ContentList> {
    const body = {
      categories: [this.trimbleLibraryCategory],
      description: this.trimbleLibraryDescription,
      parentId: null,
    };
    return this.httpClient.post<ContentList>(`${this.listManagementBaseURI}/contentlist/lists`, body);
  }

  updateItem(
    listId: string,
    itemId: string,
    updatedItemProps: Partial<TrimbleContentProps>,
    deletedItemProps: Partial<TrimbleContentProps>
  ): Observable<TrimbleContentListItem> {
    let body: any[] = [];
    if (updatedItemProps != null) {
      body = this.generatePatchOperations(updatedItemProps, 'replace');
    }

    if (deletedItemProps != null) {
      body = body.concat(this.generatePatchOperations(deletedItemProps, 'remove'));
    }

    return this.httpClient.patch<TrimbleContentListItem>(
      `${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`,
      body
    );
  }

  createItem(listId: string, item: TrimbleContentListItemCreation): Observable<TrimbleContentListItem> {
    const body = {
      source: Catalog.TopazComponent,
      listId,
      ...item,
    };
    return this.httpClient.post<TrimbleContentListItem>(
      `${this.listManagementBaseURI}/contentlist/lists/${listId}/items`,
      body
    );
  }

  deleteItem(listId: string, itemId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`);
  }

  private generatePatchOperations(contentProps: Partial<TrimbleContentProps>, operation: string): any[] {
    const patchOperations = [];
    const basePath = '/itemProps/';

    for (const key in contentProps) {
      if (contentProps.hasOwnProperty(key)) {
        const value = contentProps[key];
        const path = basePath + key;
        patchOperations.push({ op: operation, path, value });
      }
    }

    return patchOperations;
  }

  getExtendedData(listId: string, topazIds: string[]): Observable<TrimbleContentListItem[]> {
    if (!topazIds.length) {
      return of([]);
    }
    const params = new HttpParams().appendAll({ SourceIdentifiers: topazIds });
    return this.httpClient
      .get<ContentListItemsByIdsResponse>(
        `${this.listManagementBaseURI}/contentlist/items/${listId}/${Catalog.TopazComponent}`,
        { params }
      )
      .pipe(map((response) => response.items));
  }
}
