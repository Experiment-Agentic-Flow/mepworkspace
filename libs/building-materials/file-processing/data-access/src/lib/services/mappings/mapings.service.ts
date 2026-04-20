import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { FileMapping } from '@hcworkspace/building-materials/file-processing/model';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class MapingsService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getFileMapping(fileId: string): Observable<FileMapping> {
    return this.httpClient.get<FileMapping>(`${this.baseUri}/Mappings`, {
      params: { fileId },
    });
  }

  saveMapping(fileMapping: FileMapping): Observable<FileMapping> {
    return this.httpClient.put<FileMapping>(`${this.baseUri}/Mappings`, fileMapping);
  }

  // confirmSaveMapping(fileId: string): Observable<FileMapping> {
  //   return this.httpClient.get<FileMapping>(`${this.baseUri}/Mappings`, {
  //     params: { fileId },
  //   });
  // }
}
