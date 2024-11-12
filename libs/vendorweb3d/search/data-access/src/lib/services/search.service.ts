import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/search/tokens';
import { HttpClient } from '@angular/common/http';
import { TreeNode } from 'libs/vendorweb3d/search/model/src/lib/models/tree.model';
import { FilterParam, Filters } from '@hcworkspace/vendorweb3d/search/model';
import { DownloadFile, DownloadHistory, FileDownloadParams, Paginated } from '@hcworkspace/vendorweb3d/shared/model';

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

  getItems(searchWords: string, pageSize: number, pageNumber: number, filters: FilterParam[]) {
    const url = `${this.baseUri}/products/searches?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    const payload = { searchText: searchWords, filters: filters };

    return this.httpClient.post<any>(url, payload);
  }

  getFilters(): Observable<Filters> {
    return this.httpClient.get<Filters>(`${this.baseUri}/filters`);
  }

  getDownloadHistory(pageSize: number, pageNumber: number): Observable<Paginated<DownloadHistory>> {
    return this.httpClient.get<Paginated<DownloadHistory>>(
      `${this.baseUri}/filedownloads/userdownloadhistory?pageSize=${pageSize}&pageNumber=${pageNumber}`
    );
  }

  downloadFiles(payload: FileDownloadParams[]): Observable<DownloadFile[]> {
    return this.httpClient.post<DownloadFile[]>(`${this.baseUri}/filedownloads`, payload);
  }

  downloadCSV(): Observable<string> {
    return this.httpClient.get(`${this.baseUri}/filedownloads/productinformation`, { responseType: 'text' });
  }
}
