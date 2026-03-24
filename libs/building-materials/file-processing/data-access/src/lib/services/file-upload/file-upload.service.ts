import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import {
  FileJob,
  FileMetadata,
  FileUploadResponse,
  ManufacturerResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';

@Injectable({
  providedIn: 'root',
})
export class FileUploadService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  fileUpload(formData: FormData): Observable<FileUploadResponse> {
    return this.httpClient.post<FileUploadResponse>(`${this.baseUri}/Files`, formData);
  }

  fileDelete(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/Files/${id}`);
  }

  getManufacturers(searchText = ''): Observable<ManufacturerResponse> {
    return this.httpClient.get<ManufacturerResponse>(`${this.baseUri}/Manufacturers`, {
      params: { pageNumber: 1, pageSize: 100, searchText: searchText },
    });
  }

  saveFileMetadata(fileId: string, metadata: FileMetadata): Observable<FileJob> {
    return this.httpClient.patch<FileJob>(`${this.baseUri}/Files/${fileId}`, metadata);
  }
}
