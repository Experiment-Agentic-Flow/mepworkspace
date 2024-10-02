import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { BUILDING_DATA_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';

@Injectable({
  providedIn: 'root',
})
export class SearchService {
  constructor(
    private httpClient: HttpClient,
    @Inject(BUILDING_DATA_BASE_URI) private baseUri: string
  ) {}

  getTree(): Observable<TreeNode[]> {
    return this.httpClient
      .get<TreeNode>(`${this.baseUri}/industry-data-link/v1/FolderTreeView`)
      .pipe(map((tree) => tree.folders));
  }

  getItems(searchWords: string, startIndex: number, recordCount: number) {
    const url = `${this.baseUri}/v1/fittingdata/query`;
    const payload = { searchWords: searchWords, startIndex: startIndex, recordCount: recordCount };

    return this.httpClient.post<any>(url, payload);
  }
}
