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
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    ).pipe(map(lists => lists[0]));
  }

  createList(): Observable<ContentList> {
    const body = {
      categories: [this.TRIMBLE_LIBRARY_CATEGORY],
      description: this.trimbleLibraryDescription,
      parentId: null,
    };
    return this.httpClient.post<ContentList>(`${this.listManagementBaseURI}/contentlist/lists`, body);
  }

  updateItem(listId: string, itemId: string, updates: Partial<TrimbleContentProps>): Observable<void> {
    const body = this.generatePatchOperations(updates);
    return this.httpClient.patch<void>(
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
    
    return patchOperations;
  }

  //TODO: Mocked data used to test the merge functionality will be removed as part of HON-26924
  getExtendedData(topazIds: string[]): Observable<any[]> {
    //TODO: 'any' will be replaced with the ContentListItem model as part of HON-26924
    const mockData: any[] = [
      {
        id: '1847526',
        topazId: '02df984d-8682-49b8-9843-39a74e42ece9', //cable 1
        discountMultiplier: 15,
        netPrice: 20,
        customLabor: 7,
      },
      {
        id: '85182',
        topazId: '3a3b872c-5035-492e-904d-36ea83d305b3', //cable 3
        discountMultiplier: 7,
        netPrice: 13,
        customLabor: 5,
      },
      {
        id: '82157523',
        topazId: '2f301701-4958-4fc8-b5b8-573673292218', //cable 6
        discountMultiplier: 90,
        netPrice: 354,
        customLabor: 19,
      },
      {
        id: '4715285',
        topazId: '1c1f837e-2d1e-474e-857e-6ca3887f34a7', //cable 10
        discountMultiplier: 30,
        netPrice: 90,
        customLabor: 80,
      },
      {
        id: '27410658',
        topazId: '38c488fa-bd0f-456a-a407-a674e3d7ca1d', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 1
        discountMultiplier: 6,
        netPrice: 80,
        customLabor: 35,
      },
      {
        id: '841185217',
        topazId: '17cc458c-5b61-46dd-bcea-c0eeb01f9c90', //drilldown component group-> conduit System-> Conduit -> IMC Conduit 4
        discountMultiplier: 92,
        netPrice: 13,
        customLabor: 60,
      },
      {
        id: '1847526',
        topazId: '2adc6e9e-d5cf-4f99-9422-c5a3ecc1d1ae', //Manufacturer -> ABB -> Consumables 1
        discountMultiplier: 25,
        netPrice: 75,
        customLabor: 348,
      },
      {
        id: '1574368',
        topazId: '2d287a33-997b-450b-b255-f24c7d4550e2', //Manufacturer -> ABB -> Consumables 2
        discountMultiplier: 36,
        netPrice: 72,
        customLabor: 50,
      },
    ];
    return of(mockData);
  }
}
