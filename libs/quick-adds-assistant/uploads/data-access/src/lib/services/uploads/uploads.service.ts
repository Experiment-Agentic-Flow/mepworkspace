import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { PaginatedUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { CONTENT_BASE_URI } from '@hcworkspace/quick-adds-assistant/uploads/tokens';

@Injectable({
  providedIn: 'root',
})
export class UploadsService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  uploadCSVFile(fileName: string): Observable<{ uploadUrl: string }> {
    return this.httpClient.post<{ uploadUrl: string }>(`${this.baseUri}/fileUploads`, { fileName });
  }

  getUploads(pageSize: number, pageNumber: number): Observable<HttpResponse<PaginatedUploads>> {
    const url = `${this.baseUri}/fileUploads?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<PaginatedUploads>(url, {
      observe: 'response',
    });
  }

  async uploadFileToBlob(file: File, sasUrl: string): Promise<void> {
    return fetch(sasUrl, {
      method: 'PUT',
      headers: {
        'x-ms-blob-type': 'BlockBlob',
        'Content-Type': file.type,
      },
      body: file,
    }).then((response) => {
      if (!response.ok) throw new Error('Upload failed');
    });
  }

  downloadFile(fileUrl: string): void {
    const anchor = document.createElement('a');
    anchor.href = fileUrl;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  cancel(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Cancel`, { fileUploadId });
  }

  pause(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Pause`, { fileUploadId });
  }

  resume(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Resume`, { fileUploadId });
  }
}
