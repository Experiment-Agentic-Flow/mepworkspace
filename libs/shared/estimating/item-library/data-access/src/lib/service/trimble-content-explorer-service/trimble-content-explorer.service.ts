import { HttpClient } from "@angular/common/http";
import { Inject, Injectable } from "@angular/core";
import { ContentList, ContentListItemsByIdsResponse } from "@hcworkspace/shared/content/list-management/model";
import { LIST_MANAGEMENT_BASE_URI } from "@hcworkspace/shared/content/list-management/tokens";
import { map, Observable, of } from "rxjs";
import { TrimbleContentListItem, TrimbleContentListItemCreation, TrimbleContentProps } from "../../models/trimble-content-list-item.model";
import { Catalog } from '@hcworkspace/data-models/estimate-models';

@Injectable({ providedIn: 'root' })
export class TrimbleContentExplorerService {
  private readonly TRIMBLE_LIBRARY_CATEGORY = 'TRIMBLE_LIBRARY';
  private readonly trimbleLibraryDescription = 'Trimble Library';

  constructor(@Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI, private httpClient: HttpClient) { }

  getList(): Observable<ContentList> {
    const queryParams = new URLSearchParams();
   queryParams.append('categories', this.TRIMBLE_LIBRARY_CATEGORY);

    return this.httpClient.get<ContentList[]>(
      `https://localhost:57296/contentlist/lists?${queryParams.toString()}`
    ).pipe(map(lists => lists[0]));
  }

  createList(): Observable<ContentList> {
    const body = {
      categories: [this.TRIMBLE_LIBRARY_CATEGORY],
      description: this.trimbleLibraryDescription,
      parentId: null,
    };
    return this.httpClient.post<ContentList>(`https://localhost:57296/contentlist/lists`, body);
  }

  updateItem(listId: string, itemId: string, updates: Partial<TrimbleContentProps>): Observable<void> {
    const body = this.generatePatchOperations(updates);
    return this.httpClient.patch<void>(
      `https://localhost:57296/contentlist/lists/${listId}/items/${itemId}`,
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
      `https://localhost:57296/contentlist/lists/${listId}/items`,
      body
    );
  }
  
  getItemsBySourceIds(listId: string, itemIds: string[]): Observable<TrimbleContentListItem[]> {
    return this.httpClient.post<ContentListItemsByIdsResponse>(`https://localhost:57296/contentlist/lists/${listId}/items/${Catalog.TopazComponent}`, itemIds).pipe(map((response) => response?.items ?? []));
  }

  private generatePatchOperations(contentProps: Partial<TrimbleContentProps>): any[] {
    const patchOperations = [];
    const basePath = '/itemProps/';

    for (const key in contentProps) {
      if(contentProps.hasOwnProperty(key)) {
        const value = contentProps[key];
        const path = basePath + key;
        patchOperations.push({ op: 'replace', path: path, value: value });
      }
    }
    
    patchOperations.push({ op: 'replace', path: '/description', value: 'asd' });
    return patchOperations;
  }
}
