import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { ContentList, ListItem } from '@hcworkspace/shared/content/list-management/model';
import { ContentListManagementConfig } from '../config/content-list-management.config';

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
      `${this.listManagementConfig.listManagementURI}/contentlist/listexists?${queryParams.toString()}`
    );
  }

  addContentList(categories: string[], contentList: ContentList) {
    const body = {
      categories: categories,
      ...contentList,
    };
    return this.httpClient.post<ContentList>(`${this.listManagementConfig.listManagementURI}/contentlist`, body);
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
    return this.httpClient.delete<boolean>(`${this.listManagementConfig.listManagementURI}/contentlist/${listId}`);
  }

  moveList(listId: string, newParentId: string): Observable<boolean> {
    const body = [
      { op: 'replace', path: '/parentId', value: newParentId },
    ]

    return this.httpClient.patch<boolean>(
      `${this.listManagementConfig.listManagementURI}/contentlist/${listId}`,
      body
    );
  }

  loadItems(contentListId: string): Observable<ListItem[]> {
    return of([] as ListItem[]);
  }
}
