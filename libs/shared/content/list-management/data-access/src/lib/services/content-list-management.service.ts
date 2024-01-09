import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContentList, ContentListItem, ResolvedListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementConfig } from '../config/content-list-management.config';
import { map } from 'rxjs/operators';

@Injectable()
export class ContentListManagementService {
  constructor(
    @Inject(ContentListManagementConfig) private listManagementConfig: ContentListManagementConfig,
    private httpClient: HttpClient
  ) {}

  checkListExists(description: string, parentId: string = undefined): Observable<boolean> {
    const queryParams = new URLSearchParams();
    queryParams.append('description', description);
    if (parentId) {
      queryParams.append('parentId', parentId);
    }

    return this.httpClient.get<boolean>(
      `${this.listManagementConfig.listManagementURI}/contentlist/lists/listexists?${queryParams.toString()}`
    );
  }

  addContentList(categories: string[], contentList: ContentList) {
    const body = {
      categories: categories,
      ...contentList,
    };
    return this.httpClient.post<ContentList>(`${this.listManagementConfig.listManagementURI}/contentlist/lists`, body);
  }

  addItemToList(listId: string, item: ResolvedListItem): Observable<ContentListItem> {
    const body = {
      ...item,
    };
    return this.httpClient.post<ContentListItem>(
      `${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}/items`,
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
      `${this.listManagementConfig.listManagementURI}/contentlist/lists?${queryParams.toString()}`
    );
  }

  deleteList(listId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(`${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}`);
  }

  moveList(listId: string, newParentId: string): Observable<boolean> {
    const body = [{ op: 'replace', path: '/parentId', value: newParentId }];

    return this.httpClient.patch<boolean>(`${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}`, body);
  }

  renameList(listId: string, newDescription: string): Observable<boolean> {
    const body = [{ op: 'replace', path: '/description', value: newDescription }];

    return this.httpClient.patch<boolean>(`${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}`, body);
  }

  loadListItems(listId: string, sourceFilters: string[]): Observable<ContentListItem[]> {
    const queryParams = new URLSearchParams();

    for (const sourceFilter of sourceFilters) {
      queryParams.append('sourceFilters', sourceFilter);
    }

    return this.httpClient
      .get<{ data: ContentListItem[] }>(
        `${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}/items?${queryParams.toString()}`
      )
      .pipe(map((response) => response.data));
  }

  deleteItem(listId: string, itemId: string): Observable<boolean> {
    return this.httpClient.delete<boolean>(
      `${this.listManagementConfig.listManagementURI}/contentlist/lists/${listId}/items/${itemId}`
    );
  }
}
