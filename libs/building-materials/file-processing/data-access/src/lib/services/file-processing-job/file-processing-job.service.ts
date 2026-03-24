import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { CONTENT_BASE_URI } from '@hcworkspace/building-materials/file-processing/tokens';
import { Observable } from 'rxjs';
import { FileJob } from '@hcworkspace/building-materials/file-processing/model';

@Injectable({
  providedIn: 'root',
})
export class FileProcessingJobService {
  private readonly httpClient = inject(HttpClient);

  private readonly baseUri = inject(CONTENT_BASE_URI);

  getFiles(): Observable<FileJob[]> {
    return this.httpClient.get<FileJob[]>(`${this.baseUri}/Files`);
  }
}
