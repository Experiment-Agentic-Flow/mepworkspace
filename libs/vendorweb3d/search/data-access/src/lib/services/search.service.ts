import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { HttpClient } from '@angular/common/http';
import { PaginatedProduct, TreeNode } from '@hcworkspace/vendorweb3d/search/model';
import { FilterParam } from '@hcworkspace/vendorweb3d/search/model';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(
    private readonly httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private readonly baseUri: string
  ) {}

  getTree(isBasic: boolean): Observable<TreeNode[]> {
    return this.httpClient.get<TreeNode>(`${this.baseUri}/foldertreeview?isBasic=${isBasic}`).pipe(map((tree) => tree.folders));
  }

  getItems(searchWords: string, pageSize: number, pageNumber: number, filters: FilterParam[]): Observable<PaginatedProduct> {
    const url = `${this.baseUri}/products/searches?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    const payload = { searchText: searchWords, filters: filters };

    return this.httpClient.post<PaginatedProduct>(url, payload);
  }
}
