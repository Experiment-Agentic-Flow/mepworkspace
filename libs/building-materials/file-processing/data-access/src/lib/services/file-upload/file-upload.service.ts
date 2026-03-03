import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { delay, Observable, of } from 'rxjs';
import { FileUploadResponse, Manufacturer } from '@hcworkspace/building-materials/file-processing/model';

@Injectable({
  providedIn: 'root',
})
export class FileUploadService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = 'url';

  fileUpload(file: File, mockResponse: boolean = true): Observable<FileUploadResponse> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      const mockResponse: FileUploadResponse = {
        id: '1',
        status: 'Uploading',
      };

      return of(mockResponse).pipe(delay(2000));
    }

    return this.httpClient.post<FileUploadResponse>(`${this.baseUri}/fileUploads`, file);
  }

  fileDelete(id: string, mockResponse: boolean = true): Observable<void> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      return of(void 0).pipe(delay(2000));
    }

    return this.httpClient.delete<void>(`${this.baseUri}/fileUploads/${id}`);
  }

  getManufacturers(mockResponse: boolean = true): Observable<Manufacturer[]> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      const mockManufacturers = [
        { id: '1', name: 'ASAP Construction' },
        { id: '2', name: 'Mindful Builders' },
        { id: '3', name: 'Concrete Solutions' },
      ];
      return of(mockManufacturers).pipe(delay(2000));
    }

    return this.httpClient.get<Manufacturer[]>(`${this.baseUri}/manufacturers`);
  }

  saveFileMetadata(metadata: any, mockResponse: boolean = true): Observable<any> {
    // TODO: Remove mock block once BE is hosted.
    if (mockResponse) {
      const mockResponse: any = {
        metadata,
        message: 'Metadata Saved',
      };
      console.log(mockResponse);

      return of(mockResponse).pipe(delay(2000));
    }

    return this.httpClient.post<any>(`${this.baseUri}/fileMetadata`, metadata);
  }
}
