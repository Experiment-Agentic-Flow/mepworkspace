import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
  CreateExportResponse,
  Export,
  ExportParameters,
  FieldSet,
  Format,
  Manufacturer,
  MergeExportResponse,
  PublicationType,
} from '@hcworkspace/building-materials-publications/file-generation/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials-publications/file-generation/tokens';

@Injectable({
  providedIn: 'root',
})
export class FileGenerationService {
  private readonly httpClient = inject(HttpClient);
  private readonly baseUri = inject(CONTENT_BASE_URI);

  getExports(): Observable<Export[]> {
    return this.httpClient.get<Export[]>(`${this.baseUri}/Exports`);
  }

  getExport(exportId: string): Observable<Export> {
    return this.httpClient.get<Export>(`${this.baseUri}/Exports/${exportId}`);
  }

  createExport(data: ExportParameters): Observable<CreateExportResponse> {
    return this.httpClient.post<CreateExportResponse>(`${this.baseUri}/Exports`, data);
  }

  getFileStream(exportId: string): Observable<Blob> {
    return this.httpClient.get(`${this.baseUri}/Exports/${exportId}/download`, {
      responseType: 'blob',
    });
  }

  deleteExport(exportId: string): Observable<void> {
    return this.httpClient.delete<void>(`${this.baseUri}/Exports/${exportId}`);
  }

  mergeExport(exportId: string): Observable<MergeExportResponse> {
    return this.httpClient.post<MergeExportResponse>(`${this.baseUri}/Exports/${exportId}/merge`, null);
  }

  getPublicationTypes(): Observable<PublicationType[]> {
    return this.httpClient.get<PublicationType[]>(`${this.baseUri}/Types`);
  }

  getManufacturers(publicationKey: number): Observable<Manufacturer[]> {
    return this.httpClient.get<Manufacturer[]>(`${this.baseUri}/Selections/${publicationKey}`);
  }

  getFormats(): Observable<Format[]> {
    return this.httpClient.get<Format[]>(`${this.baseUri}/Formats`);
  }

  getFieldSets(): Observable<FieldSet[]> {
    return this.httpClient.get<FieldSet[]>(`${this.baseUri}/FieldSets`);
  }
}
