import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  FileJob,
  FileMetadata,
  FileUploadResponse,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FilesService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  fileUpload(formData: FormData): Observable<FileUploadResponse> {
    return this.httpClient.post<FileUploadResponse>(`${this.baseUri}/Files`, formData);
  }

  fileDelete(id: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/Files/${id}`);
  }

  saveFileMetadata(fileId: string, metadata: FileMetadata): Observable<FileJob> {
    return this.httpClient.patch<FileJob>(`${this.baseUri}/Files/${fileId}`, metadata);
  }

  getFiles(): Observable<FileJob[]> {
    return this.httpClient.get<FileJob[]>(`${this.baseUri}/Files`);
  }

  getFile(fileId: string): Observable<FileJob> {
    return this.httpClient.get<FileJob>(`${this.baseUri}/Files/${fileId}`);
  }
}
