import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { DownloadFile, DownloadHistory, FileDownloadParams, Paginated } from '@hcworkspace/vendorweb3d/shared/model';
import { CONTENT_BASE_URI } from '@hcworkspace/vendorweb3d/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class DownloadService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  getDownloadHistory(pageSize: number, pageNumber: number): Observable<Paginated<DownloadHistory>> {
    return this.httpClient.get<Paginated<DownloadHistory>>(
      `${this.baseUri}/filedownloads/userdownloadhistory?pageSize=${pageSize}&pageNumber=${pageNumber}`
    );
  }

  downloadFiles(payload: FileDownloadParams[], challenge: string): Observable<DownloadFile[]> {
    return this.httpClient.post<DownloadFile[]>(`${this.baseUri}/filedownloads`, { fileDownloads: payload, challenge });
  }

  downloadCSV(): Observable<string> {
    return this.httpClient.get(`${this.baseUri}/filedownloads/productinformation`, { responseType: 'text' });
  }

  getChallengeUrl(): string {
    return this.baseUri + '/challenge';
  }
}
