import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import {
  FileJob,
  FileMetadata,
  FileMappingResponse,
  MappingSource,
} from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable, of } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class FilesService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  fileUpload(formData: FormData): Observable<FileJob> {
    return this.httpClient.post<FileJob>(`${this.baseUri}/Files`, formData);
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

  getFileMapping(fileId: string): Observable<FileMappingResponse> {
    return of({
      fieldId: 'sampleFieldId',
      fieldMappings: [
        {
          sourceField: 'Field1',
          sampleValues: ['Value1', 'Value2', 'Value3'],
          targetFields: [],
          ignored: false,
          source: MappingSource.Manual,
          suggestedTargetFields: [
            {
              name: 'COL3',
              confidence: 0.9,
            },
          ],
        },
        {
          sourceField: 'Field2',
          sampleValues: ['Value1', 'Value2', 'Value3'],
          targetFields: ['COL3', 'COST', 'GTIN'],
          ignored: true,
          source: MappingSource.Ai,
          suggestedTargetFields: [
            {
              name: 'COL3',
              confidence: 0.9,
            },
          ],
        },
        {
          sourceField: 'Field3',
          sampleValues: ['Value1', 'Value2', 'Value3'],
          targetFields: ['COL3', 'COST', 'GTIN'],
          ignored: false,
          source: MappingSource.Dictionary,
          suggestedTargetFields: [
            {
              name: 'COL3',
              confidence: 0.9,
            },
          ],
        },
      ],
    });
    return this.httpClient.get<FileMappingResponse>(`${this.baseUri}/Files/${fileId}/Mapping`);
  }
}
