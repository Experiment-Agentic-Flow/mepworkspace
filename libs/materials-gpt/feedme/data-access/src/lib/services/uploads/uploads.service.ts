import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { PaginatedFileUploads } from '@hcworkspace/materials-gpt/feedme/model';
import { CONTENT_BASE_URI } from '@hcworkspace/materials-gpt/shared/tokens';

@Injectable({
  providedIn: 'root',
})
export class UploadsService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  uploadFiles(formData: FormData): Observable<FormData> {
    return this.httpClient.post<FormData>(`${this.baseUri}/fileUploads`, formData);
  }

  getFileUploads(pageSize: number, pageNumber: number): Observable<HttpResponse<PaginatedFileUploads>> {
    const url = `${this.baseUri}/fileUploads?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<PaginatedFileUploads>(url, {
      observe: 'response',
    });
  }

  deleteFile(fileUploadId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/fileUploads/${fileUploadId}`);
  }
}
