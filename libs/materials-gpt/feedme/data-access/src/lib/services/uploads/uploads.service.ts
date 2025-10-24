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

  uploadFile(fileName: string, documentType: string): Observable<{ uploadUrl: string }> {
    const requestUri='https://dev-materials.mepdevelopment.net/purchasing-assistant/v1'
    return this.httpClient.post<{ uploadUrl: string }>(`${requestUri}/fileUploads`, { fileName, documentType });
  }

  getFileUploads(pageSize: number, pageNumber: number): Observable<HttpResponse<PaginatedFileUploads>> {
    const requestUri='https://dev-materials.mepdevelopment.net/purchasing-assistant/v1'
    const url = `${requestUri}/fileUploads?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<PaginatedFileUploads>(url, {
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

  deleteFile(fileUploadId: number): Observable<void> {
     const requestUri='https://dev-materials.mepdevelopment.net/purchasing-assistant/v1'
    return this.httpClient.delete<void>(`${requestUri}/fileUploads/${fileUploadId}`);
  }
}
