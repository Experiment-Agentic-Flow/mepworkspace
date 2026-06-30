import { HttpClient } from '@angular/common/http';
import { Inject, Injectable } from '@angular/core';
import { ContentList, ContentListItem } from '@hcworkspace/shared/content/list-management/model';
import { LIST_MANAGEMENT_BASE_URI } from '@hcworkspace/shared/content/list-management/tokens';
import { ASSEMBLY_BASE_URI } from '@hcworkspace/shared/estimating/content/assembly-library/tokens';
import { LengthCountAssemblyDetail } from '@hcworkspace/shared/content/provider/model';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { AssemblyCategory } from '@hcworkspace/data-models/estimate-models';

@Injectable({
  providedIn: 'root',
})
export class SpecializedStageService {
  constructor(
    @Inject(LIST_MANAGEMENT_BASE_URI) private listManagementBaseURI: string,
    @Inject(ASSEMBLY_BASE_URI) private assemblyBaseURI: string,
    private httpClient: HttpClient
  ) {}

  getListItems(listId: string): Observable<ContentListItem[]> {
    return this.httpClient
      .get<{ data: ContentListItem[] }>(`${this.listManagementBaseURI}/contentlist/lists/${listId}/items`)
      .pipe(map((response) => response.data));
  }

  getHotlists(parentListId?: string): Observable<ContentList[]> {
    const queryParams = new URLSearchParams();
    queryParams.append('categories', 'Estimating:Hotlists');
    if (parentListId) {
      queryParams.append('parentId', parentListId);
    }

    return this.httpClient.get<ContentList[]>(
      `${this.listManagementBaseURI}/contentlist/lists?${queryParams.toString()}`
    );
  }

  getSeededAssemblies(
    listId: string,
    pageNumber: number,
    pageSize = 100
  ): Observable<{ totalItems: number; items: LengthCountAssemblyDetail[] }> {
    const queryParams = new URLSearchParams();
    queryParams.append('ListId', listId);
    queryParams.append('PageNumber', pageNumber.toString());
    queryParams.append('PageSize', pageSize.toString());

    return this.httpClient.get<any>(`${this.assemblyBaseURI}/seededassemblies?${queryParams.toString()}`).pipe(
      map((response) => {
        if (!response || response.totalItems === 0) {
          return { totalItems: 0, items: [] };
        }
        return { totalItems: response.totalItems, items: response.items.map((item) => this.mapItemToAssembly(item)) };
      })
    );
  }

  private mapItemToAssembly(item: {
    id: string;
    description: string;
    assemblyCategory: AssemblyCategory;
  }): LengthCountAssemblyDetail {
    let mappedData = <LengthCountAssemblyDetail>{};

    mappedData.assemblyId = item.id;
    mappedData.name = item.description;
    mappedData.assemblyCategory = item.assemblyCategory;

    return mappedData;
  }
}
