import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { Filters } from '@hcworkspace/vendorweb3d/search/model';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getTree(): Observable<TreeNode[]> {
    return this.httpClient.get<TreeNode>(`${this.baseUri}/foldertreeview`).pipe(map((tree) => tree.folders));
  }

  getItems(searchWords: string, startIndex: number, recordCount: number) {
    const url = `${this.baseUri}/fittingdata/query`;
    const payload = { searchWords: searchWords, startIndex: startIndex, recordCount: recordCount };

    return this.httpClient.post<any>(url, payload);
  }

  getFilters(): Observable<Filters> {
    return this.httpClient.get<Filters>(`${this.baseUri}/filters`);
  }
}
