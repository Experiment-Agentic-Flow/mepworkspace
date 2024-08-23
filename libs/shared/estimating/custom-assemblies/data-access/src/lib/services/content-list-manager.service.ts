import { Inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ContentList, ContentListItemsByIdsResponse } from '@hcworkspace/shared/estimating/custom-assemblies/model';
import { LIST_MANAGER_BASE_URI } from '@hcworkspace/shared/estimating/custom-assemblies/tokens';
import { ContentListItem } from 'libs/shared/content/list-management/model/src/lib/content-list-item.model';

@Injectable()
export class ContentListManagerService {
  constructor(@Inject(LIST_MANAGER_BASE_URI) private listManagementBaseURI, private httpClient: HttpClient) { }

  // checkListExists(description: string, categories: string[], parentId: string = undefined): Observable<boolean> {
  //   let queryParams = new HttpParams().set('description', description);
  //   categories.forEach((category) => (queryParams = queryParams.append('categories', category)));

  //   if (parentId) {
  //     queryParams = queryParams.append('parentId', parentId);
  //   }

  //   return this.httpClient.get<boolean>(`${this.listManagementBaseURI}/contentlist/lists/listexists`, {
  //     params: queryParams,
  //   });
  // }

  // addContentList(categories: string[], contentList: ContentList) {
  //   const body = {
  //     categories: categories,
  //     ...contentList,
  //   };
  //   return this.httpClient.post<ContentList>(`${this.listManagementBaseURI}/contentlist/lists`, body);
  // }

  // getItem(itemId: string): Observable<ContentListItem> {
  //   return this.httpClient.get<ContentListItem>(`${this.listManagementBaseURI}/contentlist/items/${itemId}`);
  // }

  getItemsByIds(itemIds: string[]): Observable<ContentListItemsByIdsResponse> {
    return this.httpClient.post<ContentListItemsByIdsResponse>(`${this.listManagementBaseURI}/contentlist/items`, itemIds);
  }

  // loadLists(categories: string[], parentId: string = undefined): Observable<ContentList[]> {
  //   const queryParams = new URLSearchParams();
  //   categories.forEach((category) => queryParams.append('categories', category));
  //   if (parentId) {
  //     queryParams.append('parentId', parentId);
  //   }

  //   return this.httpClient.get<ContentList[]>(
  //     `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
  //   );
  // }

  // deleteList(listId: string): Observable<boolean> {
  //   return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`);
  // }

  // moveList(listId: string, newParentId: string): Observable<void> {
  //   const body = [{ op: 'replace', path: '/parentId', value: newParentId }];

  //   return this.httpClient.patch<void>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`, body);
  // }

  // renameList(listId: string, newDescription: string): Observable<boolean> {
  //   const body = [{ op: 'replace', path: '/description', value: newDescription }];

  //   return this.httpClient.patch<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}`, body);
  // }

  // deleteItem(listId: string, itemId: string): Observable<boolean> {
  //   return this.httpClient.delete<boolean>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items/${itemId}`);
  // }
}
