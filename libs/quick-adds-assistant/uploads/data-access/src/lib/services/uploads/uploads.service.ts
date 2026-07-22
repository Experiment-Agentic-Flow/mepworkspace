import { Inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { PaginatedFileUploads, PaginatedResultUploads } from '@hcworkspace/quick-adds-assistant/uploads/model';
import { CONTENT_BASE_URI } from '@hcworkspace/quick-adds-assistant/uploads/tokens';

@Injectable({
  providedIn: 'root',
})
export class UploadsService {
  constructor(
    private httpClient: HttpClient,
    @Inject(CONTENT_BASE_URI) private baseUri: string
  ) {}

  uploadFile(fileName: string): Observable<{ uploadUrl: string }> {
    return this.httpClient.post<{ uploadUrl: string }>(`${this.baseUri}/fileUploads`, { fileName });
  }

  uploadResult(fileNames: string[], isTrainingData: boolean): Observable<{ uploadUrls: string[] }> {
    return this.httpClient.post<{ uploadUrls: string[] }>(`${this.baseUri}/resultUploads`, {
      fileNames,
      isTrainingData,
    });
  }

  getFileUploads(pageSize: number, pageNumber: number): Observable<HttpResponse<PaginatedFileUploads>> {
    const url = `${this.baseUri}/fileUploads?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<PaginatedFileUploads>(url, {
      observe: 'response',
    });
  }

  getResultUploads(pageSize: number, pageNumber: number): Observable<HttpResponse<PaginatedResultUploads>> {
    const url = `${this.baseUri}/resultUploads?pageSize=${pageSize}&pageNumber=${pageNumber}`;
    return this.httpClient.get<PaginatedResultUploads>(url, {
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

  async uploadMultipleFilesToBlob(files: File[], sasUrls: string[]): Promise<void> {
    if (files.length !== sasUrls.length) {
      throw new Error('Files and SAS URLs count mismatch');
    }
    for (let i = 0; i < files.length; i++) {
      await fetch(sasUrls[i], {
        method: 'PUT',
        headers: {
          'x-ms-blob-type': 'BlockBlob',
          'Content-Type': files[i].type,
        },
        body: files[i],
      }).then((response) => {
        if (!response.ok) throw new Error(`Upload failed for file: ${files[i].name}`);
      });
    }
  }

  downloadFile(fileUrl: string): void {
    const anchor = document.createElement('a');
    anchor.href = fileUrl;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }

  cancelFileUpload(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Cancel`, { fileUploadId });
  }

  pauseFileUpload(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Pause`, { fileUploadId });
  }

  resumeFileUpload(fileUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/fileUploads/Resume`, { fileUploadId });
  }

  cancelResultUpload(resultUploadId: number): Observable<void> {
    return this.httpClient.post<void>(`${this.baseUri}/resultUploads/Cancel`, { resultUploadId });
  }

  generateAnalyticsReport(resultUploadIds: string[]): Observable<{ downloadUrl: string }> {
    return this.httpClient.post<{ downloadUrl: string }>(`${this.baseUri}/resultUploads/TrendReport`, {
      resultUploadIds,
    });
  }

  deleteFromTrainingData(reportId: number): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/resultUploads/${reportId}/trainingData`);
  }
}
